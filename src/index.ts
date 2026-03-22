/**
 * @module @schema-safe/core
 *
 * A zero-dependency, type-safe schema validation library for TypeScript.
 * Supports ESM and CommonJS with full TypeScript declaration files.
 *
 * @example
 * ```ts
 * import { createSchema, string, number, boolean, array, object } from '@schema-safe/core';
 *
 * const UserSchema = createSchema({
 *   name: string().minLength(1),
 *   email: string().email(),
 *   age: number().integer().min(18),
 *   isActive: boolean(),
 *   tags: array(string()).maxItems(5),
 * });
 *
 * const result = UserSchema.safeParse(someInput);
 * ```
 */

// Core types — re-export for consumer type usage
export type {
  SchemaError,
  ValidationResult,
  ValidationSuccess,
  ValidationFailure,
  ValidatorFn,
  SchemaShape,
} from './types.js';

// Validators
export { string } from './validators/string.js';
export type { StringValidator } from './validators/string.js';

export { number } from './validators/number.js';
export type { NumberValidator } from './validators/number.js';

export { boolean } from './validators/boolean.js';
export type { BooleanValidator } from './validators/boolean.js';

export { array } from './validators/array.js';
export type { ArrayValidator } from './validators/array.js';

export { object } from './validators/object.js';
export type { ObjectValidator, InferObjectType } from './validators/object.js';

// Top-level schema factory
export { createSchema, SchemaValidationError } from './schema.js';
export type { Schema } from './schema.js';
