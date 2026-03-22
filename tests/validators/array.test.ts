import { describe, it, expect } from 'vitest';
import { array } from '../../src/validators/array.js';
import { string } from '../../src/validators/string.js';
import { number } from '../../src/validators/number.js';

describe('array()', () => {
  describe('base validator', () => {
    it('accepts a valid array of strings', () => {
      const result = array(string().validate).validate(['a', 'b', 'c']);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toEqual(['a', 'b', 'c']);
    });

    it('accepts an empty array', () => {
      expect(array(string().validate).validate([]).success).toBe(true);
    });

    it('accepts a valid array of numbers', () => {
      expect(array(number().validate).validate([1, 2, 3]).success).toBe(true);
    });

    it('rejects a non-array value (string)', () => {
      const result = array(string().validate).validate('hello');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/Expected array/);
    });

    it('rejects null', () => {
      expect(array(string().validate).validate(null).success).toBe(false);
    });

    it('rejects undefined', () => {
      expect(array(string().validate).validate(undefined).success).toBe(false);
    });

    it('rejects an object', () => {
      expect(array(string().validate).validate({ 0: 'a' }).success).toBe(false);
    });

    it('rejects a number', () => {
      expect(array(string().validate).validate(42).success).toBe(false);
    });
  });

  describe('item validation', () => {
    it('fails when one item is invalid', () => {
      const result = array(number().validate).validate([1, 'two', 3]);
      expect(result.success).toBe(false);
    });

    it('collects ALL item errors (non-short-circuit)', () => {
      const result = array(number().validate).validate(['a', 'b', 'c']);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors.length).toBe(3);
    });

    it('includes correct index-based paths for item errors', () => {
      const result = array(number().validate).validate(['x', 'y'], 'scores');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors[0]?.path).toBe('scores[0]');
        expect(result.errors[1]?.path).toBe('scores[1]');
      }
    });

    it('generates index paths with no parent path', () => {
      const result = array(number().validate).validate(['bad']);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.path).toBe('[0]');
    });
  });

  describe('.minItems(n)', () => {
    it('passes when count equals n', () => {
      expect(array(string().validate).minItems(2).validate(['a', 'b']).success).toBe(true);
    });

    it('fails when array has fewer items than n', () => {
      const result = array(string().validate).minItems(3).validate(['a']);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/at least 3/);
    });
  });

  describe('.maxItems(n)', () => {
    it('passes when count equals n', () => {
      expect(array(string().validate).maxItems(3).validate(['a', 'b', 'c']).success).toBe(true);
    });

    it('fails when array exceeds maxItems', () => {
      const result = array(string().validate).maxItems(2).validate(['a', 'b', 'c']);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/at most 2/);
    });
  });

  describe('.optional()', () => {
    it('accepts undefined', () => {
      const result = array(string().validate).optional()(undefined);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBeUndefined();
    });

    it('accepts a valid array when provided', () => {
      expect(array(string().validate).optional()(['hello']).success).toBe(true);
    });

    it('still rejects invalid types when value is provided', () => {
      expect(array(string().validate).optional()('oops').success).toBe(false);
    });
  });

  describe('nested array schema', () => {
    it('validates nested array of string validators', () => {
      const emailList = array(string().email().validate);
      expect(emailList.validate(['a@b.com', 'c@d.com']).success).toBe(true);
      expect(emailList.validate(['not-an-email']).success).toBe(false);
    });
  });
});
