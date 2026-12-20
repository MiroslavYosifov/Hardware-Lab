// "lab" lesson engine: free-form interactive scenes with steps, a "why / try / extra"
// section and a quiz. Ported from the legacy component labs (legacy/*-lab.html).
// Lesson modules export define(E): E carries the helpers below, bound to engine state.
import { scoped, lang } from '../../core/i18n.js';
import { ico } from '../shared/markup.js';
import { num } from '../shared/format.js';
import { createLabKit } from './kit.js';

import { mountLessonShell } from '../shared/shell.js';
const tx = scoped('ui:');

/**
 * opts: { mod, module, defs (define fn), next, seeAlso / readMore (slug → html), unit, series, start, store, onRoute, onModule, onLang, home, langLabel }
 */
export function mount(root, opts) {
  const {
    mod,
    defs: define,
    next,
    store,
    seeAlso = () => '',
    readMore = () => '',
    start,
    onRoute = () => {},
    onModule = () => {},
    onLang = () => {},
  } = opts;

  const ac = new AbortController(),
    on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });
  const $ = q => root.querySelector(q);
  const lessons = [];
  let id = 0,
    s,
    states = [],
    timer = 0,
    answers = {},
    done = [],
    storageOK = false;
  const binders = [],
    setS = v => {
      s = v;
      binders.forEach(f => f(v));
    };
  const narrow = matchMedia('(max-width:620px)');

  const allTopics = mountLessonShell(root, opts, define.slugs.length, 'lab');
  const unit = opts.unit;
  const E = createLabKit({ mod, unit, lessons, narrow, binders, isPlaying: () => !!timer });
  const { more } = E;
  const course = define(E) ?? {};
  lessons.forEach((l, i) => {
    l.slug = define.slugs[i];
  });

  // ---------------------------------------------------------------- engine
  const count = lessons.length;
  const guideHTML =
    course.guide ??
    `<p>${course.intro ?? tx('lab.pet_temi_za_izbiray_stapkite', { p0: course.topic.toLowerCase() })}</p>
<details open><summary>${tx('lab.osnovni_ponyatiya')} ${ico('down')}</summary><dl>${course.terms.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>
<details><summary>${tx('lab.merni_edinitsi_i_dopuskaniya')} ${ico('down')}</summary><p>${tx('lab.1_bayt_b_sadarzha_8_bita_b_1')}</p><p>${tx('lab.stoynostite_v_primerite_sa')}</p></details>
<details><summary>${tx('lab.materiali_za_zadalbochavane')} ${ico('down')}</summary><ul>${course.refs.map(([a, b]) => `<li><a href="${b}" rel="noopener noreferrer" target="_blank">${a}</a></li>`).join('')}</ul><p>${tx('lab.za_vanshnite_materiali_e')}</p></details>
<details><summary>${tx('lab.napredak')} ${ico('down')}</summary><p id="storageText"></p><button class="text-btn" data-act="clearAsk">${tx('lab.izchisti_napredaka_za', { unit })}</button>
<div id="clearConfirm" hidden><p>${tx('lab.da_izchistya_li_zapazenite')}</p><div class="row"><button class="secondary" data-act="clearCancel">${tx('lab.otkaz')}</button><button class="primary" data-act="clear">${tx('lab.izchisti')}</button></div></div></details>`;
  const fresh = i => JSON.parse(JSON.stringify(lessons[i].init));
  function save() {
    storageOK = store.update(d => {
      d.last[mod] = id >= count ? 'review' : lessons[id].slug;
      if (id < count) d.recent = mod + '/' + lessons[id].slug;
      lessons.forEach((l, i) => {
        const k = mod + '/' + l.slug;
        if (done.includes(i)) d.done[k] = 1;
        else delete d.done[k];
      });
    });
    $('#saveNote').textContent = storageOK
      ? tx('lab.napredakat_se_zapazva_v_tozi')
      : tx('lab.napredakat_se_pazi_do');
    $('#storageText').textContent = storageOK
      ? tx('lab.brauzarat_pazi_poslednata')
      : tx('lab.mozhesh_da_izpolzvash');
  }
  function restore() {
    const x = store.get(),
      want = start || x.last[mod];
    done = lessons.map((l, i) => (x.done[mod + '/' + l.slug] ? i : -1)).filter(i => i >= 0);
    if (want === 'review') id = count;
    else {
      const i = lessons.findIndex(l => l.slug === want);
      if (i >= 0) id = i;
    }
    states = lessons.map((_, i) => fresh(i));
  }
  function updateNav() {
    const mark = i =>
      done.includes(i)
        ? `<span class="nav-done" aria-label="${tx('lab.resheno')}">${ico('check', 16)}</span>`
        : '';
    let prev = '';
    $('#nav').innerHTML =
      lessons
        .map(({ group, name }, i) => {
          const title = prev === group ? '' : `<div class="group">${group}</div>`;
          prev = group;
          return (
            title +
            `<button class="nav-btn" data-go="${i}" ${i === id ? 'aria-current="page"' : ''}><span class="nav-num">${num(i + 1)}</span>${name}${mark(i)}</button>`
          );
        })
        .join('') +
      `<button data-go="${count}" class="nav-btn" ${id === count ? 'aria-current="page"' : ''}><span class="nav-num">${ico('check', 16)}</span>${tx('lab.rezultati')}</button>`;
    $('#score').textContent = done.length + ' / ' + count;
    $('#bar').style.width = (done.length / count) * 100 + '%';
    $('.progress').setAttribute('aria-valuenow', done.length);
    $('#mobile').innerHTML =
      `${allTopics}<button class="utility" data-act="menu" aria-controls="nav">${ico('menu')} ${tx('lab.menyu', { p0: done.length, count })}</button>`;
  }
  function buildCheck() {
    const [question, choices, answer, reasons] = lessons[id].q,
      chosen = answers[id],
      correct = chosen === answer,
      passed = done.includes(id);
    $('#check').innerHTML = `<section class="check" aria-label="${tx('lab.proveri_razbiraneto_si')}">
 <div class="row spread"><div class="tag">${passed ? tx('lab.resheno_2') : tx('lab.proveri_razbiraneto_si')}</div>${chosen !== undefined ? tx('lab.nov_opit') : ''}</div>
 <div class="question">${question}</div>
 <div class="options">${choices.map((x, i) => `<button data-answer="${i}" aria-pressed="${i === chosen}" class="choice ${chosen === i ? (correct ? 'correct' : 'wrong') : ''}"><span class="letter">${chosen === i ? ico(correct ? 'tick' : 'cross', 15) : 'ABC'[i]}</span><span>${x}</span></button>`).join('')}</div>
 <div aria-live="polite">${chosen === undefined ? '' : `<div class="feedback ${correct ? '' : 'again'}"><strong>${correct ? tx('lab.tochno_taka') : tx('lab.pomisli_pak')}</strong> ${reasons[chosen]}</div>`}</div>
 </section>`;
  }
  // Personal notes per lesson (same panel and storage as the sim engine).
  const noteKey = l => mod + '/' + l.slug;
  const noted = () => lessons.filter(l => (store.get().notes[noteKey(l)] || '').trim());
  function noteStats() {
    const n = noted().length;
    for (const v of root.querySelectorAll('[data-act="saveNotes"]')) {
      v.textContent = tx('notes.export') + n;
      v.disabled = !n;
    }
    const st = $('#noteStatus');
    if (st) st.textContent = store.ok() ? tx('notes.stored') : tx('notes.not_stored');
  }
  function notePanel() {
    const l = lessons[id],
      v = store.get().notes[noteKey(l)] || '';
    $('#feedback').innerHTML =
      `<details><summary>${ico('book', 16)} ${tx('notes.title', { p0: v.trim() ? '· 1' : '' })}<span class="chev">${ico('down', 16)}</span></summary>
 <label for="thought">${tx('notes.prompt')}</label><textarea id="thought" rows="3" maxlength="4000" placeholder="${tx('notes.placeholder')}"></textarea>
 <div class="row spread"><span class="mini" id="noteStatus"></span><button class="utility" data-act="saveNotes"></button></div></details>`;
    $('#thought').value = v;
    $('#thought').oninput = e => {
      const t = e.target.value;
      store.update(d => {
        if (t.trim()) d.notes[noteKey(l)] = t;
        else delete d.notes[noteKey(l)];
      });
      noteStats();
    };
    noteStats();
  }
  function saveNotes() {
    const items = noted();
    if (!items.length) return;
    const report = items
      .map(
        l =>
          `${unit} · ${num(lessons.indexOf(l) + 1)} · ${l.title}\n${store.get().notes[noteKey(l)].trim()}`,
      )
      .join('\n\n');
    const url = URL.createObjectURL(
      new Blob([tx('notes.file_header') + report + '\n'], { type: 'text/plain;charset=utf-8' }),
    );
    const el = document.createElement('a');
    el.href = url;
    el.download = 'hardware-notes-' + mod + '-' + lang() + '.txt';
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function choose(n) {
    answers[id] = n;
    if (n === lessons[id].q[2] && !done.includes(id)) {
      done.push(id);
      save();
      updateNav();
    }
    buildCheck();
    $('#check [data-answer="' + n + '"]')?.focus({ preventScroll: true });
  }
  function focusPath(el) {
    if (!el || !el.dataset) return '';
    return Object.keys(el.dataset)
      .map(k => '[data-' + k + '="' + el.dataset[k] + '"]')
      .join('');
  }
  function draw() {
    if (id === count) return;
    const root = $('#lab'),
      focus = root.contains(document.activeElement) ? focusPath(document.activeElement) : '';
    const old = Array.from(root.querySelectorAll('input[type="range"]'));
    const area = document.createElement('div');
    area.innerHTML = lessons[id].render();
    // Keep the live range input mounted during pointer drags.
    if (
      old.length &&
      old.length === area.querySelectorAll('input[type="range"]').length &&
      old.every(el => area.querySelector(focusPath(el)))
    ) {
      const sync = (a, b) => {
        if (a.nodeType === 3) {
          if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
          return;
        }
        if (a.nodeType !== 1) return;
        if (a.tagName === 'INPUT') {
          a.min = b.min;
          a.max = b.max;
          a.step = b.step;
          a.value = b.value;
          a.setAttribute('aria-valuetext', b.getAttribute('aria-valuetext'));
          return;
        }
        if (!a.querySelector('input[type=range]')) {
          if (!a.isEqualNode(b)) a.replaceWith(b.cloneNode(true));
          return;
        }
        for (let i = 0; i < b.childNodes.length; i++) {
          const c = a.childNodes[i],
            d = b.childNodes[i];
          if (!c) a.appendChild(d.cloneNode(true));
          else if (c.nodeName !== d.nodeName) c.replaceWith(d.cloneNode(true));
          else sync(c, d);
        }
        while (a.childNodes.length > b.childNodes.length) a.lastChild.remove();
      };
      sync(root.firstElementChild, area.firstElementChild);
    } else root.replaceChildren(...area.childNodes);
    if (focus) {
      const next = root.querySelector(focus);
      if (next && next !== document.activeElement && !next.disabled) next.focus({ preventScroll: true });
    }
  }
  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = 0;
    }
  }
  function jump(t) {
    const l = lessons[id];
    if (!l?.max) return;
    t = Math.max(0, Math.min(l.max(), t));
    if (l.jump) l.jump(t);
    else s.step = t;
  }
  function play() {
    if (timer) {
      stop();
      draw();
      return;
    }
    const l = lessons[id];
    if (!l.max) return;
    if (s.step === l.max()) jump(0);
    timer = setInterval(() => {
      jump(s.step + 1);
      if (s.step === l.max()) stop();
      draw();
    }, l.delay || 1400);
    draw();
  }
  function menu(show) {
    document.body.classList.toggle('menu-open', show);
    $('main').inert = show;
    $('#mobile').inert = show;
    if (show) ($('#nav [aria-current]') || $('#nav button')).focus();
    else if (innerWidth <= 900) $('#mobile .utility')?.focus({ preventScroll: true });
  }
  function review() {
    if (course.review) {
      course.review({ $, lessons, done, count, num, ico, next });
      return;
    }
    const left = lessons.map((_, i) => i).filter(i => !done.includes(i)),
      all = !left.length;
    $('#trail').textContent = tx('lab.rezultati_unit', { unit });
    $('#intro').innerHTML =
      `<h1 tabindex="-1">${tx('lab.ot_verni_otgovora', { p0: done.length, count })}</h1><p class="lead">${all ? tx('lab.opitay_da_obyasnish') : tx('lab.izberi_nyakoya_ot_temite_za')}</p>`;
    $('#notes').innerHTML =
      `<div class="review"><div class="tag">${all ? tx('lab.finalen_kazus') : tx('lab.ostavat')}</div>
 ${all ? `<h2>${course.final[0]}</h2><p>${course.final[1]}</p><details class="more"><summary>${tx('lab.vizh_obyasnenieto')} ${ico('down')}</summary><p>${course.final[2]}</p></details>` : left.map(i => `<button class="nav-btn" data-go="${i}"><span class="nav-num">${num(i + 1)}</span>${lessons[i].name}<span class="nav-done">${ico('arrow', 16)}</span></button>`).join('')}</div>`;
    $('#bottom').innerHTML =
      `<button class="back" data-go="${count - 1}">${ico('back')} ${tx('lab.tema', { n: count })}</button><button class="forward" data-go="${all ? 0 : left[0]}">${all ? tx('lab.pregovor') : tx('lab.prodalzhi')} ${ico('arrow')}</button>`;
  }
  function go(n, first = false) {
    stop();
    if (document.body.classList.contains('menu-open')) menu(false);
    id = Math.max(0, Math.min(n, count));
    setS(states[id]);
    save();
    updateNav();
    onRoute(id >= count ? 'review' : lessons[id].slug);
    for (const x of ['#intro', '#notes', '#check', '#lab', '#feedback', '#bottom']) $(x).innerHTML = '';
    opts.study?.($('#study'), lessons[id]?.slug, lessons[id]?.study);
    if (id === count) review();
    else {
      const l = lessons[id];
      $('#trail').innerHTML =
        `<span>${unit} · ${num(id + 1)} / ${count}</span><span class="line"></span><span class="topic">${l.group}</span>`;
      $('#intro').innerHTML =
        `<h1 tabindex="-1">${l.title}</h1><p class="lead">${l.lead}</p>${seeAlso(l.slug)}`;
      draw();
      $('#notes').innerHTML =
        `<section class="learn"><div><h2>${l.why[0]}</h2><p>${l.why[1]}</p></div><div class="try"><div class="tag">${ico('target', 17)} ${tx('lab.izprobvay')}</div><p>${l.try}</p></div></section>${more(...l.extra)}${readMore(l.slug)}`;
      if (l.project) $('#notes .try .tag').textContent = tx('experiment.project');
      buildCheck();
      notePanel();
      $('#bottom').innerHTML =
        (id > 0
          ? `<button class="back" data-go="${id - 1}">${ico('back', 16)} ${tx('lab.nazad')}</button>`
          : '') +
        `<button class="forward" data-go="${id + 1}">${id === count - 1 ? tx('lab.rezultati') : tx('lab.napred_2') + lessons[id + 1].name} ${ico('arrow', 17)}</button>`;
    }
    if (!first) {
      window.scrollTo(0, 0);
      $('#intro h1').focus({ preventScroll: true });
    }
  }
  function setValue(k, v) {
    const l = lessons[id];
    if (s[k] === v && !l.always) return;
    s[k] = v;
    if (l.change) l.change(k);
    if (l.max && !l.keepStep?.includes(k)) jump(0);
  }
  on(document, 'input', e => {
    const k = e.target.dataset.range;
    if (!k) return;
    stop();
    setValue(k, +e.target.value);
    draw();
  });
  on(document, 'click', e => {
    if (e.target === $('#mask')) {
      menu(false);
      return;
    }
    const bt = e.target.closest('button');
    if (!bt || bt.disabled) return;
    const { go: target, act: a, k, v, answer, step } = bt.dataset;
    if (target !== undefined) {
      go(+target);
      return;
    }
    if (a === 'play') {
      play();
      return;
    }
    if (a === 'nextModule') {
      onModule(next.slug);
      return;
    }
    if (a === 'lang') {
      onLang();
      return;
    }
    const running = timer;
    stop();
    if (running && !bt.closest('#lab')) draw();
    if (answer !== undefined) {
      choose(+answer);
      return;
    }
    if (a === 'again') {
      delete answers[id];
      buildCheck();
      $('#check .choice').focus({ preventScroll: true });
      return;
    }
    if (a === 'saveNotes') {
      saveNotes();
      return;
    }
    if (a === 'guide') {
      $('#guide').showModal();
      $('#guide').scrollTop = 0;
      return;
    }
    if (a === 'menu') {
      menu(true);
      return;
    }
    if (a === 'close') {
      $('#guide').close();
      return;
    }
    if (a === 'clearAsk' || a === 'clearCancel') {
      $('#clearConfirm').hidden = a === 'clearCancel';
      return;
    }
    if (a === 'clear') {
      done = [];
      answers = {};
      states = lessons.map((_, i) => fresh(i));
      setS(states[id]);
      $('#clearConfirm').hidden = true;
      $('#guide').close();
      go(0);
      return;
    }
    if (id >= count) return;
    if (k) setValue(k, +v);
    else if (step !== undefined) jump(+step);
    else if (a === 'next') jump(s.step + 1);
    else if (a === 'prev') jump(s.step - 1);
    else if (a === 'rewind') jump(0);
    else if (a === 'end') jump(lessons[id].max());
    else if (a === 'reset') {
      setS((states[id] = fresh(id)));
    } else lessons[id].action?.(a);
    draw();
  });
  on(document, 'keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) menu(false);
  });
  on(document, 'visibilitychange', () => {
    if (document.hidden && timer) {
      stop();
      draw();
    }
  });
  on(narrow, 'change', () => {
    draw();
  });
  on(matchMedia('(min-width:901px)'), 'change', e => {
    if (e.matches && document.body.classList.contains('menu-open')) menu(false);
  });

  $('#topic').innerHTML = course.topic ?? '';
  $('#guideBtn').innerHTML = ico('book', 17) + tx('lab.spravochnik');
  $('#close').innerHTML = ico('cross');
  $('#guideBody').innerHTML = guideHTML;
  restore();
  go(id, true);
  return {
    go: slug =>
      go(
        slug === 'review'
          ? count
          : Math.max(
              0,
              lessons.findIndex(l => l.slug === slug),
            ),
      ),
    get lesson() {
      return id >= count ? 'review' : lessons[id].slug;
    },
    destroy() {
      stop();
      ac.abort();
      document.body.classList.remove('menu-open');
      root.innerHTML = '';
    },
  };
}
