// One-time: build src/content/bg/ui.json from codemod outputs; move legacy
// sources + the asm lesson text into module JSON files.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parse, staticValue } from './codemod.mjs';

const root = new URL('../../', import.meta.url);
const rd = f => JSON.parse(readFileSync(new URL(f, root), 'utf8'));
const wr = (f, o) => writeFileSync(new URL(f, root), JSON.stringify(o, null, 2) + '\n');
const out = f => rd(`scripts/port/out/${f}.strings.json`);

const uiFile = 'src/content/bg/ui.json';
const ui = existsSync(new URL(uiFile, root)) ? rd(uiFile) : {};
ui.sim = { ...out('sim-prelude'), ...out('sim-engine') };
ui.draw = out('sim-draw');
ui.machine = out('sim-machine');
wr(uiFile, ui);

// legacy sources (per part) → module JSON "sources"
const html = readFileSync(new URL('legacy/hardware-systems-bg.html', root), 'utf8');
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
let groups;
(function find(n) {
  if (!n || typeof n !== 'object' || groups) return;
  if (n.type === 'VariableDeclarator' && n.id.name === 'sourceGroups') { groups = staticValue(n.init); return; }
  for (const v of Object.values(n)) Array.isArray(v) ? v.forEach(find) : find(v);
})(parse(script));
const MODULES = ['electronics', 'architecture', 'systems', 'runtime', 'performance', 'computer'];
MODULES.forEach((m, g) => {
  const f = `src/content/bg/${m}.json`, j = rd(f);
  const { lessons, ...rest } = j;
  wr(f, { ...rest, sources: groups[g].map(([label, url]) => ({ label, url })), lessons });
});

// the asm lesson was defined with lessons.push({...}) — copy its literal text
const c = rd('src/content/bg/computer.json');
c.lessons['program-the-cpu'] = {
  id: 'asm',
  name: 'Програмирай CPU',
  title: '12. Изпълни своята програма',
  theory: 'Компютърът има четири 8-битови регистъра, 256 B RAM и отделна програмна памет за 256 инструкции по 16 бита. Всяка команда минава през три такта. Извличаме думата, декодираме я и изпълняваме. Промени кода, сглоби го и премини по тактове или по цели инструкции.',
  terms: 'IR|Регистър на текущата инструкция.|След извличане на ADD R3,R1,R2 в IR стои 0x2D80.;Z и C|Флагове за нулев резултат и пренос от ALU.|255 + 1 дава 0, Z = 1 и C = 1. При SUB C = 1 означава без заем.;HALT|Спира изпълнението след текущия такт.|Постави HALT след последния STORE.'
    .split(';').map(x => { const [name, def, example] = x.split('|'); return { name, def, example }; }),
  target: 'При изправна схема напиши програма, която събира 17 и 25 чрез ADD R3,R1,R2, записва сумата от R3 в RAM[255] и спира с HALT. Разрешен е и обратният ред на двете числа.',
  hint: 'Зареди двете константи в R1 и R2. Запази резултата с STORE R3,0xFF преди HALT. Щракни „Сглоби“, за да приложиш редакциите.',
  strings: {},
};
wr('src/content/bg/computer.json', c);
console.log('ui.json sim', Object.keys(ui.sim).length, 'draw', Object.keys(ui.draw).length, 'machine', Object.keys(ui.machine).length);
