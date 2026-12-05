import Quagga from '@ericblade/quagga2';

// Mobile browsers (Android Chrome in particular) only allow one stream per camera. Starting a
// new stream before the previous one has been released fails with NotReadableError, so every
// camera start/stop is run sequentially through this queue.
let cameraQueue: Promise<unknown> = Promise.resolve();

export const runCameraTask = <T>(task: () => Promise<T>): Promise<T> => {
  const result = cameraQueue.then(task);
  cameraQueue = result.catch(() => undefined);
  return result;
};

// Stream opened by the native BarcodeDetector scanner. When null, Quagga owns the camera.
let nativeStream: MediaStream | null = null;

export const setNativeCameraStream = (stream: MediaStream | null) => {
  nativeStream = stream;
};

export const getActiveCameraTrack = (): MediaStreamTrack | undefined =>
  nativeStream?.getVideoTracks()[0] ?? Quagga.CameraAccess.getActiveTrack() ?? undefined;

export const stopScannerCamera = () =>
  runCameraTask(async () => {
    if (nativeStream) {
      for (const track of nativeStream.getTracks()) {
        track.stop();
      }
      nativeStream = null;
      return;
    }
    try {
      await Quagga.stop();
    } catch (error) {
      console.log('Failed to stop Quagga camera:', error);
    }
  });

const busyCameraErrorNames = new Set(['NotReadableError', 'AbortError', 'TrackStartError']);

// After a track is stopped, the camera hardware can take a moment to become available again.
export const isCameraBusyError = (error: unknown) =>
  error instanceof Error && busyCameraErrorNames.has(error.name);

let nativeDetectorPromise: Promise<BarcodeDetector | null> | undefined;

// Native BarcodeDetector is only available in some browsers (e.g. Chrome on Android and macOS).
// Resolves to null when it is missing or cannot read EAN-13, in which case Quagga is used.
export const getNativeEanDetector = () => {
  nativeDetectorPromise ??= (async () => {
    if (typeof BarcodeDetector === 'undefined') {
      return null;
    }
    try {
      const formats = await BarcodeDetector.getSupportedFormats();
      return formats.includes('ean_13') ? new BarcodeDetector({ formats: ['ean_13'] }) : null;
    } catch {
      return null;
    }
  })();
  return nativeDetectorPromise;
};
