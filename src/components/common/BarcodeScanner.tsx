import { useEffect, useEffectEvent } from 'react';
import Quagga, {
  type QuaggaJSCodeReader,
  type QuaggaJSResultObject,
  type QuaggaJSResultObject_CodeResult,
} from '@ericblade/quagga2';
import { normalizeValidIsbn } from '../../utils/isbnUtil';
import {
  getNativeEanDetector,
  isCameraBusyError,
  runCameraTask,
  setNativeCameraStream,
  stopScannerCamera,
} from '../../utils/scannerCameraUtil';
import { createStableDetector } from '../../utils/stableDetectionUtil';

function getMedian(arr: number[]) {
  const newArr = arr.toSorted((a, b) => a - b);
  const half = Math.floor(newArr.length / 2);
  if (newArr.length % 2 === 1) {
    return newArr[half];
  }
  return (newArr[half - 1] + newArr[half]) / 2;
}

function getMedianOfCodeErrors(decodedCodes: QuaggaJSResultObject_CodeResult['decodedCodes']) {
  const errors = decodedCodes.flatMap((x) => x.error) as number[];
  return getMedian(errors);
}

const locator = {
  patchSize: 'medium',
  halfSample: true,
  willReadFrequently: true,
};

const decoders = ['ean_reader'] satisfies QuaggaJSCodeReader[];
const maxAcceptedErrorRate = 0.15;
const minimumStableDetections = 3;
const nativeDetectionIntervalMs = 100;
const cameraBusyRetryDelays = [250, 500, 1000, 2000];

const delay = (ms: number) =>
  // oxlint-disable-next-line @eslint-react/web-api-no-leaked-timeout
  new Promise((resolve) => setTimeout(resolve, ms));

const getCameraConstraints = (cameraId: string | null | undefined): MediaTrackConstraints =>
  cameraId ? { deviceId: { exact: cameraId } } : { facingMode: { ideal: 'environment' } };

const retryWhenCameraBusy = async <T,>(
  start: () => Promise<T>,
  isCancelled: () => boolean,
  beforeRetry?: () => Promise<void>,
): Promise<T> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await start();
    } catch (error) {
      if (isCancelled() || !isCameraBusyError(error) || attempt >= cameraBusyRetryDelays.length) {
        throw error;
      }
      await beforeRetry?.();
      await delay(cameraBusyRetryDelays[attempt]);
    }
  }
};

interface ScannerProps {
  scannerRef: React.RefObject<HTMLDivElement | null>;
  cameraId: string | null | undefined;
  onDetected: (code: string) => void;
  onError: () => void;
  onStarted?: () => void;
}

export function BarcodeScanner({
  scannerRef,
  cameraId,
  onDetected,
  onError,
  onStarted,
}: ScannerProps) {
  const onDetectedEvent = useEffectEvent((isbn: string) => onDetected(isbn));
  const onErrorEvent = useEffectEvent(() => onError());
  const onStartedEvent = useEffectEvent(() => onStarted?.());

  useEffect(() => {
    const stableIsbn = createStableDetector(minimumStableDetections);
    let cancelled = false;
    let nativeVideo: HTMLVideoElement | undefined;
    const isCancelled = () => cancelled;

    const acceptIsbn = (isbn: string) => {
      if (stableIsbn.push(isbn)) {
        onDetectedEvent(isbn);
      }
    };

    const onQuaggaDetected = (result: QuaggaJSResultObject) => {
      const { code } = result.codeResult;
      if (!code) {
        return;
      }

      const isbn = normalizeValidIsbn(code);
      if (!isbn) {
        stableIsbn.reset();
        return;
      }

      const errorRate = getMedianOfCodeErrors(result.codeResult.decodedCodes);
      if (errorRate > maxAcceptedErrorRate) {
        return;
      }

      acceptIsbn(isbn);
    };

    const startQuagga = async () => {
      await retryWhenCameraBusy(
        () =>
          Quagga.init({
            inputStream: {
              type: 'LiveStream',
              constraints: getCameraConstraints(cameraId),
              // @ts-expect-error -- works
              target: scannerRef.current,
              willReadFrequently: true,
            },
            decoder: { readers: decoders },
            locate: true,
            locator,
          }),
        isCancelled,
        () => Quagga.stop(),
      );

      if (cancelled) {
        await Quagga.stop();
        return;
      }
      Quagga.onDetected(onQuaggaDetected);
      Quagga.start();
      onStartedEvent();
    };

    const runNativeDetection = async (detector: BarcodeDetector, video: HTMLVideoElement) => {
      while (!isCancelled()) {
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          try {
            const barcodes = await detector.detect(video);
            if (cancelled) {
              return;
            }
            if (barcodes.length > 0) {
              const isbn = barcodes
                .map((barcode) => normalizeValidIsbn(barcode.rawValue))
                .find(Boolean);
              if (isbn) {
                acceptIsbn(isbn);
              } else {
                stableIsbn.reset();
              }
            }
          } catch (error) {
            console.log('Native barcode detection failed:', error);
          }
        }
        await delay(nativeDetectionIntervalMs);
      }
    };

    const startNative = async (detector: BarcodeDetector) => {
      const stream = await retryWhenCameraBusy(
        () =>
          navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
              ...getCameraConstraints(cameraId),
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          }),
        isCancelled,
      );
      // Register the stream before anything else so a queued stop always releases it
      setNativeCameraStream(stream);
      if (cancelled) {
        return;
      }

      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      nativeVideo = video;
      scannerRef.current?.append(video);
      await video.play();

      if (cancelled) {
        return;
      }
      onStartedEvent();
      void runNativeDetection(detector, video);
    };

    const init = async () => {
      const detector = await getNativeEanDetector();
      if (cancelled) {
        return;
      }
      await (detector ? startNative(detector) : startQuagga());
    };

    runCameraTask(init).catch(() => {
      if (!cancelled) {
        onErrorEvent();
      }
    });

    return () => {
      cancelled = true;
      stableIsbn.reset();
      Quagga.offDetected(onQuaggaDetected);
      nativeVideo?.remove();
      stopScannerCamera();
    };
  }, [cameraId, scannerRef]);

  return null;
}
