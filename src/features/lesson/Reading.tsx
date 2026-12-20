import { scoped } from '../../core/i18n';
import { Icon } from '../../components/ui/Icon';
import { Content } from '../../components/ui/Content';
import { num } from '../../engines/shared/format.js';
import { Quiz } from './Quiz';
import type { Course, LabCourse, LabTopic, SimCourse } from './course';
const tx = scoped('ui:');
interface Props {
  course: Course;
  active: number;
}
export function Intro({ course, active }: Props) {
  const lesson = course.lessons[active];
  return (
    <div id="intro">
      <h1 tabIndex={-1}>
        <Content html={lesson.title} />
      </h1>
      {course.mode === 'lab' ? (
        <p className="lead">
          <Content html={course.lessons[active].lead} />
        </p>
      ) : (
        <Theory course={course} active={active} />
      )}
      <Content html={course.seeAlso(lesson.slug)} />
    </div>
  );
}
function Theory({ course, active }: { course: SimCourse; active: number }) {
  const topic = course.lessons[active];
  return (
    <>
      <div className="theory">
        <details open>
          <summary>
            <Icon name="book" /> {tx('sim.teoriya')}{' '}
            <span className="chev">
              <Icon name="down" />
            </span>
          </summary>
          <p>
            <Content html={topic.core || topic.theory} />
          </p>
          {topic.core && topic.assume && (
            <p className="assume">
              <strong>{tx('lesson.assume')}</strong> <Content html={topic.assume} />
            </p>
          )}
        </details>
      </div>
      <div className="termbar">
        {course.terms.map(
          (term, i) =>
            term.i === active && (
              <button key={i} className="term" data-term={i} title={term.name}>
                <Icon name="book" size={15} />
                {term.name.replace(/\s*\([^)]*\)$/, '')}
              </button>
            ),
        )}
        {topic.sample && (
          <button className="term" data-act="example">
            <Icon name="code" /> {tx('sim.primer')}
          </button>
        )}
      </div>
    </>
  );
}
export function Explanation({ lesson, more }: { lesson: LabTopic; more: string }) {
  return (
    <div id="notes">
      <section className="learn">
        <div>
          <h2>{lesson.why[0]}</h2>
          <p>
            <Content html={lesson.why[1]} />
          </p>
        </div>
        <div className="try">
          <div className="tag">
            {lesson.project ? (
              tx('experiment.project')
            ) : (
              <>
                <Icon name="target" size={17} /> {tx('lab.izprobvay')}
              </>
            )}
          </div>
          <p>
            <Content html={lesson.try} />
          </p>
        </div>
      </section>
      <details className="more">
        <summary>
          <Icon name="code" size={19} />
          {lesson.extra[0]}
          <span className="chev">
            <Icon name="down" size={18} />
          </span>
        </summary>
        <div className="body">
          <Content html={lesson.extra[1]} />
        </div>
      </details>
      <Content html={more} />
    </div>
  );
}
export function Assessment({
  course,
  active,
  chosen,
  passed,
  choose,
}: Props & { chosen?: number; passed: boolean; choose: (i: number) => void }) {
  if (course.mode === 'lab') {
    const [question, options, answer, feedback] = course.lessons[active].q;
    return (
      <div id="check">
        <Quiz
          quiz={{ question, options, answer, feedback }}
          lab
          chosen={chosen}
          passed={passed}
          choose={choose}
        />
      </div>
    );
  }
  const { takeaways, where, quiz, slug } = course.lessons[active];
  const more = course.readMore(slug);
  return (
    <div id="recap">
      {(takeaways || where || quiz || more) && (
        <section className="recap">
          {takeaways && (
            <>
              <h2>{tx('lesson.takeaways')}</h2>
              <ul className="takeaways">
                {takeaways.map((item, i) => (
                  <li key={i}>
                    <Content html={item} />
                  </li>
                ))}
              </ul>
            </>
          )}
          {where && (
            <p className="where">
              <strong>{tx('lesson.where')}</strong> <Content html={where} />
            </p>
          )}
          <Content html={more} />
        </section>
      )}
      {quiz && <Quiz quiz={quiz} chosen={chosen} choose={choose} />}
    </div>
  );
}
export function Footer({ course, active }: Props) {
  const lab = course.mode === 'lab',
    next = course.lessons[active + 1];
  return (
    <div id="bottom" className="bottom">
      {active > 0 && (
        <button className="back" data-go={active - 1}>
          <Icon name="back" size={lab ? 16 : 18} /> {lab ? tx('lab.nazad') : tx('sim.nazad')}
        </button>
      )}
      {lab ? (
        <button className="forward" data-go={active + 1}>
          {next ? tx('lab.napred_2') + next.name : tx('lab.rezultati')} <Icon name="arrow" size={17} />
        </button>
      ) : next ? (
        <button className="forward" data-go={active + 1}>
          {tx('sim.napred', { p0: next.name })} <Icon name="arrow" />
        </button>
      ) : course.next ? (
        <button className="forward" data-act="nextModule">
          {tx('shell.next_part', { name: course.next.title })} <Icon name="arrow" size={18} />
        </button>
      ) : (
        <button className="forward" data-act="review">
          {tx('sim.rezultati')} <Icon name="arrow" size={18} />
        </button>
      )}
    </div>
  );
}
export function reviewPage(course: LabCourse, done: number[]) {
  const { lessons, final } = course,
    count = lessons.length;
  const custom = course.review?.({ lessons, done, count });
  if (custom)
    return {
      trail: custom.trail,
      body: (
        <>
          <div id="intro">
            <Content html={custom.intro} />
          </div>
          <div id="notes">
            <Content html={custom.notes} />
          </div>
          <div id="bottom" className="bottom">
            <Content html={custom.bottom} />
          </div>
        </>
      ),
    };
  const left = lessons.map((_, i) => i).filter(i => !done.includes(i)),
    all = left.length === 0;
  return {
    trail: tx('lab.rezultati_unit', { unit: course.unit }),
    body: (
      <>
        <div id="intro">
          <h1 tabIndex={-1}>{tx('lab.ot_verni_otgovora', { p0: done.length, count })}</h1>
          <p className="lead">
            {all ? tx('lab.opitay_da_obyasnish') : tx('lab.izberi_nyakoya_ot_temite_za')}
          </p>
        </div>
        <div id="notes">
          <div className="review">
            <div className="tag">{all ? tx('lab.finalen_kazus') : tx('lab.ostavat')}</div>
            {all && final ? (
              <>
                <h2>{final[0]}</h2>
                <p>{final[1]}</p>
                <details className="more">
                  <summary>
                    {tx('lab.vizh_obyasnenieto')} <Icon name="down" size={18} />
                  </summary>
                  <p>{final[2]}</p>
                </details>
              </>
            ) : (
              left.map(i => (
                <button key={i} className="nav-btn" data-go={i}>
                  <span className="nav-num">{num(i + 1)}</span>
                  {lessons[i].name}
                  <span className="nav-done">
                    <Icon name="arrow" />
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
        <div id="bottom" className="bottom">
          <button className="back" data-go={count - 1}>
            <Icon name="back" size={18} /> {tx('lab.tema', { n: count })}
          </button>
          <button className="forward" data-go={all ? 0 : left[0]}>
            {all ? tx('lab.pregovor') : tx('lab.prodalzhi')} <Icon name="arrow" size={17} />
          </button>
        </div>
      </>
    ),
  };
}
