import { LessonNav } from './LessonNav';
import type { ReactNode } from 'react';
import { scoped, other, LANG_NAMES } from '../../core/i18n';
import { href } from '../../app/router';
import type { Language, Layout, Navigation } from '../../types/course';
import { Brand } from './Brand';
import { Icon } from '../ui/Icon';
const tx = scoped('ui:');
type Props = {
  topic: ReactNode;
  saveNote: string;
  trail: ReactNode;
  guideBody: ReactNode;
  guideTitle?: string;
  navigation: Navigation;
  layout: Layout;
  language: Language;
  children: ReactNode;
};

function Sidebar({
  layout,
  language,
  navigation,
  topic,
  saveNote,
}: Pick<Props, 'layout' | 'language' | 'navigation' | 'topic' | 'saveNote'>) {
  const lab = layout.mode === 'lab';
  const solved = navigation.items.filter(item => item.done).length;
  const progress = lab ? tx('lab.resheni_vaprosi') : tx('sim.resheni_zadachi');
  const home = href(language);
  return (
    <aside aria-label={lab ? tx('lab.sadarzhanie') : tx('sim.sadarzhanie')}>
      <div className="brand" id="brand">
        <Brand home={home} />
      </div>
      <a className="all-topics" href={home}>
        <Icon name="back" size={18} /> {tx('shell.home')}
      </a>
      <div className="topic-wrap">
        <div className="group">{layout.series}</div>
        <h2 id="heading">{layout.heading}</h2>
        <p id="topic">{topic}</p>
      </div>
      <div className="progress-wrap">
        <div className="progress-label flex justify-between">
          <span>{progress}</span>
          <span id="score">
            {solved} / {layout.total}
          </span>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label={progress}
          aria-valuemin={0}
          aria-valuemax={layout.total}
          aria-valuenow={solved}
        >
          <div id="bar" style={{ width: (100 * solved) / layout.total + '%' }} />
        </div>
      </div>
      <LessonNav layout={layout} navigation={navigation} />
      <div className="aside-foot" id="saveNote">
        {saveNote}
      </div>
    </aside>
  );
}

export function LessonLayout({
  layout,
  language,
  navigation,
  children,
  topic,
  saveNote,
  trail,
  guideBody,
  guideTitle,
}: Props) {
  const lab = layout.mode === 'lab',
    next = other(language);
  const solved = navigation.items.filter(item => item.done).length;
  const guide = lab ? tx('lab.spravochnik') : tx('sim.spravochnik');
  return (
    <>
      <div id="shell">
        <div id="mobile">
          <a className="all-topics" href={href(language)}>
            <Icon name="back" size={18} /> {tx('shell.home')}
          </a>
          <button className="utility" data-act="menu" aria-controls="nav">
            <Icon name="menu" size={18} />{' '}
            {lab
              ? tx('lab.menyu', { p0: solved, count: layout.total })
              : tx('sim.temi', { n: solved, p0: layout.total })}
          </button>
        </div>
        <div id="mask" />
        <Sidebar
          topic={topic}
          saveNote={saveNote}
          navigation={navigation}
          layout={layout}
          language={language}
        />
        <main className="min-w-0">
          <div className="page">
            <div className="topline">
              <div id="trail" className="eyebrow">
                {trail}
              </div>
              <div className="row flex flex-wrap justify-end">
                <button className="utility" data-act="lang" lang={next}>
                  {LANG_NAMES[next]}
                </button>
                <button className="utility" data-act="guide" id="guideBtn">
                  <Icon name="book" size={17} />
                  {lab ? guide : tx('sim.rechnik')}
                </button>
              </div>
            </div>
            {children}
          </div>
        </main>
      </div>
      <dialog id="guide" aria-labelledby="guidetitle">
        <div className="dialog-top row spread">
          <h2 id="guidetitle">{guideTitle ?? guide}</h2>
          <button
            className="icon"
            data-act="close"
            id="close"
            aria-label={lab ? tx('lab.zatvori_spravochnika') : tx('sim.zatvori_spravochnika')}
          >
            <Icon name="cross" size={18} />
          </button>
        </div>
        <div className="guide-body" id="guideBody">
          {guideBody}
        </div>
      </dialog>
    </>
  );
}
