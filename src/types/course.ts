export type Language = 'bg' | 'en';
export interface LessonInfo {
  name: string;
  url: string;
  solved: boolean;
  section?: string;
}
export interface Topic {
  slug: string;
  num: string;
  lessons: LessonInfo[];
  solved: number;
}
export interface Study {
  title: string;
  theory: string;
  formula: string;
  example: string;
  task: string;
  solution: string;
  research: string;
}
export interface StudyData {
  labels: Record<string, string>;
  lessons: Record<string, Study>;
  experiment: Record<string, string>;
}
export interface Engine {
  readonly lesson: string;
  go(slug: string): void;
  destroy(): void;
  untranslated?(slug: string): string[];
}
export interface Layout {
  part?: string;
  mode: 'lab' | 'sim';
  heading: string;
  series: string;
  total: number;
}

export interface Navigation {
  active: number;
  items: { name: string; label: string; group?: string; done: boolean }[];
}
