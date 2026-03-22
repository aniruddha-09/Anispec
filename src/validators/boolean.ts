import { type ValidationResult, type ValidatorFn, ok, fail } from '../types.js';

/**
 * A strict boolean validator. Only accepts `true` or `false` — not truthy/falsy values.
 * @example
 * ```ts
 * const validator = boolean();
 * validator.validate(true);  // { success: true, data: true }
 * validator.validate(1);     // { success: false, errors: [...] }
 * ```
 */
export interface BooleanValidator {
  /** Run validation against an unknown value. */
  validate: ValidatorFn<boolean>;
  /** Allow `undefined` values (field is optional). */
  optional(): ValidatorFn<boolean | undefined>;
}

/**
 * Creates a strict boolean validator.
 * Rejects all truthy/falsy coercions — only `true` or `false` are valid.
 *
 * @returns A {@link BooleanValidator}.
 *
 * @example
 * ```ts
 * const isActiveValidator = boolean();
 * ```
 */
export function boolean(): BooleanValidator {
  const validate: ValidatorFn<boolean> = (value, path = ''): ValidationResult<boolean> => {
    if (typeof value !== 'boolean') {
      return fail(path, `Expected boolean, received ${typeof value}`, value);
    }
    return ok(value);
  };

  return {
    validate,

    optional(): ValidatorFn<boolean | undefined> {
      return (value, path = ''): ValidationResult<boolean | undefined> => {
        if (value === undefined) return ok(undefined);
        return validate(value, path);
      };
    },
  };
}
