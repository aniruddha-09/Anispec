import { describe, it, expect } from 'vitest';
import { createSchema, SchemaValidationError } from '../src/schema.js';
import { string } from '../src/validators/string.js';
import { number } from '../src/validators/number.js';
import { boolean } from '../src/validators/boolean.js';
import { array } from '../src/validators/array.js';
import { object } from '../src/validators/object.js';

const UserSchema = createSchema({
  name: string().minLength(1).maxLength(100).validate,
  email: string().email().validate,
  age: number().integer().min(0).max(150).validate,
  isActive: boolean().validate,
});

describe('createSchema()', () => {
  const validUser = { name: 'Alice', email: 'alice@example.com', age: 30, isActive: true };

  describe('.safeParse()', () => {
    it('returns success: true with parsed data for valid input', () => {
      const result = UserSchema.safeParse(validUser);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('Alice');
        expect(result.data.email).toBe('alice@example.com');
        expect(result.data.age).toBe(30);
        expect(result.data.isActive).toBe(true);
      }
    });

    it('returns success: false with errors for invalid input', () => {
      const result = UserSchema.safeParse({ name: '', email: 'bad', age: -1, isActive: 'yes' });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.errors.length).toBeGreaterThanOrEqual(3);
    });

    it('never throws — returns failure for completely wrong input', () => {
      expect(() => UserSchema.safeParse(null)).not.toThrow();
      const result = UserSchema.safeParse(null);
      expect(result.success).toBe(false);
    });

    it('never throws for undefined input', () => {
      expect(() => UserSchema.safeParse(undefined)).not.toThrow();
    });

    it('never throws for a string input', () => {
      expect(() => UserSchema.safeParse('hello')).not.toThrow();
    });

    it('strips unknown keys from parsed data', () => {
      const result = UserSchema.safeParse({ ...validUser, hackField: 'injected' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect('hackField' in result.data).toBe(false);
      }
    });
  });

  describe('.parse()', () => {
    it('returns parsed data for valid input', () => {
      const data = UserSchema.parse(validUser);
      expect(data.name).toBe('Alice');
    });

    it('throws SchemaValidationError for invalid input', () => {
      expect(() => UserSchema.parse({ name: '', email: 'bad', age: -1, isActive: 'yes' })).toThrow(
        SchemaValidationError,
      );
    });

    it('thrown error contains all collected errors', () => {
      try {
        UserSchema.parse({ name: '', email: 'not-email', age: 200, isActive: 1 });
        expect.fail('Should have thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(SchemaValidationError);
        const schemaErr = err as SchemaValidationError;
        expect(schemaErr.errors.length).toBeGreaterThanOrEqual(3);
      }
    });

    it('thrown error message mentions "Schema validation failed"', () => {
      try {
        UserSchema.parse({});
      } catch (err) {
        expect(err).toBeInstanceOf(SchemaValidationError);
        expect((err as Error).message).toMatch(/Schema validation failed/);
      }
    });

    it('thrown error has name "SchemaValidationError"', () => {
      try {
        UserSchema.parse({ name: 123 });
      } catch (err) {
        expect((err as SchemaValidationError).name).toBe('SchemaValidationError');
      }
    });

    it('error message uses "root" when error path is empty (non-object input)', () => {
      // Passing null produces a root-level error with path="" — triggers the || 'root' fallback
      try {
        UserSchema.parse(null);
        expect.fail('Should have thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(SchemaValidationError);
        expect((err as Error).message).toMatch(/\[root\]/);
      }
    });
  });

  describe('.validator', () => {
    it('exposes the raw validator function', () => {
      const result = UserSchema.validator(validUser);
      expect(result.success).toBe(true);
    });
  });

  describe('integration — nested schema', () => {
    const AddressSchema = createSchema({
      street: string().validate,
      city: string().validate,
      zip: string().pattern(/^\d{5}$/).validate,
    });

    const ProfileSchema = createSchema({
      user: object({
        name: string().minLength(1).validate,
        email: string().email().validate,
      }).validate,
      address: AddressSchema.validator,
      tags: array(string().validate).maxItems(3).validate,
    });

    it('validates a fully nested schema', () => {
      const result = ProfileSchema.safeParse({
        user: { name: 'Bob', email: 'bob@example.com' },
        address: { street: '1 Main St', city: 'Springfield', zip: '12345' },
        tags: ['typescript', 'oss'],
      });
      expect(result.success).toBe(true);
    });

    it('reports deeply nested errors', () => {
      const result = ProfileSchema.safeParse({
        user: { name: '', email: 'bad-email' },
        address: { street: '1 Main St', city: 'Springfield', zip: 'ABCDE' },
        tags: ['a', 'b', 'c', 'd', 'e'],
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.errors.map((e) => e.path);
        expect(paths.some((p) => p.includes('user'))).toBe(true);
      }
    });
  });

  describe('edge cases', () => {
    it('empty schema accepts any object (returns empty data)', () => {
      const EmptySchema = createSchema({});
      const result = EmptySchema.safeParse({ foo: 1 });
      expect(result.success).toBe(true);
    });

    it('all-optional schema passes for missing fields', () => {
      const PartialSchema = createSchema({
        name: string().optional(),
        age: number().optional(),
      });
      const result = PartialSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });
});
