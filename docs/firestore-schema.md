# ManyEquations v2.0 — Firestore Schema & Compatibility Spec

> **Goal:** 100% backward compatibility with existing Firestore data from v1.0.0 while remaining on the **Firebase Spark (Free) Plan** ($0/month).

---

## 1. Existing Firestore Collections

Do **not** rename collections or existing field names. Preserve legacy typos (`createAt`, `updateAt`, `author_uid`) so existing documents load and update cleanly.

### Collection: `equations`

Document ID: auto-generated Firestore ID (`string`).

| Field         | Firestore Type | Required | Notes                                                                                                            |
| ------------- | -------------- | -------- | ---------------------------------------------------------------------------------------------------------------- |
| `name`        | `string`       | Yes      | Equation title (e.g. `"Quadratic Formula"`).                                                                     |
| `mathValue`   | `map`          | Yes      | `{ type: "stex" \| "html", text: string }`. Legacy sTeX strings often include `$$...$$` wrappers.                |
| `description` | `string`       | Yes      | HTML string (authored in CKEditor 5 in v1, TipTap in v2). **Must be sanitized with DOMPurify before rendering.** |
| `author_uid`  | `string`       | Yes      | Firebase Auth UID of creator. Enforced by `firestore.rules`.                                                     |
| `createAt`    | `Timestamp`    | Yes      | Server timestamp set on creation (`serverTimestamp()`).                                                          |
| `updateAt`    | `Timestamp`    | Yes      | Server timestamp set on create & update (`serverTimestamp()`).                                                   |
| `variables`   | `array<map>`   | Yes      | List of variable objects (may be empty `[]`).                                                                    |

#### `variables[]` Item Schema

| Field               | Type               | Required | Notes                                                                                                    |
| ------------------- | ------------------ | -------- | -------------------------------------------------------------------------------------------------------- |
| `id`                | `string`           | Yes      | Identifier used in `toCalc` formulas (e.g. `"x"`, `"a"`, `"b"`).                                         |
| `name`              | `string`           | Yes      | Display name (e.g. `"Velocity"`).                                                                        |
| `mathValue`         | `map`              | Yes      | `{ type: "stex" \| "html", text: string }` for symbol rendering.                                         |
| `toCalc`            | `string`           | Yes      | Expression solving for this variable using sibling `id`s (e.g. `(-b + Math.sqrt(b*b - 4*a*c)) / (2*a)`). |
| `description`       | `string`           | No       | HTML description of the variable (sanitize with DOMPurify).                                              |
| `defaultValue`      | `number`           | No       | Default numeric input value.                                                                             |
| `startDefaultValue` | `number`           | No       | Default X-axis start value when plotting.                                                                |
| `endDefaultValue`   | `number`           | No       | Default X-axis end value when plotting.                                                                  |
| `ticksDefaultValue` | `number`           | No       | Default number of ticks (clamped `1..30`).                                                               |
| `defaultAxis`       | `"X" \| "Y" \| ""` | No       | Legacy `Axis` enum stored as string (`"X"`, `"Y"`, or omitted/`""`).                                     |
| `defaultUnit`       | `string`           | No       | SI unit label (from `si-units.ts`).                                                                      |
| `quantity`          | `string`           | No       | Physical quantity name (from `si-units.ts`).                                                             |

---

### Collection: `users`

Document ID: Firebase Auth `uid`.

| Field           | Type             | Notes                                |
| --------------- | ---------------- | ------------------------------------ |
| `uid`           | `string`         | Firebase Auth UID                    |
| `email`         | `string \| null` | User email                           |
| `displayName`   | `string \| null` | User display name                    |
| `photoURL`      | `string \| null` | Profile photo URL                    |
| `emailVerified` | `boolean`        | Email verification status            |
| `createAt`      | `Timestamp`      | Server timestamp (merged on sign-in) |

---

## 2. TypeScript Domain Types (`src/types/equation.ts`)

