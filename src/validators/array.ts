import { type ValidationResult, type ValidatorFn, ok, fail, failMany } from '../types.js';
import type { SchemaError } from '../types.js';

/**
 * A fluent array validator. Validates every item against a provided item validator.
 * @example
 * ```ts
 * const validator = array(string().email()).minItems(1).maxItems(10);
 * ```
 */
export interface ArrayValidator<T> {
  /** Run validation against an unknown value. */
  validate: ValidatorFn<T[]>;
  /** Require the array to have at least `n` items. */
  minItems(n: number): ArrayValidator<T>;
  /** Require the array to have at most `n` items. */
  maxItems(n: number): ArrayValidator<T>;
  /** Allow `undefined` values (field is optional). */
  optional(): ValidatorFn<T[] | undefined>;
}

type Constraint<T> = (value: T[], path: string) => ValidationResult<T[]> | null;

function buildValidator<T>(
  itemValidator: ValidatorFn<T>,
  constraints: readonly Constraint<T>[],
): ArrayValidator<T> {
  const validate: ValidatorFn<T[]> = (value, path = ''): ValidationResult<T[]> => {
    if (!Array.isArray(value)) {
      return fail(path, `Expected array, received ${typeof value}`, value);
    }

    // Collect ALL item errors rather than short-circuiting on the first
    const allErrors: SchemaError[] = [];
    const parsed: T[] = [];

    for (let i = 0; i < value.length; i++) {
      const itemPath = path !== '' ? `${path}[${i}]` : `[${i}]`;
      const result = itemValidator(value[i], itemPath);
      if (result.success) {
        parsed.push(result.data);
      } else {
        allErrors.push(...result.errors);
      }
    }

    if (allErrors.length > 0) return failMany(allErrors);

    for (const constraint of constraints) {
      const result = constraint(parsed, path);
      if (result !== null) return result;
    }

    return ok(parsed);
  };

  return {
    validate,

    minItems(n: number): ArrayValidator<T> {
      return buildValidator(itemValidator, [
        ...constraints,
        (v, p) =>
          v.length < n
            ? fail(p, `Array must have at least ${n} item(s), received ${v.length}`, v)
            : null,
      ]);
    },

    maxItems(n: number): ArrayValidator<T> {
      return buildValidator(itemValidator, [
        ...constraints,
        (v, p) =>
          v.length > n
            ? fail(p, `Array must have at most ${n} item(s), received ${v.length}`, v)
            : null,
      ]);
    },

    optional(): ValidatorFn<T[] | undefined> {
      return (value, path = ''): ValidationResult<T[] | undefined> => {
        if (value === undefined) return ok(undefined);
        return validate(value, path);
      };
    },
  };
}

/**
 * Creates an array validator that applies `itemValidator` to each element.
 * All item errors are collected before returning (non-short-circuit).
 *
 * @param itemValidator - The validator for each array element.
 * @returns A fluent {@link ArrayValidator}.
 *
 * @example
 * ```ts
 * const tagsValidator = array(string().minLength(1)).maxItems(5);
 * ```
 */
export function array<T>(itemValidator: ValidatorFn<T>): ArrayValidator<T> {
  return buildValidator(itemValidator, []);
}
