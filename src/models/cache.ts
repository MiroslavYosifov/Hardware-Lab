export interface CacheConfig {
  kib: number;
  line: number;
  ways: number;
  base: number;
  stride: number;
  count: number;
}
export function geometry(kib: number, line: number, ways: number) {
  const sets = (kib * 1024) / (line * ways);
  const offset = Math.log2(line),
    index = Math.log2(sets);
  return { sets, offset, index, tag: 32 - offset - index };
}

// Byte reads, initially empty sets. Each list runs from least to most recently used.
export function simulate({ kib, line, ways, base, stride, count }: CacheConfig) {
  const layout = geometry(kib, line, ways);
  const cache = new Map<number, number[]>(),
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

export const amat = (hit: number, rate: number, penalty: number) => (100 * hit + rate * penalty) / 100;
