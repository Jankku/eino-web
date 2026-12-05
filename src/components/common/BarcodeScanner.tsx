import { useEffect, useEffectEvent, useRef } from 'react';
import Quagga, {
  type QuaggaJSCodeReader,
  type QuaggaJSResultObject,
  type QuaggaJSResultObject_CodeResult,
} from '@ericblade/quagga2';
import { normalizeValidIsbn } from '../../utils/isbnUtil';
import { isCameraBusyError, runQuaggaCameraTask, stopQuaggaCamera } from '../../utils/quaggaUtil';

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
const cameraBusyRetryDelays = [250, 500, 1000, 2000];

const delay = (ms: number) =>
  // oxlint-disable-next-line @eslint-react/web-api-no-leaked-timeout
  new Promise((resolve) => setTimeout(resolve, ms));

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
  const detectionHistoryRef = useRef<string[]>([]);
  const onDetectedEvent = useEffectEvent((isbn: string) => onDetected(isbn));
  const onErrorEvent = useEffectEvent(() => onError());
  const onStartedEvent = useEffectEvent(() => onStarted?.());

  useEffect(() => {
    const errorCheck = (result: QuaggaJSResultObject) => {
      const { code } = result.codeResult;
      if (!code) {
        return;
      }

      const isbn = normalizeValidIsbn(code);
      if (!isbn) {
        detectionHistoryRef.current = [];
        return;
      }

      const errorRate = getMedianOfCodeErrors(result.codeResult.decodedCodes);
      if (errorRate > maxAcceptedErrorRate) {
        return;
      }

      detectionHistoryRef.current = [...detectionHistoryRef.current, isbn].slice(
        -minimumStableDetections,
      );

      const isStableDetection =
        detectionHistoryRef.current.length === minimumStableDetections &&
        detectionHistoryRef.current.every((detectedIsbn) => detectedIsbn === isbn);

      if (isStableDetection) {
        detectionHistoryRef.current = [];
        onDetectedEvent(isbn);
      }
    };

    let ignoreStart = false;
    const init = async () => {
      for (let attempt = 0; ; attempt++) {
        if (ignoreStart) {
          return;
        }
        try {
          await Quagga.init({
            inputStream: {
              type: 'LiveStream',
              constraints: {
                ...(cameraId
                  ? { deviceId: { exact: cameraId } }
                  : { facingMode: { ideal: 'environment' } }),
              },
              // @ts-expect-error -- works
              target: scannerRef.current,
              willReadFrequently: true,
            },
            decoder: { readers: decoders },
            locate: true,
            locator,
          });
          break;
        } catch (error) {
          if (ignoreStart || !isCameraBusyError(error) || attempt >= cameraBusyRetryDelays.length) {
            throw error;
          }
          await Quagga.stop();
          await delay(cameraBusyRetryDelays[attempt]);
        }
      }

      if (ignoreStart) {
        await Quagga.stop();
        return;
      }
      Quagga.onDetected(errorCheck);
      Quagga.start();
      onStartedEvent();
    };

    runQuaggaCameraTask(init).catch(() => {
      if (!ignoreStart) {
        onErrorEvent();
      }
    });

    return () => {
      ignoreStart = true;
      detectionHistoryRef.current = [];
      Quagga.offDetected(errorCheck);
      stopQuaggaCamera();
    };
  }, [cameraId, scannerRef]);

  return null;
}
