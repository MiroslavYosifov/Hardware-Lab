import { scoped } from '../../core/i18n';
import { ico, cat, child, type Markup } from '../shared/markup';
import { createLabKit, type LabKit, type LabLesson } from './kit';

const tx = scoped('ui:');

/** What the guide dialog needs from the page: storage status and the reset confirmation. */
export type GuideProps = { status: string; confirm: boolean };
type Review = (props: { lessons: LabLesson[]; done: number[]; count: number }) => {
  trail: string;
  intro: Markup;
  notes: Markup;
  bottom: Markup;
};
interface CourseBase {
  review?: Review;
  [field: string]: unknown;
}
/** Text for the default guide: the topic, key terms and further reading. */
interface DefaultGuide extends CourseBase {
  topic: string;
  intro?: string;
  terms: [Markup, Markup][];
  refs: [Markup, string][];
  guide?: undefined;
}
/** A module that draws its own guide (foundations). */
interface CustomGuide extends CourseBase {
  guide: (props: GuideProps) => Markup;
}
export type CourseDefinition = DefaultGuide | CustomGuide;
export type Define = ((kit: LabKit) => CourseDefinition | void) & { slugs: string[] };

/** Progress section shared by every lab guide. */
export const GuideProgress = ({
  status,
  confirm,
  reset,
  question,
  keep,
  clear,
}: GuideProps & { reset: string; question: string; keep: string; clear: string }) => (
  <>
    <p id="storageText">{status}</p>
    <button className="text-btn" data-act="clearAsk">
      {reset}
    </button>
    <div id="clearConfirm" hidden={!confirm || undefined}>
      <p>{question}</p>
      <div className="row">
        <button className="secondary" data-act="clearCancel">
          {keep}
        </button>
        <button className="primary" data-act="clear">
          {clear}
        </button>
      </div>
    </div>
  </>
);

// Bind the course's calculation functions to the snapshot selected by React.
export function labCatalog(mod: string, unit: string, define: Define) {
  const lessons: LabLesson[] = [],
    binders: ((state: Record<string, number>) => void)[] = [];
  const narrow = matchMedia('(max-width:620px)');
  let playing = false;
  const E = createLabKit({ mod, unit, lessons, narrow, binders, isPlaying: () => playing });

  const course = (define(E) ?? {}) as CourseDefinition;
  lessons.forEach((l, i) => {
    l.slug = define.slugs[i];
  });

  const guide =
    course.guide !== undefined
      ? course.guide
      : (props: GuideProps) => (
          <>
            <p>
              {child(
                course.intro ??
                  tx('lab.pet_temi_za_izbiray_stapkite', { p0: course.topic.toLowerCase() }),
              )}
            </p>
            <details open>
              <summary>
                {tx('lab.osnovni_ponyatiya')} {ico('down')}
              </summary>
              <dl>
                {cat(
                  ...course.terms.map(([a, b]) => (
                    <>
                      <dt>{child(a)}</dt>
                      <dd>{child(b)}</dd>
                    </>
                  )),
                )}
              </dl>
            </details>
            <details>
              <summary>
                {tx('lab.merni_edinitsi_i_dopuskaniya')} {ico('down')}
              </summary>
              <p>{child(tx('lab.1_bayt_b_sadarzha_8_bita_b_1'))}</p>
              <p>{child(tx('lab.stoynostite_v_primerite_sa'))}</p>
            </details>
            <details>
              <summary>
                {tx('lab.materiali_za_zadalbochavane')} {ico('down')}
              </summary>
              <ul>
                {cat(
                  ...course.refs.map(([a, b]) => (
                    <li>
                      <a href={b} rel="noopener noreferrer" target="_blank">
                        {child(a)}
                      </a>
                    </li>
                  )),
                )}
              </ul>
              <p>{child(tx('lab.za_vanshnite_materiali_e'))}</p>
            </details>
            <details>
              <summary>
                {tx('lab.napredak')} {ico('down')}
              </summary>
              <GuideProgress
                {...props}
                reset={tx('lab.izchisti_napredaka_za', { unit })}
                question={tx('lab.da_izchistya_li_zapazenite')}
                keep={tx('lab.otkaz')}
                clear={tx('lab.izchisti')}
              />
            </details>
          </>
        );
  return {
    ...course,
    lessons,
    guide,
    bind(state: Record<string, number>, running: boolean) {
      playing = running;
      for (const bind of binders) bind(state);
    },
  };
}
