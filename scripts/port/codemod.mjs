// One-time migration helper: rewrites natural-language strings in legacy code
// into tx('namespace.key', {placeholders}) calls and collects the texts.
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';

export const CYR = /[А-Яа-яЁё]/;
export const parse = src => acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true });

const TR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sht',ъ:'a',ь:'y',ю:'yu',я:'ya',ё:'yo' };
export function slugify(text, max = 28) {
  const s = text.toLowerCase().replace(/\{[^}]*\}/g, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/[а-яё]/g, c => TR[c]).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  let out = '';
  for (const w of s.split('_')) { if (!w) continue; if ((out + '_' + w).length > max && out) break; out = out ? out + '_' + w : w; }
  return out || 'txt';
}

/** Key registry for one namespace: same text → same key. */
export class Strings {
  constructor(ns) { this.ns = ns; this.byText = new Map(); this.texts = {}; }
  key(text) {
    if (this.byText.has(text)) return this.byText.get(text);
    const base = slugify(text); let k = base, i = 2;
    while (k in this.texts) k = `${base}_${i++}`;
    this.texts[k] = text; this.byText.set(text, k);
    return k;
  }
  full(text) { return this.ns ? `${this.ns}.${this.key(text)}` : this.key(text); }
}

const MARKUP_CALLS = new Set(['ico', 'icoBtn', 'ib', 'reset']);
const TEXT_ATTRS = new Set(['aria-label', 'title', 'placeholder', 'alt']);
const isMarkupExpr = e => e.type === 'CallExpression' && e.callee.type === 'Identifier' && MARKUP_CALLS.has(e.callee.name);

/**
 * Rewrite the source range [start,end) of `src`.
 * isText(str) decides whether a literal piece is translatable.
 */
export function makeRewriter(src, ast, strings, isText = s => CYR.test(s)) {
  const nodes = [];
  walk.full(ast, n => {
    if (n.type === 'Literal' && typeof n.value === 'string') nodes.push(n);
    else if (n.type === 'TemplateLiteral') nodes.push(n);
  });
  // exclude property keys and directives / tagged templates
  const skip = new Set();
  walk.full(ast, n => {
    if (n.type === 'Property' && !n.computed && n.key.type === 'Literal') skip.add(n.key);
    if (n.type === 'TaggedTemplateExpression') skip.add(n.quasi);
    if (n.type === 'ExpressionStatement' && n.directive) skip.add(n.expression);
  });
  const targets = nodes.filter(n => !skip.has(n) && (n.type === 'Literal' ? isText(n.value) : n.quasis.some(q => isText(q.value.cooked))))
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const call = (text, args) => {
    // literal "{word}" next to real placeholders would be ambiguous for fill()
    const names = new Set(args.map(([k]) => k));
    const stray = [...text.matchAll(/\{(\w+)\}/g)].filter(m => !names.has(m[1]));
    if (args.length && stray.length) throw new Error('Ambiguous braces in text: ' + text);
    const a = args.length ? `,{${args.map(([k, v]) => (k === v ? k : `${k}:${v}`)).join(',')}}` : '';
    return `tx(${JSON.stringify(strings.full(text))}${a})`;
  };

  function render(start, end) {
    let out = '', pos = start;
    for (const n of targets) {
      if (n.start < pos || n.end > end || n.start < start) continue;
      out += src.slice(pos, n.start) + replace(n);
      pos = n.end;
    }
    return out + src.slice(pos, end);
  }

  function replace(n) {
    if (n.type === 'Literal') return call(n.value, []);
    // Template: tokenise into chars and expression markers, split on markup.
    const toks = [];
    n.quasis.forEach((q, i) => {
      for (const ch of q.value.cooked) toks.push(ch);
      if (i < n.expressions.length) toks.push({ e: n.expressions[i] });
    });
    // state machine: text | tag | attr
    const runs = []; // {kind:'code'|'text', toks}
    let state = 'text', quote = '', cur = { kind: 'text', toks: [] };
    const flush = kind => { if (cur.toks.length) runs.push(cur); cur = { kind, toks: [] }; };
    for (const t of toks) {
      if (typeof t !== 'string') { cur.toks.push(t); continue; }
      if (state === 'text' && t === '<') { flush('code'); state = 'tag'; cur.toks.push(t); continue; }
      if (state === 'tag' && (t === '"' || t === "'")) {
        const sofar = cur.toks.filter(x => typeof x === 'string').join('');
        const attr = (sofar.match(/([\w-]+)\s*=\s*$/) || [])[1];
        cur.toks.push(t); flush(TEXT_ATTRS.has(attr) ? 'text' : 'code'); state = 'attr'; quote = t; continue;
      }
      if (state === 'attr' && t === quote) { flush('code'); state = 'tag'; cur.toks.push(t); continue; }
      if (state === 'tag' && t === '>') { cur.toks.push(t); flush('text'); state = 'text'; continue; }
      cur.toks.push(t);
    }
    flush('text');
    let body = '';
    const code = t => typeof t === 'string' ? t.replace(/[`\\]/g, '\\$&').replace(/\$\{/g, '\\${') : '${' + render(t.e.start, t.e.end) + '}';
    for (const r of runs) {
      const chars = r.toks.filter(t => typeof t === 'string').join('');
      if (r.kind !== 'text' || !isText(chars)) { body += r.toks.map(code).join(''); continue; }
      // keep leading/trailing whitespace and markup helper calls outside the key
      let a = 0, b = r.toks.length;
      const outer = t => (typeof t === 'string' && /\s/.test(t)) || (typeof t !== 'string' && isMarkupExpr(t.e));
      while (a < b && outer(r.toks[a])) a++;
      while (b > a && outer(r.toks[b - 1])) b--;
      const inner = r.toks.slice(a, b);
      let text = '', args = [], i = 0;
      for (const t of inner) {
        if (typeof t === 'string') { text += t; continue; }
        const name = t.e.type === 'Identifier' ? t.e.name : 'p' + i++;
        if (!args.some(([k]) => k === name)) args.push([name, render(t.e.start, t.e.end)]);
        text += `{${name}}`;
      }
      body += r.toks.slice(0, a).map(code).join('') + '${' + call(text, args) + '}' + r.toks.slice(b).map(code).join('');
    }
    // a template that became a single interpolation can be the call itself
    const m = body.match(/^\$\{(tx\(.*\))\}$/s);
    return m && !m[1].includes('${') ? m[1] : '`' + body + '`';
  }

  return { render, targets };
}

/** Evaluate a static string / template without expressions / '+' concatenation. */
export function staticValue(n, src) {
  if (!n) return undefined;
  if (n.type === 'Literal') return n.value;
  if (n.type === 'TemplateLiteral' && !n.expressions.length) return n.quasis[0].value.cooked;
  if (n.type === 'BinaryExpression' && n.operator === '+') {
    const a = staticValue(n.left, src), b = staticValue(n.right, src);
    if (typeof a === 'string' && typeof b === 'string') return a + b;
  }
  if (n.type === 'ArrayExpression') {
    const v = n.elements.map(e => staticValue(e, src));
    if (v.every(x => x !== undefined)) return v;
  }
  return undefined;
}
