import { readFileSync } from 'node:fs';
import * as walk from 'acorn-walk';
import { parse } from './codemod.mjs';
const ENGINE = ['timer','id','states','answers','done','narrow','draw','jump','count','go','stop','play','lessons','storageOK','s','course','save','menu','choose','buildCheck','restore','updateNav','setValue','focusPath','review','fresh','$'];
for (const f of process.argv.slice(2)) {
  const html = readFileSync(`legacy/${f}.html`, 'utf8');
  const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  const ast = parse(script), body = ast.body.find(s => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression').expression.callee.body.body;
  const src = n => script.slice(n.start, n.end);
  const iStart = body.findIndex(s => /^(const course=|const cold=)/.test(src(s)));
  const iCount = body.findIndex(s => /^const count=/.test(src(s)));
  const found = {};
  for (const s of body.slice(iStart, iCount)) {
    walk.ancestor(s, { Identifier(n, st, anc) {
      const p = anc[anc.length - 2];
      if (p && p.type === 'MemberExpression' && p.property === n && !p.computed) return;
      if (p && p.type === 'Property' && p.key === n && !p.computed && !p.shorthand) return;
      if (ENGINE.includes(n.name)) found[n.name] = (found[n.name] || 0) + 1;
    }});
  }
  console.log(f, iStart, iCount, JSON.stringify(found));
}