```ts
import type { Timestamp } from 'firebase/firestore';

export type MathValueType = 'stex' | 'html';

export interface MathValue {
  type: MathValueType;
  text: string;
}

export type Axis = 'X' | 'Y' | '';

export interface Variable {
  id: string;
  name: string;
  mathValue: MathValue;
  toCalc: string;
  description?: string;
  startDefaultValue?: number;
  endDefaultValue?: number;
  ticksDefaultValue?: number;
  defaultAxis?: Axis;
  defaultValue?: number;
  defaultUnit?: string;
  quantity?: string;
}

export interface Equation {
  id: string;
  name: string;
  mathValue: MathValue;
  description: string;
  author_uid: string;
  createAt?: Timestamp | Date | null;
  updateAt?: Timestamp | Date | null;
  variables: Variable[];
}

export type EquationInput = Omit<Equation, 'id' | 'createAt' | 'updateAt'>;
```

### Serialization Rules

- **Reading (`fromFirestore`)**:
  - Default `variables` to `[]` if missing.
  - Default `mathValue` to `{ type: 'stex', text: '' }` if missing.
  - Normalize `defaultAxis`: only accept `'X'` or `'Y'`, otherwise `''`.
- **Writing (`toFirestore`)**:
  - Strip all keys with value `undefined` (Firestore rejects `undefined`).
  - Never write `id` inside the document body.
  - Use `serverTimestamp()` from `firebase/firestore` for `createAt` (create only) and `updateAt` (create & update).

---

## 3. Legacy `toCalc` Safe Evaluation Strategy (`src/lib/math-eval.ts`)

In v1.0.0, `variables[].toCalc` was evaluated with `eval()`. In v2.0, **never use `eval()` or `new Function()`**.

Use `mathjs` (`create`, `all` or `evaluate`) with a lightweight pre-processor so legacy JS expressions continue working:

1. Replace common JS `Math.*` references before passing to `mathjs`:
   - `Math.PI` -> `pi`
   - `Math.E` -> `e`
   - `Math.LN2` -> `LN2`, `Math.LN10` -> `LN10`
   - `Math.pow(` -> `pow(`
   - `Math.sqrt(` -> `sqrt(`
   - `Math.abs(` -> `abs(`
   - `Math.sin(` / `Math.cos(` / `Math.tan(` / `Math.asin(` / `Math.acos(` / `Math.atan(` / `Math.atan2(` -> remove `Math.`
   - `Math.log(` / `Math.log10(` / `Math.log2(` / `Math.exp(` -> remove `Math.`
   - `Math.floor(` / `Math.ceil(` / `Math.round(` / `Math.min(` / `Math.max(` -> remove `Math.`
   - General fallback: strip `Math.` prefix (`/\bMath\.([a-zA-Z0-9_]+)\b/g` -> `$1`).
   - Support JS exponentiation `**` -> `^`.
2. Pass sibling variable values as a plain numeric scope object `{ [varId]: Number(value) }`.
3. Return `number` (or `NaN` / descriptive error string on invalid expression, never throwing unhandled exceptions).

---

## 4. Legacy LaTeX (`mathValue`) Rendering Strategy (`src/components/MathDisplay.tsx`)

- When `mathValue.type === 'stex'` (or unknown):
  - Trim whitespace.
  - Strip outer `$$...$$`, `$...$`, `\[...\]`, or `\(...\)` delimiters (detecting display mode vs inline mode).
  - Render with `katex.renderToString(latex, { displayMode, throwOnError: false })`.
- When `mathValue.type === 'html'`:
  - Sanitize with `DOMPurify.sanitize(mathValue.text)` and render safely.

---

## 5. Firestore Security Rules (`firestore.rules`)

Keep rules simple and strict:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /equations/{document} {
      allow read: if true;
      allow create: if request.auth != null
                    && request.resource.data.author_uid == request.auth.uid;
      allow update, delete: if request.auth != null
                            && resource.data.author_uid == request.auth.uid;
    }
    match /users/{userId} {
      allow read, update, delete: if request.auth != null
                                  && request.auth.uid == userId;
      allow create: if request.auth != null
                    && request.auth.uid == userId;
    }
  }
}
```
