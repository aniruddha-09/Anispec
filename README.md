# Anispec

[![CI](https://github.com/ani-coder01/Anispec/actions/workflows/ci.yml/badge.svg)](https://github.com/ani-coder01/Anispec/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/ani-coder01/Anispec)
[![npm](https://img.shields.io/npm/v/anispec)](https://www.npmjs.com/package/anispec)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-green)](https://nodejs.org/)

> A **zero-dependency**, type-safe schema validation library for TypeScript.  
> Ships in both **ESM** and **CommonJS** with full `.d.ts` declarations.

---

## Features

- ✅ **100% type-safe** — output types are inferred from your schema, no `any`
- 🚫 **Zero dependencies** — nothing in `dependencies`, only dev tooling
- 📦 **Dual format** — ESM (`import`) and CJS (`require`) from one package
- 🔍 **Non-short-circuit validation** — collects ALL errors in one pass
- 🛡️ **Safe parsing** — unknown keys are stripped from output by default
- 🧪 **100% test coverage** — every line, branch, and function is tested
- 🔗 **Fluent API** — chainable, readable validator builders

---

## Installation

```bash
npm install anispec
# or
yarn add anispec
# or
pnpm add anispec
```

---

## Quick Start

```ts
import { createSchema, string, number, boolean, array, object } from 'anispec';

const UserSchema = createSchema({
  name:     string().minLength(1).maxLength(100).validate,
  email:    string().email().validate,
  age:      number().integer().min(0).max(150).validate,
  isActive: boolean().validate,
  tags:     array(string().validate).maxItems(5).validate,
});

// ✅ Safe parse — never throws
const result = UserSchema.safeParse(rawInput);
if (result.success) {
  console.log(result.data.email); // fully typed
} else {
  console.error(result.errors);   // SchemaError[]
}

// ✅ Parse — throws SchemaValidationError on failure
const user = UserSchema.parse(rawInput);
```

---

## API Reference

### `createSchema(shape)`

Creates a reusable schema from a shape of field validators.

| Method | Returns | Behavior |
|---|---|---|
| `.safeParse(input)` | `ValidationResult<T>` | Never throws. Returns discriminated union. |
| `.parse(input)` | `T` | Throws `SchemaValidationError` on failure. |
| `.validator` | `ValidatorFn<T>` | The raw validator — composable into other schemas. |

---

### `string()`

Creates a fluent string validator.

```ts
string()
  .minLength(n)          // minimum character count
  .maxLength(n)          // maximum character count
  .pattern(regex, msg?)  // must match regex
  .email()               // valid email address
  .url()                 // valid http/https URL
  .optional()            // allows undefined
```

**Examples:**
```ts
string().email().validate('user@example.com');   // ✅
string().minLength(8).validate('hi');            // ❌ too short
string().url().validate('not-a-url');            // ❌ invalid URL
```

---

### `number()`

Creates a fluent number validator. Rejects `NaN` and `Infinity`.

```ts
number()
  .min(n)       // value >= n
  .max(n)       // value <= n
  .integer()    // no fractional component
  .positive()   // value > 0
  .optional()   // allows undefined
```

**Examples:**
```ts
number().integer().min(0).validate(25);   // ✅
number().positive().validate(-1);         // ❌ must be > 0
number().validate(NaN);                   // ❌ NaN rejected
```

---

### `boolean()`

Creates a **strict** boolean validator. Rejects truthy/falsy coercions.

```ts
boolean()
  .optional()   // allows undefined
```

**Examples:**
```ts
boolean().validate(true);    // ✅
boolean().validate(1);       // ❌ — not a boolean
boolean().validate('true');  // ❌ — not a boolean
```

---

### `array(itemValidator)`

Creates an array validator. All item errors are collected in a single pass.

```ts
array(itemValidator)
  .minItems(n)   // array.length >= n
  .maxItems(n)   // array.length <= n
  .optional()    // allows undefined
```

**Examples:**
```ts
array(string().email().validate).validate(['a@b.com', 'c@d.com']);  // ✅
array(number().validate).validate([1, 'two', 3]);                   // ❌ collects [1] error
array(string().validate).minItems(1).validate([]);                  // ❌ too few items
```

---

### `object(shape)`

Creates an object validator from a shape of field validators.

- **Collects all field errors** before returning (non-short-circuit)
- **Strips unknown keys** from the parsed output
- Reports errors with **dot-notation paths** (e.g., `user.address.zip`)

```ts
object({
  street:  string().validate,
  zip:     string().pattern(/^\d{5}$/).validate,
}).optional()   // allows undefined
```

**Nested schemas:**
```ts
const AddressSchema = createSchema({
  street: string().validate,
  city:   string().validate,
  zip:    string().pattern(/^\d{5}$/).validate,
});

const ProfileSchema = createSchema({
  user:    object({ name: string().validate, email: string().email().validate }).validate,
  address: AddressSchema.validator,   // compose schemas!
  tags:    array(string().validate).maxItems(3).validate,
});
```

---

### `ValidationResult<T>`

A discriminated union returned by every validator:

```ts
type ValidationResult<T> =
  | { success: true;  data: T }
  | { success: false; errors: SchemaError[] }

interface SchemaError {
  path:     string;   // e.g. "user.address.zip"
  message:  string;   // human-readable description
  received: unknown;  // the actual value received
}
```

---

## Semantic Versioning with Changesets

This library uses [Changesets](https://github.com/changesets/changesets) to manage releases.

### Making a change

```bash
# 1. Write your code change
# 2. Add a changeset describing the change
npx changeset

# 3. Select the bump type (major / minor / patch)
# 4. Write a summary of the change
# 5. Commit the generated .changeset/*.md file with your PR
```

### Releasing a new version

```bash
# After merging PRs with changesets:
npx changeset version    # Bumps package.json + generates CHANGELOG.md
git add . && git commit -m "chore: version packages"
npm run release          # Builds → publishes to npm
```

> **Semantic Versioning rules:**
> - `patch` (v1.0.0 → v1.0.1) — Bug fixes
> - `minor` (v1.0.0 → v1.1.0) — New backwards-compatible features
> - `major` (v1.0.0 → v2.0.0) — Breaking API changes

---

## Development

```bash
git clone https://github.com/ani-coder01/Anispec.git
cd Anispec
npm install

npm run test            # Run tests
npm run test:coverage   # Run tests + check 100% coverage
npm run lint            # ESLint
npm run format          # Prettier
npm run build           # Build ESM + CJS
npm run docs            # Generate TypeDoc HTML
```

---

## Architecture

```
src/
├── types.ts                  # Core types: ValidationResult, SchemaError, ValidatorFn
├── schema.ts                 # createSchema() — top-level entry point
├── index.ts                  # Public exports
└── validators/
    ├── string.ts             # string() — fluent string validator
    ├── number.ts             # number() — fluent number validator
    ├── boolean.ts            # boolean() — strict boolean validator
    ├── array.ts              # array() — typed array validator
    └── object.ts             # object() — shape-based object validator

tests/
├── schema.test.ts            # Integration + createSchema() tests
└── validators/
    ├── string.test.ts
    ├── number.test.ts
    ├── boolean.test.ts
    ├── array.test.ts
    └── object.test.ts
```

---

## License

[MIT](./LICENSE) © ani-coder01
