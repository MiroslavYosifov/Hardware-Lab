// Opens one module: loads its code + content, prepares lessons for the
// module's engine and returns its attachment function.
import { lang, other, t } from '../core/i18n.ts';
import { loadUi, loadModule, lessonText, moduleField } from '../core/content.js';
import { moduleBySlug, nextModule, loadLessons, DEEP_DIVES } from '../lessons/registry.js';
import { out, end, num, esc } from '../engines/sim/kit.js';
import { linksOf } from '../lessons/links.js';
import { href } from './router.js';

const fallbackFor = m => (lang() === m.source ? other() : m.source);

export const moduleTitle = slug => t(`ui:modules.${slug}.title`);

function prepareSim(defs, content, m) {
  const fb = fallbackFor(m);
  return defs.map((def, i) => {
    const { text, untranslated } = lessonText(content, def.slug, lang(), fb);
    const terms = (text.terms ?? []).map(x => [x.name, x.def, x.example]);
    const base = {
      id: def.id,
      slug: def.slug,
      label: `${Number(m.num)}.${i + 1}`,
      group: m.group,
      name: text.name,
      title: text.title,
      // lesson template: theory is either one paragraph (legacy) or core idea + model assumptions
      theory: text.theory,
      core: text.core,
      assume: text.assume,
      takeaways: text.takeaways,
      where: text.where,
      quiz: text.quiz,
      terms,
      target: text.target,
      hint: text.hint,
      untranslated,
    };
    if (!def.model) return { ...base, inputs: [] };
    const inputs = text.inputs.map(i => [i.label, ...i.options]);
    const combos = inputs.reduce(
      (acc, [, ...values]) => acc.flatMap(x => values.map((z, i) => [...x, i])),
      [[]],
    );
    const { answer, model } = def;
    const test = a =>
      typeof answer === 'function' ? answer(...a) : answer.every((n, i) => n === -1 || n === a[i]);
    const alt = combos.map(a => String(out(end(model(...a))[4])));
    return {
      ...base,
      inputs,
      fields: text.fields,
      model,
      test,
      trade: [text.trade.a, text.trade.b, text.trade.text],
      sample: text.sample ?? '',
      visual: def.visual ?? null,
      diagram: def.diagram,
      combos,
      answers: [...new Set(alt)],
    };
  });
}

const LINK_LABEL = {
  intro: 'ui:links.intro',
  deep: 'ui:links.deep',
  course: 'ui:links.course',
  related: 'ui:links.related',
};
const LINK_KIND = (from, to) =>
  to.slug === 'foundations'
    ? 'intro'
    : to.deep
      ? 'deep'
      : from.slug === 'foundations' || from.deep
        ? 'course'
        : 'related';

/**
 * Related-lesson links of every lesson in module m, as ready HTML per lesson slug.
 * Loads the linked modules' content for their lesson names.
 */
async function seeAlsoFor(m, slugs) {
  const out = {};
  for (const slug of slugs) {
    const items = [];
    for (const { mod, lesson } of linksOf(m.slug, slug)) {
      const to = moduleBySlug(mod);
      if (!to) continue;
      const c = await loadModule(mod);
      const name = c[lang()]?.lessons?.[lesson]?.name ?? c[to.source]?.lessons?.[lesson]?.name ?? lesson;
      const kind = LINK_KIND(m, to);
      items.push(
        `<a href="${href(lang(), mod, lesson)}"><span class="kind">${esc(t(LINK_LABEL[kind]))}</span>${esc(moduleTitle(mod))} › ${esc(name)}</a>`,
      );
    }
    if (items.length)
      out[slug] =
        `<nav class="seealso" aria-label="${esc(t('ui:links.title'))}">${items.join('')}</nav>`;
  }
  return out;
}

/** A lesson's own sources ("further reading"), as ready HTML; '' when it has none. */
function readMoreFor(content, fb) {
  return slug => {
    const list = lessonText(content, slug, lang(), fb).text.sources;
    if (!list?.length) return '';
    return `<div class="sources"><h3>${esc(t('ui:lesson.sources'))}</h3><ul>${list
      .map(
        s => `<li><a href="${esc(s.url)}" rel="noopener noreferrer" target="_blank">${s.label}</a></li>`,
      )
      .join('')}</ul></div>`;
  };
}

/** Load code + content of a module; sim lessons come back prepared for the engine. */
export async function prepareModule(slug) {
  const m = moduleBySlug(slug);
  if (!m) throw new Error('Unknown module ' + slug);
  await loadUi();
  const [defs, content] = await Promise.all([loadLessons(slug), loadModule(slug)]);
  return { m, defs, content, lessons: m.engine === 'sim' ? prepareSim(defs, content, m) : null };
}

// Prepare everything asynchronously before attaching to a committed React layout.
export async function prepareEngine(slug) {
  const { m, defs, content, lessons } = await prepareModule(slug);
  const fb = fallbackFor(m);
  const links = await seeAlsoFor(m, Object.keys(content[m.source]?.lessons ?? {}));
  const seeAlso = s => links[s] ?? '';
  const readMore = readMoreFor(content, fb);

  const nm = nextModule(slug);
  const next = nm && { slug: nm.slug, title: moduleTitle(nm.slug) };
  if (m.engine === 'sim') {
    const { mount } = await import('../engines/sim/engine.js');
    return {
      layout: {
        mode: 'sim',
        part: m.num,
        heading: moduleTitle(slug),
        series: t('ui:shell.part') + ' ' + m.num,
        total: lessons.length,
      },
      attach(root, opts) {
        const engine = mount(root, {
          ...opts,
          mod: slug,
          lessons,
          next,
          part: m.num,
          title: moduleTitle(slug),
          seeAlso,
          readMore,

          sources: moduleField(content, 'sources', lang(), fb) ?? [],
        });
        // sim text fields bypass t(), so report their fallback use separately
        engine.untranslated = s => lessons.find(l => l.slug === s)?.untranslated ?? [];
        return engine;
      },
    };
  }
  const { mount } = await import('../engines/lab/engine.js');
  const k = DEEP_DIVES.indexOf(m);
  const unit = m.deep ? m.num : t('ui:lab.unit_lesson');
  const series = m.deep
    ? t('ui:lab.seriya') + ' · ' + num(k + 1) + ' / ' + num(DEEP_DIVES.length)
    : t('ui:shell.part') + ' ' + m.num;
  return {
    layout: {
      mode: 'lab',
      heading: m.deep ? m.num : moduleTitle(slug),
      series,
      total: defs.slugs.length,
    },
    attach(root, opts) {
      return mount(root, { ...opts, mod: slug, module: m, defs, next, seeAlso, readMore, unit });
    },
  };
}
