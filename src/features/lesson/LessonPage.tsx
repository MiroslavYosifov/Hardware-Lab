import type { ComponentType } from 'react';
import { useLessonEngine } from '../../hooks/useLessonEngine';
import { LessonLayout } from '../../components/layout/LessonLayout';
import { StudyPanel } from '../study/StudyPanel';
import type { Engine, Language, Layout, Navigation, Study, StudyData } from '../../types/course';
import type { ProgressStore } from '../../store/progress';
import { prepareEngine } from '../../app/open.js';

interface EngineOptions {
  resetSimulations: () => void;
  store: ProgressStore;
  start?: string;
  onNavigation: (state: Navigation) => void;
  study: (slug?: string, local?: Study) => void;
  onRoute: (slug: string) => void;
  onLang: () => void;
  onModule: (slug: string) => void;
}

interface Course {
  mod: string;
  language: Language;
  data: StudyData;
  simulation?: ComponentType<{ slug?: string }>;
  layout: Layout;
  attach: (host: HTMLElement, options: EngineOptions) => Engine;
}

const studies = import.meta.glob<StudyData>('../../content/*/study.json', { import: 'default' });
export async function loadLesson(mod: string, language: Language): Promise<Course> {
  const [engine, data, simulation] = await Promise.all([
    prepareEngine(mod),
    studies[`../../content/${language}/study.json`](),
    mod === 'arithmetic' ? import('../arithmetic/ArithmeticLab').then(m => m.ArithmeticLab) : undefined,
  ]);
  return { mod, language, data, simulation, layout: engine.layout as Layout, attach: engine.attach };
}
export interface LessonPageProps {
  course: Course;
  store: ProgressStore;
  lesson?: string;
  onRoute?: (slug: string, initial: boolean, engine: Engine) => void;
  onModule?: (slug: string) => void;
  onLang?: (slug: string) => void;
  onReady?: (engine: Engine) => void;
}
export function LessonPage(props: LessonPageProps) {
  const { mod, language, layout, data, simulation: Simulation } = props.course;
  const { host, selection, navigation, revision } = useLessonEngine(props);
  return (
    <div ref={host}>
      <LessonLayout
        simulation={Simulation && <Simulation key={revision} slug={selection.slug} />}
        navigation={navigation}
        layout={layout}
        language={language}
      >
        <StudyPanel selection={selection} data={data} mod={mod} language={language} />
      </LessonLayout>
    </div>
  );
}
