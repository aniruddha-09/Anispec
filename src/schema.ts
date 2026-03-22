import {
  type ValidationResult,
  type ValidatorFn,
  type SchemaShape,
  type SchemaError,
} from './types.js';
import { object, type InferObjectType } from './validators/object.js';

/**
 * A compiled schema with `.parse()` and `.safeParse()` methods.
 * Created via {@link createSchema}.
 *
 * @typeParam T - The inferred TypeScript type of the validated output.
 */
export interface Schema<T extends Record<string, unknown>> {
  /**
   * Validates `input` and returns the parsed data on success.
   * **Throws** a {@link SchemaValidationError} on failure.
   *
   * Use this when you're confident the input is valid and want to fail fast.
   * @throws {@link SchemaValidationError}
   */
  parse(input: unknown): T;

  /**
   * Validates `input` and returns a {@link ValidationResult} discriminated union.
   * Never throws — check `result.success` to branch.
   *
   * @example
   * ```ts
   * const result = userSchema.safeParse(rawInput);
   * if (result.success) {
   *   // result.data is typed as T
   * } else {
   *   // result.errors is SchemaError[]
   * }
   * ```
   */
  safeParse(input: unknown): ValidationResult<T>;

  /**
   * The underlying validator function — useful for composing schemas.
   */
  readonly validator: ValidatorFn<T>;
}

/**
 * Error thrown by {@link Schema.parse} when validation fails.
 */
export class SchemaValidationError extends Error {
  /** The list of all validation errors. */
  public readonly errors: readonly SchemaError[];

  public constructor(errors: readonly SchemaError[]) {
    const summary = errors.map((e) => `  - [${e.path || 'root'}]: ${e.message}`).join('\n');
    super(`Schema validation failed:\n${summary}`);
    this.name = 'SchemaValidationError';
    this.errors = errors;
  }
}

/**
 * Creates a type-safe schema from a shape of field validators.
 *
 * @param shape - A record mapping field names to their {@link ValidatorFn}s.
 * @returns A {@link Schema} with `.parse()` and `.safeParse()` methods.
 *
 * @example
 * ```ts
 * import { createSchema, string, number, boolean } from '@schema-safe/core';
 *
 * const UserSchema = createSchema({
 *   name: string().minLength(1).maxLength(100),
 *   email: string().email(),
 *   age: number().integer().min(0).max(150),
 *   isActive: boolean(),
 * });
 *
 * // Throws on invalid input
 * const user = UserSchema.parse(rawInput);
 *
 * // Never throws — safe for user-facing validation
 * const result = UserSchema.safeParse(rawInput);
 * if (result.success) {
 *   console.log(result.data.email);
 * }
 * ```
 */
export function createSchema<S extends SchemaShape<Record<string, unknown>>>(
  shape: S,
): Schema<InferObjectType<S>> {
  type T = InferObjectType<S>;
  const objectValidator = object(shape);
  const validator: ValidatorFn<T> = (value, path) => objectValidator.validate(value, path);

  return {
    validator,

    safeParse(input: unknown): ValidationResult<T> {
      return validator(input);
    },

    parse(input: unknown): T {
      const result = validator(input);
      if (result.success) return result.data;
      throw new SchemaValidationError(result.errors);
    },
  };
}
