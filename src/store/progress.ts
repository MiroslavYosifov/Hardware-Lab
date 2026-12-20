import { createStore } from 'zustand/vanilla';
import type { Language } from '../types/course';

interface Progress {
  done: Record<string, number>;
  last: Record<string, string>;
  notes: Record<string, string>;
  answers: Record<string, number>;
  recent: string | null;
  code: string | null;
  lang: Language | null;
}
const key = 'hardware-lab.v1';
const empty = (): Progress => ({
  done: {},
  last: {},
  notes: {},
  answers: {},
  recent: null,
  code: null,
  lang: null,
});

function entries(value: unknown): [string, unknown][] {
  return value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : [];
}
function restore(raw: string | null): Progress {
  const data = empty();
  if (!raw) return data;
  const input: unknown = JSON.parse(raw);
  if (!input || typeof input !== 'object') return data;
  const x = input as Record<string, unknown>;
  for (const [k, v] of entries(x.done)) if (v) data.done[k] = 1;
  for (const [k, v] of entries(x.last)) if (typeof v === 'string') data.last[k] = v;
  for (const [k, v] of entries(x.notes))
    if (typeof v === 'string' && v.length <= 4000) data.notes[k] = v;
  for (const [k, v] of entries(x.answers))
    if (typeof v === 'number' && Number.isInteger(v)) data.answers[k] = v;
  if (typeof x.code === 'string' && x.code.length < 5000) data.code = x.code;
  if (typeof x.recent === 'string') data.recent = x.recent;
  if (x.lang === 'bg' || x.lang === 'en') data.lang = x.lang;
  return data;
}

export function createLocalStore(storage?: Storage) {
  let ok = true;
  let initial = empty();
  try {
    storage ??= globalThis.localStorage;
    initial = restore(storage.getItem(key));
  } catch {
    ok = false;
  }
  const store = createStore<Progress>(() => initial);
  // Keep the lesson engines' mutation API while publishing immutable snapshots to React.
  function update(change: (draft: Progress) => void) {
    const current = store.getState();
    const draft = {
      ...current,
      done: { ...current.done },
      last: { ...current.last },
      notes: { ...current.notes },
      answers: { ...current.answers },
    };
    change(draft);
    store.setState(draft, true);
    try {
      storage!.setItem(key, JSON.stringify(draft));
      ok = true;
    } catch {
      ok = false;
    }
    return ok;
  }
  return {
    ...store,
    get: store.getState,
    ok: () => ok,
    update,
    clear(prefix: string) {
      update(d => {
        for (const bag of [d.done, d.answers])
          for (const k of Object.keys(bag)) if (k.startsWith(prefix)) delete bag[k];
      });
    },
  };
}
export type ProgressStore = ReturnType<typeof createLocalStore>;
