import { describe, expect, it } from 'vitest';
import { createStableDetector } from '../stableDetectionUtil';

describe('stableDetectionUtil', () => {
  describe('createStableDetector', () => {
    it('should accept a value after it is seen the required number of times in a row', () => {
      const detector = createStableDetector(3);
      expect(detector.push('a')).toBe(false);
      expect(detector.push('a')).toBe(false);
      expect(detector.push('a')).toBe(true);
    });

    it('should not accept when a different value interrupts the streak', () => {
      const detector = createStableDetector(3);
      detector.push('a');
      detector.push('b');
      detector.push('a');
      expect(detector.push('a')).toBe(false);
      expect(detector.push('a')).toBe(true);
    });

    it('should start over after an accepted value', () => {
      const detector = createStableDetector(2);
      detector.push('a');
      expect(detector.push('a')).toBe(true);
      expect(detector.push('a')).toBe(false);
      expect(detector.push('a')).toBe(true);
    });

    it('should start over after reset', () => {
      const detector = createStableDetector(2);
      detector.push('a');
      detector.reset();
      expect(detector.push('a')).toBe(false);
      expect(detector.push('a')).toBe(true);
    });
  });
});
