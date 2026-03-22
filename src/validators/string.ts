import { type ValidationResult, type ValidatorFn, ok, fail } from '../types.js';

/**
 * A fluent string validator. Chain methods to add constraints.
 * @example
 * ```ts
 * const validator = string().email().minLength(5);
 * const result = validator.validate('user@example.com');
 * ```
 */
export interface StringValidator {
  /** Run validation against an unknown value. */
  validate: ValidatorFn<string>;
  /** Require the string to have at least `n` characters. */
  minLength(n: number): StringValidator;
  /** Require the string to have at most `n` characters. */
  maxLength(n: number): StringValidator;
  /** Require the string to match the given regular expression. */
  pattern(regex: RegExp, message?: string): StringValidator;
  /** Require a valid email address format. */
  email(): StringValidator;
  /** Require a valid URL format. */
  url(): StringValidator;
  /** Allow `undefined` values (field is optional). */
  optional(): ValidatorFn<string | undefined>;
}

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

const URL_REGEX =
  /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,63}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)$/;

type Constraint = (value: string, path: string) => ValidationResult<string> | null;

function buildValidator(constraints: readonly Constraint[]): StringValidator {
  const validate: ValidatorFn<string> = (value, path = ''): ValidationResult<string> => {
    if (typeof value !== 'string') {
      return fail(path, `Expected string, received ${typeof value}`, value);
    }
    for (const constraint of constraints) {
      const result = constraint(value, path);
      if (result !== null) return result;
    }
    return ok(value);
  };

  return {
    validate,

    minLength(n: number): StringValidator {
      return buildValidator([
        ...constraints,
        (v, p) =>
          v.length < n
            ? fail(p, `String must be at least ${n} character(s), received ${v.length}`, v)
            : null,
      ]);
    },

    maxLength(n: number): StringValidator {
      return buildValidator([
        ...constraints,
        (v, p) =>
          v.length > n
            ? fail(p, `String must be at most ${n} character(s), received ${v.length}`, v)
            : null,
      ]);
    },

    pattern(regex: RegExp, message?: string): StringValidator {
      return buildValidator([
        ...constraints,
        (v, p) =>
          !regex.test(v)
            ? fail(p, message ?? `String does not match required pattern ${regex.toString()}`, v)
            : null,
      ]);
    },

    email(): StringValidator {
      return buildValidator([
        ...constraints,
        (v, p) => (!EMAIL_REGEX.test(v) ? fail(p, `Expected a valid email address`, v) : null),
      ]);
    },

    url(): StringValidator {
      return buildValidator([
        ...constraints,
        (v, p) => (!URL_REGEX.test(v) ? fail(p, `Expected a valid URL`, v) : null),
      ]);
    },

    optional(): ValidatorFn<string | undefined> {
      return (value, path = ''): ValidationResult<string | undefined> => {
        if (value === undefined) return ok(undefined);
        return validate(value, path);
      };
    },
  };
}

/**
 * Creates a string validator.
 *
 * @returns A fluent {@link StringValidator} with chainable constraints.
 *
 * @example
 * ```ts
 * const nameValidator = string().minLength(2).maxLength(50);
 * const emailValidator = string().email();
 * ```
 */
export function string(): StringValidator {
  return buildValidator([]);
}
