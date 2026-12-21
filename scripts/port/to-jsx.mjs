// One-time migration (phase 4): lesson models stop building HTML strings.
// Kept for reference; it needs `npm i -D react-property` to run again.
//
//   node scripts/port/to-jsx.mjs <file.js> …      rewrites in place (renames to .jsx when JSX appears)
//   node scripts/port/to-jsx.mjs --dry <file.js>  prints the result
//
// · HTML template literals become JSX (attribute names as html-react-parser mapped them,
//   so the rendered DOM stays the same);
// · `+`, `+=` and `.join()` over diagram parts become cat(…) / joined(…).
// Which expressions are markup is inferred per binding (scoped), iterated to a fixpoint.
import * as acorn from 'acorn';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { possibleStandardNames, getPropertyInfo, BOOLEAN } = require('react-property');

// Kit helpers that return markup.
export const KIT_MARKUP = new Set(
  (
    'segment range stats ib reset tools strip box panel more stack row label cue status sbar controls stage code p sel ' +
    'nodes duo track route table stepHead ico svg band legend rect dot line txt pins screw pad defs txtrow list seqBits ' +
    'rail obs seg inverter voltage mux matrix bitsGrid flow chart scope defaultDiagram states traces cat joined'
  ).split(' '),
);
const VOID = new Set(['br', 'input', 'img', 'hr', 'meta', 'link', 'source', 'wbr', 'col', 'area']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = s =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
    e[0] !== '#' ? (ENT[e] ?? m) : String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)),
  );
const HAS_TAG = /<\/?[a-zA-Z][^<>]*>/;

