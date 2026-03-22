import { describe, it, expect } from 'vitest';
import { boolean } from '../../src/validators/boolean.js';

describe('boolean()', () => {
  describe('base validator', () => {
    it('accepts true', () => {
      const result = boolean().validate(true);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe(true);
    });

    it('accepts false', () => {
      const result = boolean().validate(false);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe(false);
    });

    it('rejects the string "true"', () => {
      const result = boolean().validate('true');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/Expected boolean/);
    });

    it('rejects the string "false"', () => {
      expect(boolean().validate('false').success).toBe(false);
    });

    it('rejects the number 1 (truthy coercion)', () => {
      expect(boolean().validate(1).success).toBe(false);
    });

    it('rejects the number 0 (falsy coercion)', () => {
      expect(boolean().validate(0).success).toBe(false);
    });

    it('rejects null', () => {
      expect(boolean().validate(null).success).toBe(false);
    });

    it('rejects undefined', () => {
      expect(boolean().validate(undefined).success).toBe(false);
    });

    it('rejects an object', () => {
      expect(boolean().validate({}).success).toBe(false);
    });

    it('rejects an array', () => {
      expect(boolean().validate([]).success).toBe(false);
    });
  });

  describe('.optional()', () => {
    it('accepts undefined', () => {
      const result = boolean().optional()(undefined);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBeUndefined();
    });

    it('accepts true when provided', () => {
      expect(boolean().optional()(true).success).toBe(true);
    });

    it('still rejects non-boolean values when provided', () => {
      expect(boolean().optional()('yes').success).toBe(false);
    });
  });

  describe('path propagation', () => {
    it('includes the path in the error', () => {
      const result = boolean().validate('yes', 'settings.darkMode');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.path).toBe('settings.darkMode');
    });
  });
});
