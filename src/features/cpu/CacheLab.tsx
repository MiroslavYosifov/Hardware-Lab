import { useState } from 'react';
import { amat, simulate, type CacheConfig } from '../../models/cache';
import type { Language } from '../../types/course';

type Labels = Record<string, string>;
const initial = {
  kib: '32',
  line: '64',
  ways: '8',
  base: '0x12345678',
  stride: '4096',
  count: '9',
  a: '5',
  b: '3',
  penalty: '80',
};
type Field = keyof typeof initial;
const choices = {
  kib: [16, 32, 64],
  line: [32, 64, 128],
  ways: [1, 2, 4, 8, 16],
  count: [2, 4, 8, 9, 16],
};
const limits = { stride: 1048576, a: 100, b: 100, penalty: 1000 };
const hex = (value: number) => '0x' + value.toString(16).toUpperCase().padStart(8, '0');

function Trace({ config, t, fmt }: { config: CacheConfig; t: Labels; fmt: (value: number) => string }) {
  const { sets, tag, index, offset, rows, misses } = simulate(config);
  const bits = config.base.toString(2).padStart(32, '0');
  return (
    <>
      <p>
        {t.sets} = {sets} · Tag / Index / Offset = {tag} / {index} / {offset}
      </p>
      <div className="study-bits">
        <span>{bits.slice(0, tag)}</span>
        <span>{bits.slice(tag, tag + index)}</span>
        <span>{bits.slice(-offset)}</span>
      </div>
      <output>
        {t.misses} {misses} / {rows.length} ({fmt((100 * misses) / rows.length)}%)
      </output>
      <div className="study-scroll overflow-x-auto" tabIndex={0} role="region" aria-label={t.trace}>
        <table>
          <thead>
            <tr>
              {['#', t.address, 'Tag', 'Index', 'Offset', t.access, t.victim].map(title => (
                <th key={title}>{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{hex(row.address)}</td>
                <td>{row.tag}</td>
                <td>{row.set}</td>
                <td>{row.offset}</td>
                <td>{row.hit ? t.hit : t.miss}</td>
                <td>{row.victim ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function CacheLab({ labels: t, language }: { labels: Labels; language: Language }) {
  const [fields, setFields] = useState(initial);
  const fmt = new Intl.NumberFormat(language, { maximumFractionDigits: 3 }).format;
  const set = (name: Field, value: string) => setFields(old => ({ ...old, [name]: value }));
  const valid = (name: keyof typeof limits) =>
    fields[name] !== '' &&
    Number.isInteger(+fields[name]) &&
    +fields[name] >= 0 &&
    +fields[name] <= limits[name];
  const addressValid = /^(?:0x)?[0-9a-f]{1,8}$/i.test(fields.base);
  function select(name: keyof typeof choices) {
    return (
      <label>
        {t[name]}
        <select name={name} value={fields[name]} onChange={e => set(name, e.target.value)}>
          {choices[name].map(value => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
    );
  }
  function number(name: keyof typeof limits) {
    return (
      <label>
        {t[name]} · 0–{fmt(limits[name])}
        <input
          type="number"
          min={0}
          max={limits[name]}
          required
          name={name}
          value={fields[name]}
          aria-invalid={!valid(name)}
          onChange={e => set(name, e.target.value)}
        />
      </label>
    );
  }
  const { kib, line, ways, count, stride, base } = fields;
  const a = +fields.a,
    b = +fields.b,
    penalty = +fields.penalty;
  const x = amat(1, a, penalty),
    y = amat(2, b, penalty);
  return (
    <div className="cache-experiment">
      <section>
        <h3>{t.trace}</h3>
        <p>{t.policy}</p>
        <div className="study-controls">
          {select('kib')}
          {select('line')}
          {select('ways')}
          <label>
            {t.base}
            <input
              name="base"
              value={base}
              maxLength={10}
              spellCheck={false}
              aria-invalid={!addressValid}
              onChange={e => set('base', e.target.value)}
            />
          </label>
          {number('stride')}
          {select('count')}
        </div>
        <div className="study-trace">
          {addressValid && valid('stride') ? (
            <Trace
              t={t}
              fmt={fmt}
              config={{
                kib: +kib,
                line: +line,
                ways: +ways,
                count: +count,
                stride: +stride,
                base: parseInt(base, 16),
              }}
            />
          ) : (
            t.invalid
          )}
        </div>
      </section>
      <section>
        <h3>{t.compare}</h3>
        <p>{t.assume}</p>
        <div className="study-controls">
          {number('a')}
          {number('b')}
          {number('penalty')}
        </div>
        <output className="study-times">
          {valid('a') && valid('b') && valid('penalty') ? (
            <>
              A = 1 + {fmt(a / 100)} × {penalty} = {fmt(x)} ns · B = 2 + {fmt(b / 100)} × {penalty} ={' '}
              {fmt(y)} ns · {x === y ? t.tie : t.faster + ' ' + (x < y ? 'A' : 'B')}
            </>
          ) : (
            t.invalid
          )}
        </output>
        <p>{t.threshold}</p>
      </section>
    </div>
  );
}
