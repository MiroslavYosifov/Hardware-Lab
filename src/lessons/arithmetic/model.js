export const bits = (n, width = 8) => n.toString(2).padStart(width, '0');
export const signed = n => (n >= 128 ? n - 256 : n);
export const operations = ['ADD', 'SUB', 'AND', 'OR', 'XOR'];

export function fullAdder(a, b, cin) {
  const p = a ^ b;
  const g = a & b;
  const h = p & cin;
  return { a, b, cin, p, g, h, sum: p ^ cin, carry: g | h };
}

export function ripple(a, b, width, subtract = false) {
  let carry = Number(subtract),
    result = 0;
  const stages = [];
  for (let i = 0; i < width; i++) {
    const stage = fullAdder((a >> i) & 1, ((b >> i) & 1) ^ Number(subtract), carry);
    stages.push(stage);
    result |= stage.sum << i;
    carry = stage.carry;
  }
  return { stages, result, carry, overflow: stages.at(-1).cin ^ carry };
}

// Each probe describes one connection, including both ends and the live values.
export function trace(slug, { a, b, cin, voltage, op }, labels) {
  const probes = [];
  const wire = (input, gate, output, detail) => probes.push({ input, gate, output, detail });
  const result = (value, stage) => ({ value, probes, stage });
  if (slug === 'signal' || slug === 'threshold') {
    const v = voltage / 10;
    const level = v <= 0.8 ? 0 : v >= 2 ? 1 : '?';
    wire('V− = 0 V', 'GND', '0 V', labels.ground);
    wire('V+ = ' + v + ' V', 'V+ − V−', v + ' V', labels.voltage);
    if (slug === 'signal') return result(v + ' V');
    wire(v + ' V', 'IN', 'D = ' + level, level === '?' ? labels.unknown : labels.level);
    return result(level);
  }
  if (slug === 'switch') {
    wire('G = ' + a, 'NMOS', a ? 'ON' : 'OFF', a ? labels.on : labels.off);
    wire(a ? '0 V' : '3.3 V', a ? 'NMOS' : 'R', 'Y = ' + (1 - a), labels.invert);
    return result(1 - a);
  }
  const pair = 'A=' + a + ' B=' + b;
  const { p, g, h, sum, carry } = fullAdder(a, b, cin);
  if (slug === 'and' || slug === 'or') {
    const and = slug === 'and',
      y = and ? g : a | b;
    wire(pair, and ? 'NAND' : 'NOR', 'X = ' + (1 - y), and ? labels.nand : labels.nor);
    wire('X = ' + (1 - y), 'NOT', 'Y = ' + y, labels.not);
    return result(y);
  }
  if (slug === 'xor') {
    wire(pair, 'OR', 'U = ' + (a | b), labels.or);
    wire(pair, 'NAND', 'N = ' + (1 - g), labels.nand);
    wire('U=' + (a | b) + ' N=' + (1 - g), 'AND', 'Y = ' + p, labels.and);
    return result(p);
  }
  if (['sum', 'carry', 'half-adder', 'full-adder'].includes(slug)) {
    const full = slug === 'full-adder';
    wire(pair, 'XOR', (full ? 'P' : 'S') + ' = ' + p, labels.parity);
    wire(pair, 'AND', (full ? 'G' : 'C') + ' = ' + g, labels.generate);
    if (!full) return result('CS = ' + g + p + '₂ = ' + (a + b), { a, b, p, g });
    const pc = 'P=' + p + ' Ci=' + cin;
    wire(pc, 'XOR', 'S = ' + sum, labels.parity);
    wire(pc, 'AND', 'H = ' + h, labels.propagate);
    wire('G=' + g + ' H=' + h, 'OR', 'C = ' + carry, labels.merge);
    return result('CS = ' + carry + sum + '₂ = ' + (a + b + cin), fullAdder(a, b, cin));
  }

  const width = slug === 'two-bits' ? 2 : 8;
  const sub = slug === 'subtract' || (slug === 'alu' && op === 1);
  const { stages, result: y, carry: c, overflow } = ripple(a, b, width, sub);
  if (sub) wire(bits(b), 'NOT', bits(255 - b), labels.complement);
  stages.forEach(({ a, b, cin, sum, carry, p, g, h }, i) => {
    wire(
      'A' + i + '=' + a + ' B' + (sub ? '′' : '') + i + '=' + b,
      'FA' + i + ' · C' + i + '=' + cin,
      'S' + i + '=' + sum + ' C' + (i + 1) + '=' + carry,
      a +
        ' + ' +
        b +
        ' + ' +
        cin +
        ' = ' +
        carry +
        sum +
        '₂ · P=' +
        p +
        ' · G=' +
        g +
        ' · H=' +
        h +
        ' — ' +
        labels.stage,
    );
    probes.at(-1).stage = stages[i];
  });
  if (slug === 'overflow' || slug === 'alu') {
    wire('C7=' + stages[7].cin + ' C8=' + c, 'XOR', 'V = ' + overflow, labels.overflow);
  }
  if (slug === 'alu') {
    const paths = [y, y, a & b, a | b, a ^ b];
    for (let i = 2; i < 5; i++) wire('A, B', operations[i], bits(paths[i]), labels.parallel);
    wire(operations[op], 'MUX', bits(paths[op]), labels.select);
    if (op >= 2) return result(bits(paths[op]) + ' · Z=' + Number(!paths[op]));
  }
  const flags = ' · C' + width + '=' + c;
  if (slug === 'overflow' || slug === 'alu') {
    return result(bits(y) + ' (' + signed(y) + ')' + flags + ' · V=' + overflow + ' · Z=' + Number(!y));
  }
  return result(bits(y, width) + ' (' + y + ')' + flags);
}
