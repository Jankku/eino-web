import Quagga from '@ericblade/quagga2';

// Quagga is a global singleton and mobile browsers (Android Chrome in particular) only allow
// one stream per camera. Starting a new stream before the previous one has been released fails
// with NotReadableError, so every camera start/stop is run sequentially through this queue.
let cameraQueue: Promise<unknown> = Promise.resolve();

export const runQuaggaCameraTask = <T>(task: () => Promise<T>): Promise<T> => {
  const result = cameraQueue.then(task);
  cameraQueue = result.catch(() => undefined);
  return result;
};

export const stopQuaggaCamera = () =>
  runQuaggaCameraTask(async () => {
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
