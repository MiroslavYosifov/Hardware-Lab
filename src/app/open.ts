// Load lesson definitions and content before rendering a course.
import { lang, other, t } from '../core/i18n';
import { loadUi, loadModule, lessonText, moduleField, type Content } from '../core/content';
import { moduleBySlug, nextModule, loadLessons, DEEP_DIVES, type ModuleInfo } from '../lessons/registry';
import { out, end, num } from '../engines/sim/kit';
import { linksOf } from '../lessons/links';
import type { Define } from '../engines/lab/catalog';
import type { SimLessonDef } from '../lessons/types';
import type { Course, RelatedLink, SimTopic, Source } from '../features/lesson/course';
import type { Language } from '../types/course';
import { href } from './router';

const fallbackFor = (m: ModuleInfo): Language => (lang() === m.source ? other() : m.source);

export const moduleTitle = (slug: string) => t(`ui:modules.${slug}.title`);

/** Simulation lesson as the engine sees it, before the page adds language and study data. */
export type PreparedSim = SimTopic & { terms: [string, string, string][] };

function prepareSim(defs: SimLessonDef[], content: Content, m: ModuleInfo): PreparedSim[] {
  const fb = fallbackFor(m);
  return defs.map((def, i): PreparedSim => {
    const { text, untranslated } = lessonText(content, def.slug, lang(), fb);
    const terms = (text.terms ?? []).map(x => [x.name, x.def, x.example] as [string, string, string]);
    const base = {
      id: def.id,
      slug: def.slug,
      label: `${Number(m.num)}.${i + 1}`,
      group: m.group ?? 0,
      name: text.name ?? def.slug,
      title: text.title ?? '',
      // lesson template: theory is either one paragraph (legacy) or core idea + model assumptions
      theory: text.theory ?? '',
      core: text.core,
      assume: text.assume,
      takeaways: text.takeaways,
      where: text.where,
      quiz: text.quiz,
      terms,
      target: text.target ?? '',
      hint: text.hint ?? '',
      untranslated,
    };
    const { answer, model } = def;
    // The CPU project has no model: the page shows the editor instead (Computer.tsx).
    if (!model) return { ...base, inputs: [] } as unknown as PreparedSim;
    const inputs = (text.inputs ?? []).map(i => [i.label, ...i.options]);
    const combos = inputs.reduce<number[][]>(
      (acc, [, ...values]) => acc.flatMap(x => values.map((_, i) => [...x, i])),
      [[]],
    );
    const test = (a: number[]) =>
      typeof answer === 'function'
        ? answer(...a)
        : (answer ?? []).every((n, i) => n === -1 || n === a[i]);
    const alt = combos.map(a => String(out(end(model(...a))[4])));
    const trade = text.trade ?? { a: '', b: '', text: '' };
    return {
      ...base,
      inputs,
      fields: text.fields ?? [],
      model,
      test,
      trade: [trade.a, trade.b, trade.text],
      sample: text.sample ?? '',
      visual: def.visual ?? null,
      diagram: def.diagram,
      combos,
      answers: [...new Set(alt)],
    };
  });
}

type LinkKind = 'intro' | 'deep' | 'course' | 'related';
const LINK_LABEL: Record<LinkKind, string> = {
  intro: 'ui:links.intro',
  deep: 'ui:links.deep',
  course: 'ui:links.course',
  related: 'ui:links.related',
};
const LINK_KIND = (from: ModuleInfo, to: ModuleInfo): LinkKind =>
  to.slug === 'foundations'
    ? 'intro'
    : to.deep
      ? 'deep'
      : from.slug === 'foundations' || from.deep
        ? 'course'
        : 'related';

/**
 * Related-lesson links of every lesson in module m, per lesson slug.
 * Loads the linked modules' content for their lesson names.
 */
async function seeAlsoFor(m: ModuleInfo, slugs: string[]) {
  const out: Record<string, RelatedLink[]> = {};
  for (const slug of slugs) {
    const items: RelatedLink[] = [];
    for (const { mod, lesson } of linksOf(m.slug, slug)) {
      const to = moduleBySlug(mod);
      if (!to) continue;
      const c = await loadModule(mod);
      const name = c[lang()]?.lessons?.[lesson]?.name ?? c[to.source]?.lessons?.[lesson]?.name ?? lesson;
      items.push({
        href: href(lang(), mod, lesson),
        kind: t(LINK_LABEL[LINK_KIND(m, to)]),
        module: moduleTitle(mod),
        lesson: name,
      });
    }
    if (items.length) out[slug] = items;
  }
  return out;
}

/** A lesson's own sources ("further reading"), empty when it has none. */
const readMoreFor =
  (content: Content, fb: Language) =>
  (slug: string): Source[] =>
    lessonText(content, slug, lang(), fb).text.sources ?? [];

/** Load code + content of a module; sim lessons come back prepared for the engine. */
export async function prepareModule(slug: string) {
  const m = moduleBySlug(slug);
  if (!m) throw new Error('Unknown module ' + slug);
  await loadUi();
  const [defs, content] = await Promise.all([loadLessons(slug), loadModule(slug)]);
  const lessons = m.engine === 'sim' ? prepareSim(defs as SimLessonDef[], content, m) : null;
  return { m, defs, content, lessons };
}

/** Everything a course page needs except the language and the study data. */
export type PreparedCourse = Course extends infer C
  ? C extends Course
    ? Omit<C, 'language' | 'data'>
    : never
  : never;

export async function prepareCourse(slug: string): Promise<PreparedCourse> {
  const { m, defs, content, lessons } = await prepareModule(slug);
  const fb = fallbackFor(m);
  const links = await seeAlsoFor(m, Object.keys(content[m.source]?.lessons ?? {}));
  const seeAlso = (s: string) => links[s] ?? [];
  const readMore = readMoreFor(content, fb);

  const nm = nextModule(slug);
  const next = nm && { slug: nm.slug, title: moduleTitle(nm.slug) };
  const base = { mod: slug, next, seeAlso, readMore };
  if (lessons) {
    const terms = lessons.flatMap((l, i) => l.terms.map(([name, def, ex]) => ({ name, def, ex, i })));
    return {
      ...base,
      mode: 'sim',
      lessons,
      terms,
      sources: moduleField(content, 'sources', lang(), fb) ?? [],
      layout: {
        mode: 'sim',
        part: m.num,
        heading: moduleTitle(slug),
        series: t('ui:shell.part') + ' ' + m.num,
        total: lessons.length,
      },
    };
  }
  const define = defs as Define;
  const { labCatalog } = await import('../engines/lab/catalog');
  const k = DEEP_DIVES.indexOf(m);
  const unit = m.deep ? m.num : t('ui:lab.unit_lesson');
  const series = m.deep
    ? t('ui:lab.seriya') + ' · ' + num(k + 1) + ' / ' + num(DEEP_DIVES.length)
    : t('ui:shell.part') + ' ' + m.num;
  return {
    ...base,
    ...labCatalog(slug, unit, define),
    mode: 'lab',
    unit,
    layout: {
      mode: 'lab',
      heading: m.deep ? m.num : moduleTitle(slug),
      series,
      total: define.slugs.length,
    },
  } as PreparedCourse;
}
