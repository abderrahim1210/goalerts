<p align="center">
  <img src="./logos/goalerts-logo.svg" alt="goAlerts" width="360" />
</p>

<p align="center">Tiny promise-based alerts and form dialogs. Zero dependencies.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/goalerts"><img src="https://img.shields.io/npm/v/goalerts" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/goalerts"><img src="https://img.shields.io/npm/dm/goalerts" alt="npm downloads" /></a>
  <img src="https://img.shields.io/badge/dependencies-0-brightgreen" alt="zero dependencies" />
  <img src="https://img.shields.io/badge/types-TypeScript-3178c6" alt="TypeScript" />
  <a href="https://github.com/abderrahim1210/goalerts/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/goalerts" alt="MIT license" /></a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/abderrahim1210/goalerts/main/logos/demo.gif" alt="goAlerts demo" width="600" />
</p>

## Features

- **Promise-based:** `await` the user's answer, no callbacks to wire up.
- **Forms built in:** text, password, select, radio, checkbox, file and more.
- **Async validation:** keep the dialog open and show an error message.
- **Native `<dialog>`:** opened as a modal, closes with <kbd>Esc</kbd>.
- **Light and dark themes**, with reduced-motion support.
- **No CSS import:** styles are injected automatically.
- **Framework agnostic:** React, Vue or plain JavaScript.

## Installation

```bash
npm install goalerts
```

The package is ESM only and runs in the browser. With server-side rendering, call `fire` on the client.

## Quick start

```ts
import { goAlerts } from 'goalerts';

const result = await goAlerts.fire({
  title: 'Delete this post?',
  text: 'This cannot be undone.',
  icon: 'warning',
  showCancel: true,
  confirmText: 'Delete',
});

if (result.isConfirmed) {
  // delete it
}
```

## Examples

### Single input

```ts
const { isConfirmed, value } = await goAlerts.fire({
  title: 'Your email',
  input: 'email',
  placeholder: 'you@example.com',
  showCancel: true,
});
```

### Form with validation

Throw an `Error` inside `preConfirm` to keep the dialog open and show the message.

```ts
await goAlerts.fire({
  title: 'Change password',
  showCancel: true,
  inputs: [
    { name: 'password', type: 'password', label: 'New password', required: true,
      attributes: { minlength: 8, autocomplete: 'new-password' } },
    { name: 'confirm', type: 'password', label: 'Confirm password', required: true,
      attributes: { autocomplete: 'new-password' } },
  ],
  preConfirm: (values) => {
    if (values.password !== values.confirm) {
      throw new Error('Passwords do not match');
    }
    return values;
  },
});
```

### Async request

The confirm button stays disabled while `preConfirm` is running. What it returns becomes `result.value`.

```ts
const result = await goAlerts.fire({
  title: 'Subscribe',
  input: 'email',
  preConfirm: async (email) => {
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    if (!res.ok) throw new Error('Something went wrong');
    return res.json();
  },
});
```

## API

### `goAlerts.fire(options): Promise<AlertResult>`

| Option | Type | Description |
|:--|:--|:--|
| `title` | `string` | Dialog title (required) |
| `text` | `string` | Secondary text |
| `icon` | `'success' \| 'error' \| 'warning' \| 'question' \| 'info'` | Animated icon |
| `confirmText` | `string` | Confirm button label. Default: `OK` |
| `cancelText` | `string` | Cancel button label. Default: `Cancel` |
| `showCancel` | `boolean` | Show the cancel button |
| `confirmColor` | `string` | Confirm button color |
| `input` | `InputType` | A single field |
| `placeholder` | `string` | Placeholder of the single field |
| `inputOptions` | `{ value, label }[]` | Choices for a single `select` or `radio` |
| `inputAttributes` | `object` | HTML attributes of the single field |
| `inputs` | `AlertInput[]` | Several fields |
| `preConfirm` | `(value) => unknown` | Runs before closing, can be async |
| `theme` | `'light' \| 'dark'` | By default follows `.dark` or `data-theme="dark"` |
| `target` | `HTMLElement` | Where to mount the dialog. Default: `document.body` |

### `AlertInput`

| Property | Description |
|:--|:--|
| `name` | Key of the field in the result (required) |
| `type` | Any `InputType`. Default: `text` |
| `label`, `placeholder` | Field texts |
| `value` | Initial value (ignored for files) |
| `required` | Native browser validation |
| `options` | Choices for `select` and `radio` |
| `attributes` | Extra HTML attributes: `min`, `max`, `accept`, `multiple`... |

**`InputType`:** `text`, `password`, `email`, `number`, `tel`, `url`, `search`, `date`, `time`, `datetime-local`, `month`, `week`, `color`, `range`, `file`, `checkbox`, `radio`, `textarea`, `select`

### `AlertResult`

| Property | Description |
|:--|:--|
| `isConfirmed` | `true` if confirmed, `false` if cancelled or closed with <kbd>Esc</kbd> |
| `value` | The field value (`input`), an object keyed by name (`inputs`), or what `preConfirm` returned |

Checkboxes give a `boolean`. File inputs give a `File`, or `File[]` with `multiple`. Other fields give a `string`.

## License

[MIT](https://github.com/abderrahim1210/goalerts/blob/main/LICENSE) © Abderrahim Khali Ali