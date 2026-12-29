<p align="center">
  <img src="https://raw.githubusercontent.com/abderrahim1210/goalerts/main/goalerts-logo.svg" alt="goAlerts" width="360" />
</p>

Tiny promise-based alerts and form dialogs. Zero dependencies. Works with React, Vue or plain JavaScript.

## Install

```bash
npm install goalerts
```

## Usage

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

## Forms

Throw an `Error` inside `preConfirm` to keep the dialog open and show the message.

```ts
await goAlerts.fire({
  title: 'Change password',
  showCancel: true,
  inputs: [
    { name: 'password', type: 'password', label: 'New password', required: true },
    { name: 'confirm', type: 'password', label: 'Confirm password', required: true },
  ],
  preConfirm: (values) => {
    if (values.password !== values.confirm) throw new Error('Passwords do not match');
  },
});
```

## Options

| Option | Description |
|:--|:--|
| `title` | Dialog title (required) |
| `text` | Secondary text |
| `icon` | `success`, `error`, `warning`, `question`, `info` |
| `confirmText`, `cancelText`, `showCancel` | Buttons |
| `confirmColor` | Confirm button color |
| `input`, `placeholder` | A single field; the value is a string |
| `inputs` | Several fields; the value is an object |
| `preConfirm` | Runs before closing, can be async |
| `theme` | `light` or `dark`. By default it follows a `.dark` class or `data-theme="dark"` |

## License

MIT
