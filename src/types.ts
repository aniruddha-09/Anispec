/**
 * Represents a validation error at a specific path within the input.
 */
export interface SchemaError {
  /** Dot-notation path to the field that failed validation (e.g., "user.address.zip"). */
  readonly path: string;
  /** Human-readable description of why validation failed. */
  readonly message: string;
  /** The actual value that was received at this path. */
  readonly received: unknown;
}

/**
 * A successful validation result containing the parsed, type-safe data.
 */
export interface ValidationSuccess<T> {
  readonly success: true;
  readonly data: T;
  readonly errors?: never;
}

/**
 * A failed validation result containing an array of schema errors.
 */
export interface ValidationFailure {
  readonly success: false;
  readonly errors: readonly SchemaError[];
  readonly data?: never;
}

/**
 * Discriminated union result returned by every validator.
 * Check `result.success` to narrow the type.
 *
 * @example
 * ```ts
 * const result = string().validate('hello');
 * if (result.success) {
 *   console.log(result.data); // string
 * } else {
 *   console.error(result.errors); // SchemaError[]
 * }
 * ```
 */
export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

/**
 * A callable validator function for a value of type `T`.
 * @param value - The raw unknown input to validate.
 * @param path - The dot-notation path for error reporting (default: `""`).
 */
export type ValidatorFn<T> = (value: unknown, path?: string) => ValidationResult<T>;

/**
 * Maps each key of a shape `T` to a validator function for that key's type.
 * Used by `object()` and `createSchema()`.
 */
export type SchemaShape<T extends Record<string, unknown>> = {
  [K in keyof T]-?: ValidatorFn<T[K]>;
};

/** @internal Creates a successful ValidationResult. */
export function ok<T>(data: T): ValidationSuccess<T> {
  return { success: true, data };
}

/** @internal Creates a failed ValidationResult with a single error. */
export function fail(path: string, message: string, received: unknown): ValidationFailure {
  return { success: false, errors: [{ path, message, received }] };
}

/** @internal Creates a failed ValidationResult with multiple errors. */
export function failMany(errors: SchemaError[]): ValidationFailure {
  return { success: false, errors };
}
