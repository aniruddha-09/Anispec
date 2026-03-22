import { describe, it, expect } from 'vitest';
import { number } from '../../src/validators/number.js';

describe('number()', () => {
  describe('base validator', () => {
    it('accepts a positive integer', () => {
      const result = number().validate(42);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe(42);
    });

    it('accepts a negative number', () => {
      expect(number().validate(-10).success).toBe(true);
    });

    it('accepts zero', () => {
      expect(number().validate(0).success).toBe(true);
    });

    it('accepts a float', () => {
      expect(number().validate(3.14).success).toBe(true);
    });

    it('rejects a string', () => {
      const result = number().validate('42');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/Expected a finite number/);
    });

    it('rejects null', () => {
      expect(number().validate(null).success).toBe(false);
    });

    it('rejects undefined', () => {
      expect(number().validate(undefined).success).toBe(false);
    });

    it('rejects NaN', () => {
      const result = number().validate(NaN);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/NaN/);
    });

    it('rejects Infinity', () => {
      expect(number().validate(Infinity).success).toBe(false);
    });

    it('rejects -Infinity', () => {
      expect(number().validate(-Infinity).success).toBe(false);
    });

    it('rejects a boolean', () => {
      expect(number().validate(true).success).toBe(false);
    });

    it('rejects an object', () => {
      expect(number().validate({}).success).toBe(false);
    });
  });

  describe('.min(n)', () => {
    it('passes when value equals n', () => {
      expect(number().min(5).validate(5).success).toBe(true);
    });

    it('passes when value exceeds n', () => {
      expect(number().min(5).validate(10).success).toBe(true);
    });

    it('fails when value is below n', () => {
      const result = number().min(10).validate(3);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors[0]?.message).toMatch(/greater than or equal to 10/);
        expect(result.errors[0]?.received).toBe(3);
      }
    });
  });

  describe('.max(n)', () => {
    it('passes when value equals n', () => {
      expect(number().max(100).validate(100).success).toBe(true);
    });

    it('passes when value is below n', () => {
      expect(number().max(100).validate(50).success).toBe(true);
    });

    it('fails when value exceeds n', () => {
      const result = number().max(100).validate(101);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/less than or equal to 100/);
    });
  });

  describe('.integer()', () => {
    it('passes for a whole number', () => {
      expect(number().integer().validate(7).success).toBe(true);
    });

    it('fails for a float', () => {
      const result = number().integer().validate(7.5);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/integer/);
    });

    it('passes for negative integer', () => {
      expect(number().integer().validate(-3).success).toBe(true);
    });
  });

  describe('.positive()', () => {
    it('passes for a positive number', () => {
      expect(number().positive().validate(1).success).toBe(true);
    });

    it('fails for zero', () => {
      const result = number().positive().validate(0);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/positive/);
    });

    it('fails for a negative number', () => {
      expect(number().positive().validate(-5).success).toBe(false);
    });
  });

  describe('.optional()', () => {
    it('accepts undefined', () => {
      const result = number().optional()(undefined);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBeUndefined();
    });

    it('accepts a valid number', () => {
      expect(number().optional()(42).success).toBe(true);
    });

    it('still rejects NaN when provided', () => {
      expect(number().optional()(NaN).success).toBe(false);
    });
  });

  describe('path propagation', () => {
    it('includes the path in the error', () => {
      const result = number().validate('x', 'product.price');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.path).toBe('product.price');
    });
  });

  describe('chained constraints', () => {
    it('applies min and max together', () => {
      const age = number().integer().min(0).max(120);
      expect(age.validate(25).success).toBe(true);
      expect(age.validate(-1).success).toBe(false);
      expect(age.validate(121).success).toBe(false);
      expect(age.validate(25.5).success).toBe(false);
    });
  });
});