// ── generic AST helpers ─────────────────────────────────────────────────────
const isNode = v => v && typeof v === 'object' && typeof v.type === 'string';
function children(node) {
  const out = [];
  for (const k of Object.keys(node)) {
    if (k === 'loc' || k === 'range' || k === 'regex') continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach(x => isNode(x) && out.push(x));
    else if (isNode(v)) out.push(v);
  }
  // shorthand properties and import/export specifiers share one range between two nodes
  const seen = new Set();
  return out
    .sort((a, b) => a.start - b.start)
    .filter(x => !seen.has(x.start + ':' + x.end) && seen.add(x.start + ':' + x.end));
}
const FN = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const patternIds = (p, out = []) => {
  if (!p) return out;
  if (p.type === 'Identifier') out.push(p);
  else if (p.type === 'ObjectPattern') p.properties.forEach(x => patternIds(x.type === 'RestElement' ? x.argument : x.value, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach(x => patternIds(x, out));
  else if (p.type === 'AssignmentPattern') patternIds(p.left, out);
  else if (p.type === 'RestElement') patternIds(p.argument, out);
  return out;
};

// ── scopes ──────────────────────────────────────────────────────────────────
class Scope {
  constructor(parent, fn) {
    this.parent = parent;
    this.fn = fn ? this : parent.fn;
    this.vars = new Map();
  }
  lookup(name) {
    for (let s = this; s; s = s.parent) if (s.vars.has(name)) return s.vars.get(name);
    return null;
  }
}
function analyse(ast) {
  const bindingOf = new Map(); // Identifier node → binding
  const scopeOf = new Map(); // node → scope created by it
  const bindings = [];
  const declare = (scope, id, info) => {
    const b = { name: id.name, id, ...info };
    scope.vars.set(id.name, b);
    bindings.push(b);
    bindingOf.set(id, b);
    return b;
  };
  // pass 1: declarations
  (function visit(node, scope) {
    let inner = scope;
    if (node.type === 'Program') inner = new Scope(null, true);
    else if (FN.has(node.type)) {
      if (node.type === 'FunctionDeclaration' && node.id) declare(scope, node.id, { fn: node });
      inner = new Scope(scope, true);
      if (node.type === 'FunctionExpression' && node.id) declare(inner, node.id, { fn: node });
      node.params.forEach(p => patternIds(p).forEach(id => declare(inner, id, { param: true })));
    } else if (['BlockStatement', 'ForStatement', 'ForInStatement', 'ForOfStatement', 'CatchClause'].includes(node.type))
      inner = new Scope(scope, false);
    if (inner !== scope || node.type === 'Program') scopeOf.set(node, inner);
    if (node.type === 'CatchClause' && node.param) patternIds(node.param).forEach(id => declare(inner, id, { param: true }));
    if (node.type === 'VariableDeclaration') {
      const target = node.kind === 'var' ? scope.fn : scope;
      for (const d of node.declarations) {
        const ids = patternIds(d.id);
        const destructured = d.id.type !== 'Identifier';
        for (const id of ids)
          declare(target, id, {
            init: destructured ? null : d.init,
            fn: !destructured && d.init && FN.has(d.init.type) ? d.init : null,
            destructured,
            from: destructured ? d.init : null,
          });
      }
    }
    if (node.type === 'ImportDeclaration')
      node.specifiers.forEach(s => declare(scope, s.local, { imported: true, destructured: true }));
    for (const c of children(node)) visit(c, inner);
  })(ast, null);
  // pass 2: references
  const refs = [];
  (function visit(node, scope, parent) {
    const inner = scopeOf.get(node) ?? scope;
    if (node.type === 'Identifier' && !bindingOf.has(node)) {
      const skip =
        (parent?.type === 'MemberExpression' && parent.property === node && !parent.computed) ||
        (parent?.type === 'Property' && parent.key === node && !parent.computed && !parent.shorthand) ||
        (parent?.type === 'MethodDefinition' && parent.key === node);
      if (!skip) {
        const b = inner.lookup(node.name);
        if (b) {
          bindingOf.set(node, b);
          refs.push([node, parent]);
        }
      }
    }
    for (const c of children(node)) visit(c, inner, node);
  })(ast, null, null);
  return { bindingOf, bindings };
}

// ── markup inference ────────────────────────────────────────────────────────
export function transform(src, { markupKeys = new Set() } = {}) {
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
  const { bindingOf, bindings } = analyse(ast);
  const parents = new Map();
  (function visit(n, p) {
    parents.set(n, p);
    children(n).forEach(c => visit(c, n));
  })(ast, null);

  const markupFn = new Set(); // bindings of functions returning markup
  const markupVar = new Set(); // bindings holding markup
  const markupList = new Set(); // bindings holding arrays/objects of markup
  for (const b of bindings)
    if (b.destructured && KIT_MARKUP.has(b.name)) (b.name === 'defs' ? markupVar : markupFn).add(b);

  const tagged = t => HAS_TAG.test(t.quasis.map(q => q.value.cooked).join('\u0001'));
  const returns = fn => {
    if (fn.body.type !== 'BlockStatement') return [fn.body];
    const out = [];
    (function visit(n) {
      if (n !== fn && FN.has(n.type)) return;
      if (n.type === 'ReturnStatement' && n.argument) out.push(n.argument);
      children(n).forEach(visit);
    })(fn.body);
    return out;
  };
  const fnReturnsMarkup = fn => fn && FN.has(fn.type) && returns(fn).some(isMarkup);
  function isMarkupFnExpr(e) {
    if (!e) return false;
    if (FN.has(e.type)) return fnReturnsMarkup(e);
    if (e.type === 'Identifier') return markupFn.has(bindingOf.get(e));
    return false;
  }
  function isMarkupList(e) {
    if (!e) return false;
    if (e.type === 'ArrayExpression') return e.elements.some(x => x && (isMarkup(x) || isMarkupList(x)));
    if (e.type === 'ObjectExpression') return e.properties.some(p => p.value && isMarkup(p.value));
    if (e.type === 'Identifier') return markupList.has(bindingOf.get(e));
    if (e.type === 'CallExpression' && e.callee.type === 'MemberExpression') {
      const m = e.callee.property.name;
      if (['map', 'flatMap'].includes(m)) return isMarkupFnExpr(e.arguments[0]) || isMarkupList(e.callee.object) && false;
      if (['filter', 'slice', 'concat', 'reverse'].includes(m)) return isMarkupList(e.callee.object);
    }
    if (e.type === 'CallExpression' && e.callee.type === 'Identifier' && e.callee.name === 'Array') return false;
    return false;
  }
  function isMarkup(e) {
    if (!e) return false;
    switch (e.type) {
      case 'TemplateLiteral':
        return tagged(e) || e.expressions.some(isMarkup);
      case 'Literal':
        return false;
      case 'Identifier':
        return markupVar.has(bindingOf.get(e));
      case 'BinaryExpression':
        return e.operator === '+' && (isMarkup(e.left) || isMarkup(e.right));
      case 'ConditionalExpression':
        return isMarkup(e.consequent) || isMarkup(e.alternate);
      case 'LogicalExpression':
        return isMarkup(e.left) || isMarkup(e.right);
      case 'SequenceExpression':
        return isMarkup(e.expressions.at(-1));
      case 'AssignmentExpression':
        return isMarkup(e.right);
      case 'MemberExpression':
        return e.computed && isMarkupList(e.object);
      case 'CallExpression': {
        const c = e.callee;
        if (c.type === 'Identifier') {
          if (c.name === 'arr' && !bindingOf.get(c)?.fn) return isMarkupFnExpr(e.arguments[1]);
          const b = bindingOf.get(c);
          return markupFn.has(b);
        }
        if (c.type === 'MemberExpression') {
          const name = c.property.name;
          if (name === 'join') return isMarkupList(c.object);
          if (['E', 'kit'].includes(c.object.name) && KIT_MARKUP.has(name)) return true;
          if (name === 'at' || name === 'pop' || name === 'shift') return isMarkupList(c.object);
        }
        if (FN.has(c.type)) return fnReturnsMarkup(c);
        return false;
      }
      default:
        return false;
    }
  }
  // fixpoint over bindings
  for (let changed = true, round = 0; changed && round < 30; round++) {
    changed = false;
    const add = (set, b) => b && !set.has(b) && (set.add(b), (changed = true));
    for (const b of bindings) {
      if (b.fn && fnReturnsMarkup(b.fn)) add(markupFn, b);
      if (b.init && !b.fn) {
        if (isMarkup(b.init)) add(markupVar, b);
        if (isMarkupList(b.init)) add(markupList, b);
      }
    }
    (function visit(n) {
      if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier' && isMarkup(n.right))
        add(markupVar, bindingOf.get(n.left));
      if (
        n.type === 'CallExpression' &&
        n.callee.type === 'MemberExpression' &&
        ['push', 'unshift'].includes(n.callee.property.name) &&
        n.callee.object.type === 'Identifier' &&
        n.arguments.some(isMarkup)
      )
        add(markupList, bindingOf.get(n.callee.object));
      if (
        n.type === 'AssignmentExpression' &&
        n.left.type === 'MemberExpression' &&
        n.left.object.type === 'Identifier' &&
        isMarkup(n.right)
      )
        add(markupList, bindingOf.get(n.left.object));
      // obj = { key: markup } and later obj.key
      children(n).forEach(visit);
    })(ast);
  }

  // ── printing ──────────────────────────────────────────────────────────────
  const used = new Set();
  let jsx = false;
  const memo = new Map();
  function emit(n) {
    if (memo.has(n)) return memo.get(n);
    const out = print(n);
    memo.set(n, out);
    return out;
  }
  function generic(n) {
    let out = '',
      at = n.start;
    for (const c of children(n)) {
      out += src.slice(at, c.start) + emit(c);
      at = c.end;
    }
    return out + src.slice(at, n.end);
  }
  const flatten = n =>
    n.type === 'BinaryExpression' && n.operator === '+' && isMarkup(n) ? [...flatten(n.left), ...flatten(n.right)] : [n];
  function print(n) {
    if (n.type === 'BinaryExpression' && n.operator === '+' && isMarkup(n)) {
      const ops = flatten(n);
      const strLit = o => o.type === 'Literal' && typeof o.value === 'string';
      // '<div class="x">' + svg(…) + '</div>': the chain is one element
      if (ops.some(o => strLit(o) && HAS_TAG.test(o.value) && !balanced(o.value))) {
        const quasis = [''],
          exprs = [];
        for (const o of ops)
          if (strLit(o)) quasis[quasis.length - 1] += o.value;
          else {
            exprs.push(o);
            quasis.push('');
          }
        return htmlToJsx(quasis, exprs);
      }
      used.add('cat');
      return `cat(${ops.map(emitValue).join(', ')})`;
    }
    if (n.type === 'AssignmentExpression' && n.operator === '+=' && (isMarkup(n.right) || isMarkup(n.left))) {
      used.add('cat');
      const t = emit(n.left);
      return `${t} = cat(${t}, ${emitValue(n.right)})`;
    }
    if (n.type === 'TemplateLiteral' && tagged(n)) return toJsx(n);
    if (n.type === 'TemplateLiteral' && n.expressions.some(isMarkup)) {
      used.add('cat');
      const parts = [];
      n.quasis.forEach((q, i) => {
        if (q.value.cooked) parts.push(JSON.stringify(q.value.cooked));
        if (i < n.expressions.length) parts.push(emitValue(n.expressions[i]));
      });
      return `cat(${parts.join(', ')})`;
    }
    if (
      n.type === 'CallExpression' &&
      n.callee.type === 'MemberExpression' &&
      n.callee.property.name === 'join' &&
      isMarkupList(n.callee.object)
    ) {
      used.add('joined');
      const sep = n.arguments.length ? emit(n.arguments[0]) : "','";
      return `joined(${emit(n.callee.object)}, ${sep})`;
    }
    return generic(n);
  }
  // A string literal with tags in a markup position becomes JSX as well.
  function emitValue(n) {
    if (n.type === 'Literal' && typeof n.value === 'string' && HAS_TAG.test(n.value) && balanced(n.value))
      return htmlToJsx([n.value], []);
    if (n.type === 'ConditionalExpression')
      return `${emit(n.test)} ? ${emitValue(n.consequent)} : ${emitValue(n.alternate)}`;
    return emit(n);
  }
  const balanced = s => {
    try {
      parseHtml([s]);
      return true;
    } catch {
      return false;
    }
  };

  // ── HTML → JSX ────────────────────────────────────────────────────────────
  function toJsx(t) {
    return htmlToJsx(
      t.quasis.map(q => q.value.cooked),
      t.expressions,
    );
  }
  function htmlToJsx(quasis, exprs) {
    jsx = true;
    const tree = parseHtml(quasis);
    const body = tree.map(x => node(x, exprs)).join('');
    const single = tree.length === 1 && tree[0].type === 'el';
    return single ? body : `<>${body}</>`;
  }
  const SLOT = /\u0001(\d+)\u0002/g;
  function parseHtml(quasis) {
    const html = quasis.map((q, i) => q + (i < quasis.length - 1 ? `\u0001${i}\u0002` : '')).join('');
    const root = { type: 'root', children: [] };
    const stack = [root];
    let i = 0;
    const text = s => s && stack.at(-1).children.push({ type: 'text', value: s });
    while (i < html.length) {
      const lt = html.indexOf('<', i);
      const next = (() => {
        for (let j = lt; j >= 0 && j < html.length; j = html.indexOf('<', j + 1))
          if (/[a-zA-Z/]/.test(html[j + 1] ?? '')) return j;
        return -1;
      })();
      if (next < 0) {
        text(html.slice(i));
        break;
      }
      text(html.slice(i, next));
      if (html[next + 1] === '/') {
        const end = html.indexOf('>', next);
        const name = html.slice(next + 2, end).trim();
        const open = stack.pop();
        if (!open || open.name !== name) throw new Error(`Unbalanced </${name}> (open: ${open?.name}) in ${html.slice(0, 120)}`);
        i = end + 1;
        continue;
      }
      const m = /^<([a-zA-Z][a-zA-Z0-9]*)/.exec(html.slice(next));
      const el = { type: 'el', name: m[1], attrs: [], children: [] };
      let j = next + m[0].length;
      for (;;) {
        while (/\s/.test(html[j])) j++;
        if (html[j] === '>') {
          j++;
          break;
        }
        if (html.startsWith('/>', j)) {
          el.selfClosed = true;
          j += 2;
          break;
        }
        if (html[j] === '\u0001') {
          const e = html.indexOf('\u0002', j);
          el.attrs.push({ slot: +html.slice(j + 1, e) });
          j = e + 1;
          continue;
        }
        const a = /^([^\s=/>]+)/.exec(html.slice(j));
        if (!a) throw new Error('Bad attribute at ' + html.slice(j, j + 40));
        j += a[0].length;
        let value = null;
        if (html[j] === '=') {
          j++;
          const q = html[j];
          if (q === '"' || q === "'") {
            const e = html.indexOf(q, j + 1);
            value = html.slice(j + 1, e);
            j = e + 1;
          } else {
            const u = /^[^\s>]+/.exec(html.slice(j));
            value = u[0];
            j += u[0].length;
          }
        }
        el.attrs.push({ name: a[1], value });
      }
      stack.at(-1).children.push(el);
      if (!el.selfClosed && !VOID.has(el.name.toLowerCase())) stack.push(el);
      i = j;
    }
    if (stack.length !== 1) throw new Error(`Unclosed <${stack.at(-1).name}> in ${html.slice(0, 120)}`);
    return root.children;
  }
  const jsString = s => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
  // value with slots → JS expression text
  function valueExpr(raw, exprs, { decodeText = true } = {}) {
    const parts = raw.split(SLOT); // text, idx, text, idx …
    if (parts.length === 3 && parts[0] === '' && parts[2] === '') return emit(exprs[+parts[1]]);
    if (parts.length === 1) return jsString(decodeText ? decode(raw) : raw);
    let t = '`';
    parts.forEach((p, k) => {
      t += k % 2 ? '${' + emit(exprs[+p]) + '}' : (decodeText ? decode(p) : p).replace(/[`\\]|\$\{/g, c => '\\' + c);
    });
    return t + '`';
  }
  const propName = (name, tag) => {
    if (/^(data|aria)-/.test(name)) return name;
    return possibleStandardNames[name.toLowerCase()] ?? name;
  };
  function styleProp(raw, exprs) {
    const decls = raw
      .split(';')
      .map(s => s.trim())
      .filter(Boolean)
      .map(d => {
        const k = d.indexOf(':');
        const prop = d.slice(0, k).trim(),
          value = d.slice(k + 1).trim();
        const key = prop.startsWith('--')
          ? jsString(prop)
          : prop.replace(/^-ms-/, 'ms-').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        const v = valueExpr(value, exprs);
        return `${key}: ${/^[`']/.test(v) ? v : '`${' + v + '}`'}`;
      });
    return `style={{ ${decls.join(', ')} }}`;
  }
  function slotAttr(e) {
    const one = lit => {
      if (lit.type !== 'Literal' || typeof lit.value !== 'string') throw new Error('Attribute slot needs string literals: ' + src.slice(e.start, e.end));
      if (!lit.value.trim()) return null;
      const m = /^([^\s=]+)(?:="([^"]*)")?$/.exec(lit.value.trim());
      if (!m) throw new Error('Attribute slot: ' + lit.value);
      return { name: m[1], value: m[2] ?? null };
    };
    if (e.type !== 'ConditionalExpression') throw new Error('Attribute slot must be a conditional: ' + src.slice(e.start, e.end));
    const a = one(e.consequent),
      b = one(e.alternate);
    const name = (a ?? b).name;
    if (a && b && a.name !== b.name) throw new Error('Attribute slot with two names');
    const prop = propName(name);
    const bool = getPropertyInfo(prop)?.type === BOOLEAN || (a ?? b).value === null;
    const v = x => (!x ? 'undefined' : bool ? 'true' : jsString(x.value));
    return `${prop}={${emit(e.test)} ? ${v(a)} : ${v(b)}}`;
  }
  function node(x, exprs) {
    if (x.type === 'text') {
      return x.value
        .split(SLOT)
        .map((p, k) => {
          if (k % 2) return '{' + childExpr(exprs[+p]) + '}';
          if (!p) return '';
          const t = decode(p);
          return /^[^\s{}<>]([^{}<>\n]*[^\s{}<>])?$/.test(t) ? t : `{${jsString(t)}}`;
        })
        .join('');
    }
    const props = x.attrs.map(a => {
      if (a.slot !== undefined) return slotAttr(exprs[a.slot]);
      const prop = propName(a.name);
      if (prop === 'style') return styleProp(a.value ?? '', exprs);
      const info = getPropertyInfo(prop);
      if (info?.type === BOOLEAN) return prop;
      if (a.value === null) return `${prop}=""`;
      const v = valueExpr(a.value, exprs);
      return /^'/.test(v) && !/[\\"]/.test(v) ? `${prop}="${v.slice(1, -1)}"` : `${prop}={${v}}`;
    });
    const open = `<${x.name}${props.length ? ' ' + props.join(' ') : ''}`;
    if (!x.children.length) return VOID.has(x.name) || x.selfClosed ? `${open} />` : `${open}></${x.name}>`;
    return `${open}>${x.children.map(c => node(c, exprs)).join('')}</${x.name}>`;
  }
  function childExpr(e) {
    const v = emitValue(e);
    if (
      e.type === 'CallExpression' &&
      e.callee.name === 'tx' &&
      e.arguments[0]?.type === 'Literal' &&
      markupKeys.has(e.arguments[0].value)
    ) {
      used.add('child');
      return `child(${v})`;
    }
    return v;
  }

  let out = emit(ast);
  return { code: out, used, jsx };
}

// ── CLI ─────────────────────────────────────────────────────────────────────
if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const args = process.argv.slice(2);
  const dry = args[0] === '--dry';
  const files = dry ? args.slice(1) : args;
  const ROOT = resolve(import.meta.dirname, '../..');
  // keys whose translations carry inline tags or entities: tx('<slug>.<path>')
  const markupKeys = new Set();
  const { readdirSync } = await import('node:fs');
  for (const l of ['bg', 'en'])
    for (const f of readdirSync(resolve(ROOT, 'src/content', l))) {
      const j = JSON.parse(readFileSync(resolve(ROOT, 'src/content', l, f), 'utf8'));
      for (const [slug, v] of Object.entries(j.lessons ?? {})) {
        const walk = (o, p) => {
          for (const [k, x] of Object.entries(o ?? {})) {
            const q = p ? p + '.' + k : k;
            if (x && typeof x === 'object') walk(x, q);
            else if (typeof x === 'string' && /<[a-z]|&[#a-z0-9]+;/i.test(x))
              markupKeys.add(slug + '.' + q.replace(/^strings\./, ''));
          }
        };
        walk(v, '');
      }
      const walk = (o, p) => {
        for (const [k, x] of Object.entries(o ?? {})) {
          const q = p ? p + '.' + k : k;
          if (x && typeof x === 'object') walk(x, q);
          else if (typeof x === 'string' && /<[a-z]|&[#a-z0-9]+;/i.test(x)) markupKeys.add('_.' + q);
        }
      };
      walk(j.strings, '');
    }
  const markupModule = resolve(ROOT, 'src/engines/shared/markup');
  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    let { code, used, jsx } = transform(src, { markupKeys });
    code = code.replace(/(['"])((?:\.\.\/)+engines\/(?:sim|lab|shared)\/[a-z]+)\.js\1/g, '$1$2$1');
    if (used.size) {
      let rel = relative(dirname(resolve(file)), markupModule).replace(/\\/g, '/');
      if (!rel.startsWith('.')) rel = './' + rel;
      const line = `import { ${[...used].sort().join(', ')} } from '${rel}';\n`;
      const lastImport = [...code.matchAll(/^import .*;$/gm)].at(-1);
      code = lastImport
        ? code.slice(0, lastImport.index + lastImport[0].length + 1) + line + code.slice(lastImport.index + lastImport[0].length + 1)
        : code.replace(/^((?:\/\/.*\n)*)/, `$1${line}`);
    }
    if (dry) {
      console.log(code);
      continue;
    }
    writeFileSync(file, code);
    if (jsx && file.endsWith('.js')) {
      renameSync(file, file.replace(/\.js$/, '.jsx'));
      console.log('jsx  ', file);
    } else console.log(used.size ? 'cat  ' : 'same ', file);
  }
}
