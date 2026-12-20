import { useLayoutEffect, useRef, useState } from 'react';
import type { Engine, Navigation, Study } from '../types/course';
import type { StudySelection } from '../features/study/StudyPanel';
import type { LessonPageProps } from '../features/lesson/LessonPage';

// The two simulation engines are imperative. Give each mounted course one
// lifetime and let route changes select lessons without resetting its timers.
export function useLessonEngine(props: LessonPageProps) {
  const { course, store, lesson } = props;
  const host = useRef<HTMLDivElement>(null);
  const active = useRef<Engine | null>(null);
  const [selection, setSelection] = useState<StudySelection>({});
  const [navigation, setNavigation] = useState<Navigation>({ items: [], active: 0 });
  const [revision, setRevision] = useState(0);
  const callbacks = useRef(props);
  useLayoutEffect(() => {
    callbacks.current = props;
  });

  useLayoutEffect(() => {
    const report = (slug: string, initial: boolean) => {
      queueMicrotask(() => {
        if (active.current === engine && engine.lesson === slug)
          callbacks.current.onRoute?.(slug, initial, engine);
      });
    };
    let initializing = true;
    const engine: Engine = course.attach(host.current!, {
      store,
      start: callbacks.current.lesson,
      resetSimulations: () => setRevision(value => value + 1),
      onNavigation: setNavigation,
      study: (slug?: string, local?: Study) => setSelection({ slug, local }),
      onRoute: (slug: string) => {
        if (!initializing) report(slug, false);
      },
      onLang: () => callbacks.current.onLang?.(engine.lesson),
      onModule: (slug: string) => callbacks.current.onModule?.(slug),
    });
    initializing = false;
    active.current = engine;
    callbacks.current.onReady?.(engine);
    report(engine.lesson, true);
    return () => {
      active.current = null;
      engine.destroy();
    };
  }, [course, store]);

  useLayoutEffect(() => {
    if (lesson && active.current && lesson !== active.current.lesson) active.current.go(lesson);
  }, [lesson]);
  return { host, selection, navigation, revision };
}
