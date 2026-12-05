// Accepts a value only after it has been seen `requiredCount` times in a row, to filter out
// one-off misreads from the barcode scanner.
export const createStableDetector = (requiredCount: number) => {
  let history: string[] = [];

  return {
    push(value: string) {
      history = [...history, value].slice(-requiredCount);
      const isStable =
        history.length === requiredCount && history.every((previous) => previous === value);
      if (isStable) {
        history = [];
      }
      return isStable;
    },
    reset() {
      history = [];
    },
  };
};
