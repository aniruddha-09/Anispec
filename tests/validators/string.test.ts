import { describe, it, expect } from 'vitest';
import { string } from '../../src/validators/string.js';

describe('string()', () => {
  describe('base validator', () => {
    it('accepts a valid string', () => {
      const result = string().validate('hello');
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe('hello');
    });

    it('accepts an empty string', () => {
      const result = string().validate('');
      expect(result.success).toBe(true);
    });

    it('rejects a number', () => {
      const result = string().validate(42);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/Expected string/);
    });

    it('rejects null', () => {
      const result = string().validate(null);
      expect(result.success).toBe(false);
    });

    it('rejects undefined', () => {
      const result = string().validate(undefined);
      expect(result.success).toBe(false);
    });

    it('rejects an object', () => {
      const result = string().validate({ foo: 'bar' });
      expect(result.success).toBe(false);
    });

    it('rejects an array', () => {
      const result = string().validate(['hello']);
      expect(result.success).toBe(false);
    });

    it('rejects a boolean', () => {
      const result = string().validate(true);
      expect(result.success).toBe(false);
    });
  });

  describe('.minLength(n)', () => {
    it('passes when string length equals n', () => {
      expect(string().minLength(3).validate('abc').success).toBe(true);
    });

    it('passes when string length is greater than n', () => {
      expect(string().minLength(3).validate('abcd').success).toBe(true);
    });

    it('fails when string is too short', () => {
      const result = string().minLength(5).validate('hi');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors[0]?.message).toMatch(/at least 5/);
        expect(result.errors[0]?.received).toBe('hi');
      }
    });

    it('fails for empty string with minLength(1)', () => {
      expect(string().minLength(1).validate('').success).toBe(false);
    });
  });

  describe('.maxLength(n)', () => {
    it('passes when string length equals n', () => {
      expect(string().maxLength(3).validate('abc').success).toBe(true);
    });

    it('passes when string is shorter than n', () => {
      expect(string().maxLength(10).validate('hi').success).toBe(true);
    });

    it('fails when string exceeds maxLength', () => {
      const result = string().maxLength(3).validate('toolong');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/at most 3/);
    });
  });

  describe('.pattern(regex)', () => {
    it('passes when string matches the regex', () => {
      expect(
        string()
          .pattern(/^\d{4}$/)
          .validate('1234').success,
      ).toBe(true);
    });

    it('fails when string does not match the regex', () => {
      const result = string()
        .pattern(/^\d{4}$/)
        .validate('abcd');
      expect(result.success).toBe(false);
    });

    it('uses a custom error message when provided', () => {
      const result = string().pattern(/^\d+$/, 'Must be digits only').validate('abc');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toBe('Must be digits only');
    });
  });

  describe('.email()', () => {
    it('accepts a valid email', () => {
      expect(string().email().validate('user@example.com').success).toBe(true);
    });

    it('accepts email with subdomain', () => {
      expect(string().email().validate('user@mail.example.co.uk').success).toBe(true);
    });

    it('rejects missing @ symbol', () => {
      expect(string().email().validate('notanemail.com').success).toBe(false);
    });

    it('rejects missing domain', () => {
      expect(string().email().validate('user@').success).toBe(false);
    });

    it('rejects missing TLD', () => {
      expect(string().email().validate('user@example').success).toBe(false);
    });

    it('rejects empty string as email', () => {
      expect(string().email().validate('').success).toBe(false);
    });
  });

  describe('.url()', () => {
    it('accepts a valid http URL', () => {
      expect(string().url().validate('http://example.com').success).toBe(true);
    });

    it('accepts a valid https URL', () => {
      expect(string().url().validate('https://example.com/path?query=1').success).toBe(true);
    });

    it('rejects a plain domain without protocol', () => {
      expect(string().url().validate('example.com').success).toBe(false);
    });

    it('rejects an empty string as URL', () => {
      expect(string().url().validate('').success).toBe(false);
    });

    it('includes path in error received', () => {
      const result = string().url().validate('not-a-url');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.received).toBe('not-a-url');
    });
  });

  describe('.optional()', () => {
    it('accepts undefined', () => {
      const result = string().optional()(undefined);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBeUndefined();
    });

    it('accepts a valid string when not undefined', () => {
      const result = string().optional()('hello');
      expect(result.success).toBe(true);
    });

    it('still rejects invalid types when value is provided', () => {
      const result = string().optional()(42);
      expect(result.success).toBe(false);
    });
  });

  describe('path propagation', () => {
    it('includes the path in the error', () => {
      const result = string().validate(99, 'user.name');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.path).toBe('user.name');
    });
  });

  describe('chained constraints', () => {
    it('applies multiple constraints in order', () => {
      const v = string().minLength(3).maxLength(10).email();
      expect(v.validate('a@b.co').success).toBe(true);
      expect(v.validate('ab').success).toBe(false); // fails minLength
    });
  });
});
