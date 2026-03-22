import { type ValidationResult, type ValidatorFn, ok, fail } from '../types.js';

/**
 * A fluent number validator. Chain methods to add constraints.
 * @example
 * ```ts
 * const ageValidator = number().integer().min(0).max(120);
 * ```
 */
export interface NumberValidator {
  /** Run validation against an unknown value. */
  validate: ValidatorFn<number>;
  /** Require the number to be greater than or equal to `n`. */
  min(n: number): NumberValidator;
  /** Require the number to be less than or equal to `n`. */
  max(n: number): NumberValidator;
  /** Require the value to be an integer (no fractional component). */
  integer(): NumberValidator;
  /** Require the value to be strictly greater than zero. */
  positive(): NumberValidator;
  /** Allow `undefined` values (field is optional). */
  optional(): ValidatorFn<number | undefined>;
}

type Constraint = (value: number, path: string) => ValidationResult<number> | null;

function buildValidator(constraints: readonly Constraint[]): NumberValidator {
  const validate: ValidatorFn<number> = (value, path = ''): ValidationResult<number> => {
    if (typeof value !== 'number' || !isFinite(value) || isNaN(value)) {
      return fail(
        path,
        `Expected a finite number, received ${isNaN(value as number) ? 'NaN' : typeof value}`,
        value,
      );
    }
    for (const constraint of constraints) {
      const result = constraint(value, path);
      if (result !== null) return result;
    }
    return ok(value);
  };

  return {
    validate,

    min(n: number): NumberValidator {
      return buildValidator([
        ...constraints,
        (v, p) =>
          v < n ? fail(p, `Number must be greater than or equal to ${n}, received ${v}`, v) : null,
      ]);
    },

    max(n: number): NumberValidator {
      return buildValidator([
        ...constraints,
        (v, p) =>
          v > n ? fail(p, `Number must be less than or equal to ${n}, received ${v}`, v) : null,
      ]);
    },

    integer(): NumberValidator {
      return buildValidator([
        ...constraints,
        (v, p) => (!Number.isInteger(v) ? fail(p, `Expected an integer, received ${v}`, v) : null),
      ]);
    },

    positive(): NumberValidator {
      return buildValidator([
        ...constraints,
        (v, p) => (v <= 0 ? fail(p, `Expected a positive number (> 0), received ${v}`, v) : null),
      ]);
    },

    optional(): ValidatorFn<number | undefined> {
      return (value, path = ''): ValidationResult<number | undefined> => {
        if (value === undefined) return ok(undefined);
        return validate(value, path);
      };
    },
  };
}

/**
 * Creates a number validator.
 *
 * @returns A fluent {@link NumberValidator} with chainable constraints.
 *
 * @example
 * ```ts
 * const priceValidator = number().positive().max(10000);
 * ```
 */
export function number(): NumberValidator {
  return buildValidator([]);
}
