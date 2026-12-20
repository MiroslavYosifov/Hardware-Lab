export function geometry(kib, line, ways) {
  const sets = (kib * 1024) / (line * ways);
  const offset = Math.log2(line),
    index = Math.log2(sets);
  return { sets, offset, index, tag: 32 - offset - index };
}

// Byte reads, initially empty sets. Each list runs from least to most recently used.
export function simulate({ kib, line, ways, base, stride, count }) {
  const layout = geometry(kib, line, ways);
  const cache = new Map(),
    rows = [];
  for (let i = 0; i < count * 2; i++) {
    const address = (base + (i % count) * stride) >>> 0;
    const block = Math.floor(address / line);
    const set = block % layout.sets,
      tag = Math.floor(block / layout.sets);
    const tags = cache.get(set) ?? [];
    const pos = tags.indexOf(tag);
    if (pos >= 0) tags.splice(pos, 1);
    const victim = tags.length === ways ? tags.shift() : undefined;
    tags.push(tag);
    cache.set(set, tags);
    rows.push({ address, set, tag, offset: address % line, hit: pos >= 0, victim });
  }
  return { ...layout, rows, misses: rows.filter(r => !r.hit).length };
}

export const amat = (hit, rate, penalty) => (100 * hit + rate * penalty) / 100;

export function cacheExperiment(host, t, lang) {
  const fmt = new Intl.NumberFormat(lang, { maximumFractionDigits: 3 }).format;
  const select = (name, options, start) =>
    `<label>${t[name]}<select name="${name}">${options
      .map(n => `<option ${n === start ? 'selected' : ''}>${n}</option>`)
      .join('')}</select></label>`;
  const number = (name, start, max) =>
    `<label>${t[name]} · 0–${fmt(max)}<input name="${name}" type="number" min="0" max="${max}" value="${start}" required></label>`;
  const hex = n => '0x' + n.toString(16).toUpperCase().padStart(8, '0');
  host.innerHTML = `<section><h3>${t.trace}</h3><p>${t.policy}</p>
    <div class="study-controls">${select('kib', [16, 32, 64], 32)}${select('line', [32, 64, 128], 64)}
    ${select('ways', [1, 2, 4, 8, 16], 8)}
    <label>${t.base}<input name="base" value="0x12345678" maxlength="10" spellcheck="false"></label>
    ${number('stride', 4096, 1048576)}${select('count', [2, 4, 8, 9, 16], 9)}</div>
    <div class="study-trace"></div></section>
    <section><h3>${t.compare}</h3><p>${t.assume}</p>
    <div class="study-controls">${number('a', 5, 100)}${number('b', 3, 100)}${number('penalty', 80, 1000)}</div>
    <output class="study-times"></output><p>${t.threshold}</p></section>`;
  for (const section of host.querySelectorAll('section')) {
    const output = section.querySelector('.study-trace,output');
    const inputs = [...section.querySelectorAll('input,select')];
    function update() {
      const values = {};
      for (const el of inputs) {
        const valid = el.name === 'base' ? /^(?:0x)?[0-9a-f]{1,8}$/i.test(el.value) : el.validity.valid;
        el.setAttribute('aria-invalid', String(!valid));
        if (!valid) {
          output.textContent = t.invalid;
          return;
        }
        values[el.name] = el.name === 'base' ? parseInt(el.value, 16) : Number(el.value);
      }
      if ('penalty' in values) {
        const { a, b, penalty } = values;
        const x = amat(1, a, penalty),
          y = amat(2, b, penalty);
        output.textContent = `A = 1 + ${fmt(a / 100)} × ${penalty} = ${fmt(x)} ns · B = 2 + ${fmt(b / 100)} × ${penalty} = ${fmt(y)} ns · ${x === y ? t.tie : t.faster + ' ' + (x < y ? 'A' : 'B')}`;
        return;
      }
      const { sets, tag, index, offset, rows, misses } = simulate(values);
      const bits = values.base.toString(2).padStart(32, '0');
      output.innerHTML = `<p>${t.sets} = ${sets} · Tag / Index / Offset = ${tag} / ${index} / ${offset}</p>
        <div class="study-bits"><span>${bits.slice(0, tag)}</span><span>${bits.slice(tag, tag + index)}</span><span>${bits.slice(-offset)}</span></div>
        <output>${t.misses} ${misses} / ${rows.length} (${fmt((100 * misses) / rows.length)}%)</output>
        <div class="study-scroll" tabindex="0" role="region" aria-label="${t.trace}"><table><thead><tr>
        ${['#', t.address, 'Tag', 'Index', 'Offset', t.access, t.victim].map(h => '<th>' + h + '</th>').join('')}</tr></thead><tbody>
        ${rows
          .map(
            (r, i) => `<tr><td>${i + 1}</td><td>${hex(r.address)}</td><td>${r.tag}</td><td>${r.set}</td>
        <td>${r.offset}</td><td>${r.hit ? t.hit : t.miss}</td><td>${r.victim ?? '—'}</td></tr>`,
          )
          .join('')}
        </tbody></table></div>`;
    }
    section.addEventListener('input', update);
    update();
  }
}
