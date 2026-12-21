import { useState, useLayoutEffect, useReducer } from 'react';
import { child } from '../../engines/shared/markup';
import { Experiment } from './Experiment';
import { usePlayback } from '../../hooks/usePlayback';
import type { LabCourse, LabTopic } from './course';

// Controls and steps are numbers. The few non-numeric values a lesson keeps
// (a log, the last action) are read only by that lesson.
type State = Record<string, number>;
const initial = (lesson: LabTopic) => structuredClone(lesson.init) as State;
export function LabBoard({
  course,
  lesson,
  memory,
}: {
  course: LabCourse;
  lesson: LabTopic;
  memory: Map<string, State>;
}) {
  const [state, setState] = useState(() => memory.get(lesson.slug) ?? initial(lesson));
  const [, resize] = useReducer(n => n + 1, 0);
  useLayoutEffect(() => {
    const media = matchMedia('(max-width:620px)');
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, []);
  // The course definitions close over a snapshot. Mutations from the model's
  // action and jump functions must stay confined to the new draft.
  function commit(draft: State) {
    memory.set(lesson.slug, draft);
    setState(draft);
  }
  function change(update: (draft: State) => void) {
    const draft = structuredClone(state);
    course.bind(draft, false);
    update(draft);
    commit(draft);
  }
  function jump(draft: State, n: number) {
    if (!lesson.max) return;
    const step = Math.max(0, Math.min(n, lesson.max()));
    if (lesson.jump) lesson.jump(step);
    else draft.step = step;
  }
  function go(step: number) {
    change(draft => jump(draft, step));
  }
  course.bind(state, false);
  const last = lesson.max?.() ?? 0;
  const { pause, playing, toggle } = usePlayback(state.step, last, go, lesson.delay ?? 1400);
  course.bind(state, playing);
  function set(key: string, value: number) {
    pause();
    if (state[key] === value && !lesson.always) return;
    change(draft => {
      draft[key] = value;
      lesson.change?.(key);
      if (!lesson.keepStep?.includes(key)) jump(draft, 0);
    });
  }
  function command({ act, k, v, step }: DOMStringMap) {
    if (act === 'play') return toggle();
    pause();
    if (k) return set(k, Number(v));
    if (step !== undefined) return go(+step);
    switch (act) {
      case 'next':
        return go(state.step + 1);
      case 'prev':
        return go(state.step - 1);
      case 'rewind':
        return go(0);
      case 'end':
        return go(last);
      case 'reset':
        return commit(initial(lesson));
      default:
        if (act) change(() => lesson.action?.(act));
    }
  }
  return (
    <div
      id="lab"
      onInput={e => {
        const field = e.target;
        if (field instanceof HTMLInputElement && field.dataset.range)
          set(field.dataset.range, field.valueAsNumber);
      }}
      onClick={e => {
        const button = (e.target as Element).closest('button');
        if (button && !button.disabled) command(button.dataset);
      }}
    >
      {lesson.experiment ? (
        <Experiment
          model={lesson.experiment}
          state={state}
          project={lesson.project ? lesson.slug : undefined}
        />
      ) : (
        child(lesson.render!())
      )}
    </div>
  );
}
