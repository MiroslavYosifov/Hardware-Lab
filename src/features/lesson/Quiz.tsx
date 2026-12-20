import { scoped } from '../../core/i18n';
import { Icon } from '../../components/ui/Icon';
import { Content } from '../../components/ui/Content';
import type { Quiz as Question } from './course';
const tx = scoped('ui:');

interface Props {
  quiz: Question;
  chosen?: number;
  passed?: boolean;
  lab?: boolean;
  choose: (answer: number) => void;
}
export function Quiz({ quiz, chosen, passed, lab, choose }: Props) {
  const correct = chosen === quiz.answer;
  const title = lab ? tx('lab.proveri_razbiraneto_si') : tx('lesson.quiz');
  const solved = lab ? tx('lab.resheno_2') : tx('lesson.solved');
  const right = lab ? tx('lab.tochno_taka') : tx('lesson.right');
  const retry = lab ? tx('lab.pomisli_pak') : tx('lesson.again');
  return (
    <section className={lab ? 'check' : 'check quiz'} aria-label={title}>
      <div className="row spread">
        <div className="tag">{(lab ? passed : correct) ? solved : title}</div>
        {lab && chosen !== undefined && (
          <button className="text-btn" data-act="again">
            {tx('lab.nov_opit')}
          </button>
        )}
      </div>
      <div className="question">
        <Content html={quiz.question} />
      </div>
      <div className="options">
        {quiz.options.map((option, i) => (
          <button
            key={i}
            data-answer={i}
            aria-pressed={i === chosen}
            className={'choice ' + (chosen === i ? (correct ? 'correct' : 'wrong') : '')}
            onClick={() => choose(i)}
          >
            <span className="letter">
              {chosen === i ? <Icon name={correct ? 'tick' : 'cross'} size={15} /> : 'ABCD'[i]}
            </span>
            <span>
              <Content html={option} />
            </span>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {chosen !== undefined && (
          <div className={(lab ? 'feedback ' : 'qfeedback ') + (correct ? '' : 'again')}>
            <strong>{correct ? right : retry}</strong> <Content html={quiz.feedback[chosen]} />
          </div>
        )}
      </div>
    </section>
  );
}
