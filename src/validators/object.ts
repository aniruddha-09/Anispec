import {
  type ValidationResult,
  type ValidatorFn,
  type SchemaShape,
  ok,
  fail,
  failMany,
} from '../types.js';
import type { SchemaError } from '../types.js';

/**
 * The inferred TypeScript type for an object validated by a given {@link SchemaShape}.
 */
export type InferObjectType<S extends SchemaShape<Record<string, unknown>>> = {
  [K in keyof S]: S[K] extends ValidatorFn<infer T> ? T : never;
};

/**
 * A fluent object validator that validates a fixed shape of fields.
 * All field errors are collected before returning — no short-circuit on first failure.
 * Unknown keys in the input are stripped from the parsed output (safe parsing).
 *
 * @example
 * ```ts
 * const userValidator = object({
 *   name: string().minLength(1),
 *   age: number().integer().min(0),
 * });
 * ```
 */
export interface ObjectValidator<T extends Record<string, unknown>> {
  /** Run validation against an unknown value. */
  validate: ValidatorFn<T>;
  /** Allow `undefined` values (field is optional). */
  optional(): ValidatorFn<T | undefined>;
}

/**
 * Creates an object validator from a shape of field validators.
 * - Collects ALL field-level errors before returning.
 * - Strips unknown keys from the output (safe by default).
 *
 * @param shape - A record mapping field names to their validator functions.
 * @returns An {@link ObjectValidator} for the inferred type.
 *
 * @example
 * ```ts
 * const addressValidator = object({
 *   street: string(),
 *   city: string(),
 *   zip: string().pattern(/^\d{5}$/),
 * });
 * ```
 */
export function object<S extends SchemaShape<Record<string, unknown>>>(
  shape: S,
): ObjectValidator<InferObjectType<S>> {
  type T = InferObjectType<S>;

  const validate: ValidatorFn<T> = (value, path = ''): ValidationResult<T> => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return fail(
        path,
        `Expected object, received ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`,
        value,
      );
    }

    const input = value as Record<string, unknown>;
    const allErrors: SchemaError[] = [];
    const parsed: Record<string, unknown> = {};

    for (const key of Object.keys(shape) as Array<keyof S>) {
      const fieldPath = path !== '' ? `${String(path)}.${String(key)}` : String(key);
      const fieldValidator = shape[key] as ValidatorFn<unknown>;
      const fieldValue = input[String(key)];
      const result = fieldValidator(fieldValue, fieldPath);

      if (result.success) {
        parsed[String(key)] = result.data;
      } else {
        allErrors.push(...result.errors);
      }
    }

    if (allErrors.length > 0) return failMany(allErrors);

    return ok(parsed as T);
  };

  return {
    validate,

    optional(): ValidatorFn<T | undefined> {
      return (value, path = ''): ValidationResult<T | undefined> => {
        if (value === undefined) return ok(undefined);
        return validate(value, path);
      };
    },
  };
}
