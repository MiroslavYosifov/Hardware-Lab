// Single source of truth for course structure: module order, engine, and the
// language the content was originally written in (used as translation fallback).
// Titles/summaries live in content/<lang>/ui.json → modules.<slug>.

export const PATH = [
  { slug: 'foundations', num: '01', engine: 'lab', source: 'en' },
  { slug: 'electronics', num: '02', engine: 'sim', source: 'bg', group: 0 },
  { slug: 'architecture', num: '03', engine: 'sim', source: 'bg', group: 1 },
  { slug: 'systems', num: '04', engine: 'sim', source: 'bg', group: 2 },
  { slug: 'runtime', num: '05', engine: 'sim', source: 'bg', group: 3 },
  { slug: 'performance', num: '06', engine: 'sim', source: 'bg', group: 4 },
  { slug: 'computer', num: '07', engine: 'sim', source: 'bg', group: 5 },
];

// Order follows the data path of one image: storage → memory → processor → graphics → screen.
export const DEEP_DIVES = [
  { slug: 'ssd', num: 'SSD', engine: 'lab', source: 'bg', deep: true },
  { slug: 'ram', num: 'RAM', engine: 'lab', source: 'bg', deep: true },
  { slug: 'cpu', num: 'CPU', engine: 'lab', source: 'bg', deep: true },
  { slug: 'gpu', num: 'GPU', engine: 'lab', source: 'bg', deep: true },
  { slug: 'display', num: 'Display', engine: 'lab', source: 'bg', deep: true },
  { slug: 'arithmetic', num: 'ALU', engine: 'lab', source: 'bg', deep: true },
];

export const MODULES = [...PATH, ...DEEP_DIVES];
export const moduleBySlug = slug => MODULES.find(m => m.slug === slug);

/** Next module on the learning path (deep dives have none). */
export const nextModule = slug => {
  const i = PATH.findIndex(m => m.slug === slug);
  return i >= 0 ? PATH[i + 1] : undefined;
};

// Lesson code per module, loaded on demand.
const code = import.meta.glob('./*/index.js');
export const loadLessons = async slug => (await code[`./${slug}/index.js`]()).default;
