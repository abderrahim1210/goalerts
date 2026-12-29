export type InputType =
  | 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'search'
  | 'date' | 'time' | 'datetime-local' | 'month' | 'week'
  | 'color' | 'range' | 'file' | 'checkbox' | 'radio' | 'textarea' | 'select';

export interface AlertInput {
  name: string;
  type?: InputType;
  label?: string;
  placeholder?: string;
  value?: string | boolean;
  required?: boolean;
  /** For 'select' and 'radio'. */
  options?: { value: string; label: string }[];
  /** Any other HTML attribute: min, max, step, maxlength, accept, multiple, autocomplete... */
  attributes?: Record<string, string | number | boolean>;
}

/** File inputs give a File (or File[] with `multiple`). */
export type AlertValues = Record<string, string | boolean | File | File[] | null>;

export interface AlertOptions {
  title: string;
  text?: string;
  icon?: 'success' | 'error' | 'warning' | 'question' | 'info';
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  confirmColor?: string;
  input?: InputType;
  placeholder?: string;
  /** Choices for a single 'select' or 'radio' input. */
  inputOptions?: AlertInput['options'];
  inputAttributes?: AlertInput['attributes'];
  /** Several fields. The value is then an object keyed by each field's name. */
  inputs?: AlertInput[];
  /** Default: follows the page (.dark class or data-theme="dark"). */
  theme?: 'light' | 'dark';
  /** Where to mount the dialog, e.g. an open modal that traps focus. Default: document.body. */
  target?: HTMLElement | null;
  /** Throw an Error to keep the dialog open and show its message. */
  preConfirm?: (value: any) => unknown | Promise<unknown>;
}

export interface AlertResult {
  isConfirmed: boolean;
  value?: unknown;
}

// Static SVG only: never put user input in these strings (they go through innerHTML)
const ICONS = {
  success: ['#10b981', '<path class="ga-draw" pathLength="1" d="M20 33l8 8 17-18"/>'],
  error: ['#ef4444', '<path class="ga-draw" pathLength="1" d="M23 23l18 18M41 23L23 41"/>'],
  warning: ['#f59e0b', '<path class="ga-draw" pathLength="1" d="M32 14l20 35H12z"/><path d="M32 28v9M32 43v.1"/>'],
  question: ['#7571ff', '<path class="ga-draw" pathLength="1" d="M24 25c0-11 16-11 16 0 0 7-8 7-8 14"/><path d="M32 47v.1"/>'],
  info: ['#3b82f6', '<path class="ga-draw" pathLength="1" d="M32 29v18"/><path d="M32 18v.1"/>'],
} as const;

