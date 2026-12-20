// Progress storage behind a small adapter interface.
// Phase 1: localStorage. Phase 2: an ApiStore with the same methods
// (get / update / ok) can sync the same shape to the server.
//
// Shape (keys are "<module>/<lesson-slug>"):
// {
//   done:    { "systems/scheduling": 1 },
//   last:    { "systems": "scheduling" },          // last opened lesson per module
//   notes:   { "systems/scheduling": "text" },
//   answers: { "cpu/pipeline": 2 },                 // chosen quiz answer
//   code:    "LOAD R1,10\n…",                       // last assembled CPU program
//   lang:    "bg"
// }

const KEY = 'hardware-lab.v1';
const empty = () => ({
  done: {},
  last: {},
  recent: null,
  notes: {},
  answers: {},
  code: null,
  lang: null,
});

function sanitize(x) {
  const d = empty();
  if (!x || typeof x !== 'object') return d;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  for (const [k, v] of Object.entries(obj(x.done))) if (v) d.done[k] = 1;
  for (const [k, v] of Object.entries(obj(x.last))) if (typeof v === 'string') d.last[k] = v;
  for (const [k, v] of Object.entries(obj(x.notes)))
    if (typeof v === 'string' && v.length <= 4000) d.notes[k] = v;
  for (const [k, v] of Object.entries(obj(x.answers))) if (Number.isInteger(v)) d.answers[k] = v;
  if (typeof x.code === 'string' && x.code.length < 5000) d.code = x.code;
  if (typeof x.recent === 'string') d.recent = x.recent;
  if (x.lang === 'bg' || x.lang === 'en') d.lang = x.lang;
  return d;
}

export function createLocalStore(storage = globalThis.localStorage) {
  let ok = true,
    data;
  try {
    data = sanitize(JSON.parse(storage.getItem(KEY)));
  } catch {
    data = empty();
    ok = false;
  }
  return {
    get: () => data,
    /** Mutate the data and persist. Returns false when the browser refuses to store. */
    update(fn) {
      fn(data);
      try {
        storage.setItem(KEY, JSON.stringify(data));
        ok = true;
      } catch {
        ok = false;
      }
      return ok;
    },
    ok: () => ok,
    clear(prefix) {
      this.update(d => {
        for (const bag of [d.done, d.answers])
          for (const k of Object.keys(bag)) if (k.startsWith(prefix)) delete bag[k];
      });
    },
  };
}
