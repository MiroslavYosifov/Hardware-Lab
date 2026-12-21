// Typed markup for the lesson models: everything a model draws is a React node.
//
// The lesson code composes diagrams from small helpers. Where it used to join
// HTML strings with `+`, it now calls cat(...). Strings keep JavaScript `+`
// semantics; a string that sits next to an element becomes text. Authored
// translations may still carry a few inline tags (<b>, <code>, <pre> …):
// rich() turns exactly those into elements and rejects anything else.
import { createElement, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

export type Markup = ReactNode;
type Part = Markup | readonly Part[];

const INLINE = new Set(['b', 'strong', 'em', 'i', 'code', 'pre', 'small', 'sub', 'sup', 'br', 'p']);
const VOID = new Set(['br']);
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const TOKEN = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\s*(\/?)>|&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g;

const decode = (entity: string, raw: string) => {
  if (entity[0] !== '#') return ENTITIES[entity] ?? raw;
  const code = entity[1] === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
  return String.fromCodePoint(code);
};

/** Authored text with the few inline tags the course uses, as React nodes. */
export function rich(text: string): Markup {
  if (!/[<&]/.test(text)) return text;
  if (text.includes('[object Object]')) throw new Error('Markup was joined as a string: ' + text);
  type Open = { tag: string; children: Markup[] };
  const stack: Open[] = [{ tag: '', children: [] }];
  const push = (node: Markup) => {
    const into = stack.at(-1)!.children;
    if (typeof node === 'string' && typeof into.at(-1) === 'string') into.push(into.pop() + node);
    else into.push(node);
  };
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const [raw, closing, name, selfClosing, entity] = m;
    push(text.slice(last, m.index));
    last = m.index + raw.length;
    if (entity) {
      push(decode(entity, raw));
      continue;
    }
    const tag = name.toLowerCase();
    if (!INLINE.has(tag)) throw new Error(`Unsupported tag <${tag}> in authored text: ${text}`);
    if (closing) {
      const open = stack.pop();
      if (!open || open.tag !== tag) throw new Error(`Unbalanced </${tag}> in: ${text}`);
      push(createElement(tag, null, ...open.children));
    } else if (VOID.has(tag) || selfClosing) push(createElement(tag));
    else stack.push({ tag, children: [] });
  }
  push(text.slice(last));
  if (stack.length !== 1) throw new Error(`Unclosed <${stack.at(-1)!.tag}> in: ${text}`);
  const [root] = stack;
  const parts = root.children.filter(x => x !== '');
  return parts.length === 1 ? parts[0] : createElement(Fragment, null, ...parts);
}

const primitive = (x: unknown): x is string | number | boolean | null | undefined | bigint =>
  x === null || (typeof x !== 'object' && typeof x !== 'function');

/**
 * Join diagram parts. With only strings and numbers it is JavaScript `+`
 * (so it is safe on plain text); otherwise the parts become siblings.
 */
export function cat(...input: Part[]): Markup {
  const parts = input.flat(Infinity as 1) as Markup[];
  if (parts.every(primitive)) {
    if (parts.length && parts.every(x => typeof x === 'number'))
      throw new Error('cat() on numbers only: arithmetic was mistaken for markup');
    return parts.map(String).join('');
  }
  const children: Markup[] = [];
  let text: string | null = null;
  const flush = () => {
    if (text) children.push(rich(text));
    text = null;
  };
  for (const part of parts) {
    if (primitive(part)) text = (text ?? '') + String(part);
    else {
      flush();
      if (isValidElement(part) && part.type === Fragment && part.key === null) {
        const inner = (part as ReactElement<{ children?: Markup }>).props.children;
        children.push(...(Array.isArray(inner) ? inner : [inner]));
      } else children.push(part);
    }
  }
  flush();
  if (children.length === 1 && isValidElement(children[0])) return children[0];
  return createElement(Fragment, null, ...children);
}

/** Array.prototype.join for lists that may hold markup. */
export function joined(list: readonly Markup[], separator: Markup = ''): Markup {
  if (list.every(primitive)) return list.join(separator as string);
  return cat(...list.flatMap((x, i) => (i ? [separator, x] : [x])));
}

/** A child that may be authored text: strings go through rich(). */
export const child = (x: Markup): Markup => (typeof x === 'string' ? rich(x) : x);

const P = (d: string, extra?: Record<string, string | number>) => <path d={d} {...extra} />;
export const icons = {
  chip: (
    <>
      <rect x="5" y="5" width="14" height="14" rx="2" />
      {P('M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3')}
      <rect x="9" y="9" width="6" height="6" rx=".8" />
    </>
  ),
  arrow: P('M4 12h16m-7-7 7 7-7 7'),
  back: P('M20 12H4m7-7-7 7 7 7'),
  down: P('m6 9 6 6 6-6'),
  book: P('M12 6c-3-2-7-2-10-1v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14'),
  tick: P('m5 12 4 4L19 6'),
  cross: P('m6 6 12 12M6 18 18 6'),
  menu: P('M3 6h18M3 12h13M3 18h18'),
  reset: P('M3 10a9 9 0 1 1 2.4 8.6M3 4v6h6'),
  play: P('m7 4 12 8-12 8Z', { fill: 'currentColor' }),
  pause: P('M8 5v14m8-14v14', { strokeWidth: '4' }),
  end: (
    <>
      {P('m5 5 10 7-10 7Z', { fill: 'currentColor' })}
      {P('M19 5v14')}
    </>
  ),
  code: P('m7 7-5 5 5 5M17 7l5 5-5 5m-4-13-3 16'),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      {P('M12 12h.1')}
    </>
  ),
  bolt: P('M14 2 4 14h7l-1 8 10-12h-7z'),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      {P('m8 12 3 3 5-6')}
    </>
  ),
} satisfies Record<string, ReactElement>;
export type IconName = keyof typeof icons;

/** Icon as used inside the lesson models (same element as <Icon>). */
export const ico = (name: IconName, size = 18) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.85"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {icons[name]}
  </svg>
);
