import { describe, it, expect } from 'vitest';
import { object } from '../../src/validators/object.js';
import { string } from '../../src/validators/string.js';
import { number } from '../../src/validators/number.js';
import { boolean } from '../../src/validators/boolean.js';

describe('object()', () => {
  const userShape = {
    name: string().minLength(1).validate,
    age: number().integer().min(0).validate,
    isActive: boolean().validate,
  };

  describe('base validator', () => {
    it('accepts a valid object matching the shape', () => {
      const result = object(userShape).validate({ name: 'Alice', age: 30, isActive: true });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('Alice');
        expect(result.data.age).toBe(30);
        expect(result.data.isActive).toBe(true);
      }
    });

    it('strips unknown keys from the parsed output', () => {
      const result = object(userShape).validate({
        name: 'Bob',
        age: 25,
        isActive: false,
        extraKey: 'should be removed',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect('extraKey' in result.data).toBe(false);
      }
    });

    it('rejects null', () => {
      const result = object(userShape).validate(null);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/null/);
    });

    it('rejects undefined', () => {
      expect(object(userShape).validate(undefined).success).toBe(false);
    });

    it('rejects an array', () => {
      const result = object(userShape).validate([1, 2, 3]);
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.message).toMatch(/array/);
    });

    it('rejects a string', () => {
      expect(object(userShape).validate('hello').success).toBe(false);
    });

    it('rejects a number', () => {
      expect(object(userShape).validate(42).success).toBe(false);
    });
  });

  describe('error collection', () => {
    it('collects ALL field errors (non-short-circuit)', () => {
      const result = object(userShape).validate({ name: '', age: -1, isActive: 'yes' });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors.length).toBe(3);
    });

    it('uses dot-notation paths for field errors', () => {
      const result = object(userShape).validate({ name: 123, age: 30, isActive: true }, 'profile');
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.path).toBe('profile.name');
    });

    it('uses simple key as path when no parent path given', () => {
      const result = object(userShape).validate({ name: 123, age: 30, isActive: true });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.path).toBe('name');
    });

    it('reports missing required fields', () => {
      const result = object(userShape).validate({});
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('nested objects', () => {
    const addressShape = {
      street: string().validate,
      city: string().validate,
    };

    const personShape = {
      name: string().validate,
      address: object(addressShape).validate,
    };

    it('validates a nested object', () => {
      const result = object(personShape).validate({
        name: 'Carol',
        address: { street: '123 Main St', city: 'Springfield' },
      });
      expect(result.success).toBe(true);
    });

    it('reports nested path for deep validation errors', () => {
      const result = object(personShape).validate({
        name: 'Carol',
        address: { street: 123, city: 'Springfield' },
      });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors[0]?.path).toBe('address.street');
    });

    it('rejects nested object when value is not an object', () => {
      const result = object(personShape).validate({ name: 'Carol', address: 'flat' });
      expect(result.success).toBe(false);
    });
  });

  describe('.optional()', () => {
    it('accepts undefined', () => {
      const result = object(userShape).optional()(undefined);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBeUndefined();
    });

    it('validates a valid object when provided', () => {
      const result = object(userShape).optional()({ name: 'Dave', age: 20, isActive: true });
      expect(result.success).toBe(true);
    });

    it('still rejects invalid input when provided', () => {
      expect(object(userShape).optional()(null).success).toBe(false);
    });
  });

  describe('empty shape', () => {
    it('accepts any object for an empty shape', () => {
      const result = object({}).validate({ anything: true });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toEqual({});
    });
  });
});