const CSS = `
.ga{position:fixed;inset:0;margin:auto;height:fit-content;max-height:90vh;overflow:auto;--bg:#fff;--fg:#111827;--muted:#6b7280;--line:#e5e7eb;border:0;border-radius:20px;padding:28px;
  width:min(92vw,400px);background:var(--bg);color:var(--fg);font:inherit;text-align:center;
  box-shadow:0 24px 60px #0004;animation:ga-in .18s ease-out}
.dark .ga:not([data-theme="light"]),[data-theme="dark"] .ga:not([data-theme="light"]),.ga[data-theme="dark"]{
  --bg:#111827;--fg:#f3f4f6;--muted:#9ca3af;--line:#374151}
.ga::backdrop{background:#0b0f1a99}
.ga-icon{display:block;width:80px;height:80px;margin:0 auto 16px;fill:none;stroke:currentColor;
  stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round;animation:ga-pop .4s cubic-bezier(.3,1.6,.6,1)}
.ga-icon .ga-halo{fill:currentColor;stroke:none;opacity:.12}
.ga-icon .ga-ring{stroke-width:2;stroke-dasharray:4 9;opacity:.5}
.ga-draw{stroke-dasharray:1;animation:ga-draw .55s .15s ease-out backwards}
@keyframes ga-pop{from{transform:scale(.5);opacity:0}}
@keyframes ga-draw{from{stroke-dashoffset:1}}
.ga h2{margin:0;font-size:1.25rem}
.ga p{margin:8px 0 0;color:var(--muted);font-size:.9rem}
.ga label{display:block;margin-top:14px;text-align:start;font-size:.8rem;color:var(--muted)}
.ga input,.ga textarea,.ga select{box-sizing:border-box;width:100%;margin-top:6px;color:var(--fg);padding:11px 14px;border:1px solid var(--line);
  border-radius:12px;background:var(--bg);font:inherit}
.ga input[type=checkbox],.ga input[type=radio]{width:auto;margin-inline-end:8px;accent-color:#7571ff}
.ga input[type=color]{height:46px;padding:4px}
.ga input[type=range]{padding:0;border:0;accent-color:#7571ff}
.ga fieldset{margin:14px 0 0;padding:0;border:0;text-align:start}
.ga legend{font-size:.8rem;color:var(--muted)}
.ga .ga-error{color:#ef4444}
.ga-actions{display:flex;gap:10px;justify-content:center;margin-top:22px}
.ga button{border:0;border-radius:12px;padding:10px 20px;font:inherit;font-weight:700;cursor:pointer}
.ga button:disabled{opacity:.6;cursor:wait}
.ga-cancel{background:var(--line);color:var(--fg)}
@keyframes ga-in{from{opacity:0;transform:scale(.94)}}
@media (prefers-reduced-motion:reduce){.ga,.ga *{animation:none!important}}
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text; // textContent: no HTML injection
  return node;
}

function fire(options: AlertOptions): Promise<AlertResult> {
  // Always refresh the CSS, so hot reload never keeps an old version
  let style = document.getElementById('ga-style');
  if (!style) {
    style = el('style');
    style.id = 'ga-style';
    document.head.append(style);
  }
  style.textContent = CSS;

  return new Promise((resolve) => {
    const dialog = el('dialog', 'ga');
    if (options.theme) dialog.dataset.theme = options.theme;
    const form = el('form');
    let busy = false;

    if (options.icon) {
      const [color, shape] = ICONS[options.icon];
      const holder = el('div');
      holder.innerHTML = `<svg class="ga-icon" viewBox="0 0 64 64" width="80" height="80" fill="none" stroke="currentColor"
        stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle class="ga-halo" cx="32" cy="32" r="31" fill="currentColor" stroke="none" opacity=".12"/>
        <circle class="ga-ring" cx="32" cy="32" r="30" stroke-width="2" stroke-dasharray="4 9" opacity=".5"/>${shape}</svg>`;
      holder.style.color = color;
      form.append(holder);
    }

    form.append(el('h2', '', options.title));
    if (options.text) form.append(el('p', '', options.text));

    const fields: AlertInput[] =
      options.inputs ??
      (options.input
        ? [{
            name: 'value',
            type: options.input,
            placeholder: options.placeholder,
            options: options.inputOptions,
            attributes: options.inputAttributes,
          }]
        : []);

    // Each field returns a function that reads its current value
    const readers = fields.map((field) => {
      const type = field.type ?? 'text';
      const name = field.label ?? field.placeholder ?? field.name;

      const setUp = (control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) => {
        control.name = field.name;
        control.required = field.required ?? false;
        if (type === 'password') control.setAttribute('autocomplete', 'current-password');
        for (const [key, value] of Object.entries(field.attributes ?? {})) {
          if (/^on/i.test(key) || value === false) continue;
          control.setAttribute(key, value === true ? '' : String(value));
        }
      };

      if (type === 'radio') {
        const group = el('fieldset');
        if (field.label) group.append(el('legend', '', field.label));
        const radios = (field.options ?? []).map((option) => {
          const radio = el('input');
          radio.type = 'radio';
          radio.value = option.value;
          radio.checked = field.value === option.value;
          setUp(radio);
          const label = el('label');
          label.append(radio, option.label);
          group.append(label);
          return radio;
        });
        form.append(group);
        return () => radios.find((r) => r.checked)?.value ?? '';
      }

      const control =
        type === 'textarea' ? el('textarea') : type === 'select' ? el('select') : el('input');
      if (control instanceof HTMLInputElement) control.type = type;
      if (control instanceof HTMLSelectElement) {
        for (const option of field.options ?? []) {
          control.add(new Option(option.label, option.value));
        }
      } else {
        control.placeholder = field.placeholder ?? '';
      }
      setUp(control);
      control.setAttribute('aria-label', name);

      if (control instanceof HTMLInputElement && type === 'checkbox') {
        control.checked = Boolean(field.value);
        const label = el('label');
        label.append(control, field.label ?? field.name);
        form.append(label);
        return () => control.checked;
      }

      // Browsers do not allow setting the value of a file input
      if (field.value !== undefined && type !== 'file') control.value = String(field.value);
      if (field.label) {
        const label = el('label', '', field.label);
        label.append(control);
        form.append(label);
      } else {
        form.append(control);
      }

      if (control instanceof HTMLInputElement && type === 'file') {
        return () => {
          const files = Array.from(control.files ?? []);
          return control.multiple ? files : (files[0] ?? null);
        };
      }
      return () => control.value;
    });

    const readValue = () => {
      const values: AlertValues = {};
      fields.forEach((field, i) => {
        values[field.name] = readers[i]();
      });
      // A single `input` returns the value itself
      return options.inputs ? values : values.value;
    };

    const error = el('p', 'ga-error');
    error.setAttribute('role', 'alert');
    const actions = el('div', 'ga-actions');
    const confirm = el('button', '', options.confirmText ?? 'OK');
    confirm.type = 'submit';
    confirm.style.background = options.confirmColor ?? '#7571ff';
    confirm.style.color = '#fff';

    const close = (result: AlertResult) => {
      dialog.close();
      dialog.remove();
      resolve(result);
    };

    if (options.showCancel) {
      const cancel = el('button', 'ga-cancel', options.cancelText ?? 'Cancel');
      cancel.type = 'button';
      cancel.onclick = () => !busy && close({ isConfirmed: false });
      actions.append(cancel);
    }
    actions.append(confirm);
    form.append(error, actions);

    form.onsubmit = async (event) => {
      event.preventDefault();
      if (busy) return;
      busy = true;
      confirm.disabled = true;
      error.textContent = '';
      try {
        const typed = readValue();
        const value = options.preConfirm ? await options.preConfirm(typed) : typed;
        close({ isConfirmed: true, value });
      } catch (err) {
        error.textContent = err instanceof Error ? err.message : String(err);
        busy = false;
        confirm.disabled = false;
      }
    };

    // Escape key
    dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation(); // do not also close a modal underneath
      if (!busy) close({ isConfirmed: false });
    });

    dialog.append(form);
    (options.target ?? document.body).append(dialog);
    dialog.showModal();
  });
}

export const goAlerts = { fire };
