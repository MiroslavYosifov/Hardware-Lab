import { Fragment, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { useStore } from 'zustand';
import { LessonLayout } from '../../components/layout/LessonLayout';
import { Content } from '../../components/ui/Content';
import { scoped } from '../../core/i18n';
import { num } from '../../engines/shared/format.js';
import { prepareCourse } from '../../app/open.js';
import type { ProgressStore } from '../../store/progress';
import type { Language, StudyData, LessonNavigation } from '../../types/course';
import { useLessonDialogs } from '../../hooks/useLessonDialogs';
import { StudyPanel } from '../study/StudyPanel';
import { ArithmeticLab } from '../arithmetic/ArithmeticLab';
import { Computer, type ComputerState } from '../simulation/Computer';
import { Simulation, type SimState } from '../simulation/Simulation';
import { PersonalNotes } from './PersonalNotes';
import { GuideBody } from './Guide';
import { LabBoard } from './LabBoard';
import { Intro, Explanation, Assessment, Footer, reviewPage } from './Reading';
import type { Course } from './course';

const tx = scoped('ui:');
const studies = import.meta.glob<StudyData>('../../content/*/study.json', { import: 'default' });
export async function loadLesson(mod: string, language: Language): Promise<Course> {
  const [definitions, data] = await Promise.all([
    prepareCourse(mod),
    studies[`../../content/${language}/study.json`](),
  ]);
  return { ...definitions, language, data } as Course;
}
interface Props {
  course: Course;
  store: ProgressStore;
  lesson?: string;
  onRoute?: (slug: string, initial: boolean, engine: LessonNavigation) => void;
  onModule?: (slug: string) => void;
  onLang?: (slug: string) => void;
  onReady?: (engine: LessonNavigation) => void;
}
function indexOf(course: Course, slug?: string) {
  if (course.mode === 'lab' && slug === 'review') return course.lessons.length;
  return Math.max(
    0,
    course.lessons.findIndex(l => l.slug === slug),
  );
}
export function LessonPage(props: Props) {
  const { store, course, lesson } = props;
  const { mod, language, layout, lessons } = course;
  const [active, setActive] = useState(() => indexOf(course, lesson ?? store.get().last[mod]));
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revision, setRevision] = useState(0);
  // These snapshots are scoped to one module visit. Persistent progress is separate.
  const [memory] = useState(() => ({
    lab: new Map<string, Record<string, number>>(),
    sim: new Map<string, SimState>(),
    cpu: new Map<string, ComputerState>(),
  }));
  const dialogs = useLessonDialogs(course, active);
  const completed = useStore(store, s => s.done);
  const topic = lessons[active],
    slug = topic?.slug ?? 'review';
  const lab = course.mode === 'lab';
  const key = mod + '/' + slug;
  const done = lessons.flatMap((l, i) => (completed[mod + '/' + l.slug] ? [i] : []));
  const navigation = {
    active,
    items: lessons.map((l, i) => ({
      name: l.name,
      label: 'label' in l ? l.label : num(i + 1),
      group: 'group' in l ? String(l.group) : undefined,
      done: done.includes(i),
    })),
  };
  const finish = () => {
    if (!completed[key])
      store.update(d => {
        d.done[key] = 1;
      });
  };
  function go(i: number) {
    dialogs.close();
    setActive(i);
  }
  const routed = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (lesson) go(indexOf(course, lesson));
  }, [lesson, course]);
  useLayoutEffect(() => {
    const initial = routed.current === null;
    const api: LessonNavigation = {
      lesson: slug,
      go: name => go(indexOf(course, name)),
      untranslated: name =>
        course.mode === 'sim' ? (course.lessons.find(l => l.slug === name)?.untranslated ?? []) : [],
    };
    props.onReady?.(api);
    store.update(d => {
      d.last[mod] = slug;
      if (topic) d.recent = key;
    });
    routed.current = slug;
    if (!initial) {
      window.scrollTo(0, 0);
      dialogs.host.current?.querySelector<HTMLElement>('#intro h1')?.focus({ preventScroll: true });
    }
    let live = true;
    queueMicrotask(() => {
      if (live) props.onRoute?.(slug, initial, api);
    });
    return () => {
      live = false;
    };
  }, [course, slug, store]);

  function handle(event: MouseEvent) {
    const button = (event.target as Element).closest('button');
    const ds = button?.dataset ?? {};
    const a = ds.act;
    if (ds.go !== undefined) return go(+ds.go);
    if (a === 'lang') return props.onLang?.(slug);
    if (a === 'nextModule' && course.next) return props.onModule?.(course.next.slug);
    if (a === 'again') {
      setAnswers(previous => {
        const next = { ...previous };
        delete next[active];
        return next;
      });
      dialogs.host.current?.querySelector<HTMLElement>('#check .choice')?.focus();
      return;
    }
    if ((a === 'clear' && lab) || a === 'clearall') {
      store.clear(mod + '/');
      if (mod === 'computer')
        store.update(d => {
          d.code = null;
        });
      setAnswers({});
      memory.lab.clear();
      memory.sim.clear();
      memory.cpu.clear();
      setRevision(n => n + 1);
      go(0);
      return;
    }
    dialogs.handle(event, ds);
  }
  function choose(index: number) {
    if (course.mode === 'lab') {
      setAnswers(previous => ({ ...previous, [active]: index }));
      if (index === course.lessons[active].q[2]) finish();
    } else
      store.update(d => {
        d.answers[key] = index;
      });
  }
  const review = course.mode === 'lab' && !topic ? reviewPage(course, done) : null;
  const trail =
    review?.trail ??
    (course.mode === 'lab' ? (
      <>
        <span>
          {course.unit} · {num(active + 1)} / {lessons.length}
        </span>
        <span className="line" />
        <span className="topic">{course.lessons[active].group}</span>
      </>
    ) : (
      <>
        <span>
          {layout.series} · {course.lessons[active].label}
        </span>
        <span className="line" />
        <span className="topic">{layout.heading}</span>
      </>
    ));
  const status = lab
    ? store.ok()
      ? tx('lab.napredakat_se_zapazva_v_tozi')
      : tx('lab.napredakat_se_pazi_do')
    : store.ok()
      ? tx('sim.napredakat_se_pazi_v_tozi')
      : tx('sim.napredakat_se_pazi_do');
  const guide = dialogs.guide ?? { mode: 'guide' };
  const guideBody = (lab || dialogs.guide) && (
    <GuideBody
      key={guide.mode}
      course={course}
      guide={guide}
      store={store}
      active={active}
      confirm={dialogs.confirm}
    />
  );
  const description =
    course.mode === 'lab' ? (
      <Content html={course.topic} />
    ) : (
      tx('sim.interaktivni_temi', { n: lessons.length })
    );
  const simProps =
    course.mode === 'sim'
      ? { lesson: course.lessons[active], lessons: course.lessons, done, finish }
      : null;
  return (
    <div
      ref={dialogs.host}
      onClick={handle}
      onKeyDown={e => {
        if (e.key === 'Escape') dialogs.close();
      }}
    >
      <LessonLayout
        layout={layout}
        language={language}
        navigation={navigation}
        topic={description}
        saveNote={status}
        trail={trail}
        guideTitle={dialogs.title}
        guideBody={guideBody}
      >
        {review?.body}
        {topic && <Intro key={slug} course={course} active={active} />}
        <div id="study">
          <StudyPanel
            data={course.data}
            selection={{ slug: topic?.slug, local: topic?.study }}
            mod={mod}
            language={language}
          />
        </div>
        {mod === 'arithmetic' && (
          <div id="lab">
            <ArithmeticLab key={revision} slug={topic?.slug} />
          </div>
        )}
        {topic && (
          <Fragment key={slug + revision}>
            {course.mode === 'lab' && (
              <>
                {mod !== 'arithmetic' && (
                  <LabBoard course={course} lesson={course.lessons[active]} memory={memory.lab} />
                )}
                <Explanation lesson={course.lessons[active]} more={course.readMore(slug)} />
              </>
            )}
            {simProps &&
              (simProps.lesson.id === 'asm' ? (
                <Computer {...simProps} store={store} memory={memory.cpu} />
              ) : (
                <Simulation {...simProps} memory={memory.sim} />
              ))}
            <Assessment
              course={course}
              active={active}
              chosen={lab ? answers[active] : store.get().answers[key]}
              passed={done.includes(active)}
              choose={choose}
            />
            <div id="feedback">
              <PersonalNotes course={course} store={store} slug={slug} />
            </div>
            <Footer active={active} course={course} />
          </Fragment>
        )}
      </LessonLayout>
    </div>
  );
}
