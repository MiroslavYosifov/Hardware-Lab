import { useLessonEngine } from '../../hooks/useLessonEngine';
import { LessonLayout } from '../../components/layout/LessonLayout';
import { StudyPanel } from '../study/StudyPanel';
import type { Engine, Language, Layout, Navigation, Study, StudyData } from '../../types/course';
import type { ProgressStore } from '../../store/progress';
import { prepareEngine } from '../../app/open.js';

interface EngineOptions {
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
  layout: Layout;
  attach: (host: HTMLElement, options: EngineOptions) => Engine;
}

const studies = import.meta.glob<StudyData>('../../content/*/study.json', { import: 'default' });
export async function loadLesson(mod: string, language: Language): Promise<Course> {
  const [engine, data] = await Promise.all([
    prepareEngine(mod),
    studies[`../../content/${language}/study.json`](),
  ]);
  return { mod, language, data, layout: engine.layout as Layout, attach: engine.attach };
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
  const { mod, language, layout, data } = props.course;
  const { host, selection, navigation } = useLessonEngine(props);
  return (
    <div ref={host}>
      <LessonLayout navigation={navigation} layout={layout} language={language}>
        <StudyPanel selection={selection} data={data} mod={mod} language={language} />
      </LessonLayout>
    </div>
  );
}
