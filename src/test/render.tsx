import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach } from 'vitest';
import App from '@/App';
import { AuthProvider } from '@/hooks/AuthProvider';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: { root: Root; container: HTMLElement }[] = [];

afterEach(() => {
  while (mounted.length) {
    const { root, container } = mounted.pop()!;
    act(() => root.unmount());
    container.remove();
  }
});

/** Flushes pending promises (mockDb is async) inside act(). */
export async function flush() {
  await act(async () => {
    for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
  });
}

/** Renders the whole app at `path` (with auth) and waits for data to load. */
export async function renderApp(path: string) {
  return renderNode(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

export async function renderNode(node: ReactNode) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  await act(async () => root.render(node));
  await flush();
  return container;
}

export function text(el: Element | null | undefined) {
  return el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

export function heading(container: HTMLElement) {
  return text(container.querySelector('h1'));
}

export function byText<T extends Element = HTMLElement>(
  container: HTMLElement,
  selector: string,
  match: string | RegExp
): T {
  const el = [...container.querySelectorAll<T>(selector)].find((e) =>
    typeof match === 'string' ? text(e) === match : match.test(text(e))
  );
  if (!el) throw new Error(`No <${selector}> matching ${match}`);
  return el;
}

export async function click(el: Element) {
  await act(async () => {
    (el as HTMLElement).click();
  });
  await flush();
}

/** Sets an input's value the way React expects and fires input/change. */
export async function type(el: Element, value: string) {
  const input = el as HTMLInputElement | HTMLTextAreaElement;
  const proto = Object.getPrototypeOf(input);
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')!.set!;
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

export async function submit(form: Element) {
  await act(async () => {
    (form as HTMLFormElement).requestSubmit();
  });
  await flush();
}

export function labelled<T extends HTMLElement = HTMLInputElement>(
  container: HTMLElement,
  label: string
): T {
  const l = byText<HTMLLabelElement>(container, 'label', label);
  const el = container.ownerDocument.getElementById(l.htmlFor) as T | null;
  if (!el) throw new Error(`No control for label ${label}`);
  return el;
}
