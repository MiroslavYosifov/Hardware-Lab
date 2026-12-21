import type { Language, Layout, Study, StudyData } from '../../types/course';
import type { Markup } from '../../engines/shared/markup';
import type { GuideProps } from '../../engines/lab/catalog';
import type { InitialState } from '../../engines/lab/kit';

export type Quiz = { question: string; options: string[]; answer: number; feedback: string[] };
export type Term = { name: string; def: string; ex: string; i: number };
export interface Topic {
  slug: string;
  title: string;
  name: string;
  study?: Study;
}
export interface LabTopic extends Topic {
  group: string;
  lead: string;
  why: string[];
  extra: [string, Markup];
  try: string;
  q: [string, string[], number, string[]];
  project?: boolean;
  init: InitialState;
  render?: () => Markup;
  delay?: number;
  max?: () => number;
  jump?: (step: number) => void;
  action?: (action: string) => void;
  change?: (key: string) => void;
  always?: boolean;
  keepStep?: string[];
  experiment?: Experiment;
}
export interface Experiment {
  a: number[];
  b: number[];
  surface: number[][];
  first: string;
  second: string;
  metric: string;
  equation: string;
  substitute: (a: number, b: number) => string;
  variables: (a: number, b: number) => string;
}
/** One value in a simulation step: a label, an explanation or a measured value. */
export type Cell = string | number;
/** A simulation step: [phase name, explanation, ...measured values]. */
export type Row = Cell[];
export interface Run {
  rows: Row[];
  cost: number[];
}
export interface SimTopic extends Topic {
  id: string;
  label: string;
  group: number;
  core?: string;
  assume?: string;
  theory: string;
  sample?: string;
  takeaways?: string[];
  where?: string;
  quiz?: Quiz;
  untranslated: string[];
  inputs: string[][];
  fields: string[];
  answers: string[];
  trade: string[];
  target: string;
  hint: string;
  combos: number[][];
  test?: (args: number[]) => unknown;
  model: (...values: number[]) => Run;
  visual?: ((values: number[], step: number, rows: Row[]) => Markup) | null;
  diagram?: (lesson: SimTopic, values: number[], step: number, rows: Row[], run: Run) => Markup;
}
export type RelatedLink = { href: string; kind: string; module: string; lesson: string };
export type Source = { label: string; url: string };
export interface BaseCourse {
  mod: string;
  language: Language;
  layout: Layout;
  data: StudyData;
  next?: { slug: string; title: string };
  seeAlso: (slug: string) => RelatedLink[];
  readMore: (slug: string) => Source[];
}
export interface LabCourse extends BaseCourse {
  mode: 'lab';
  unit: string;
  lessons: LabTopic[];
  topic: string;
  guide: (props: GuideProps) => Markup;
  final?: string[];
  review?: (props: { lessons: LabTopic[]; done: number[]; count: number }) => {
    trail: string;
    intro: Markup;
    notes: Markup;
    bottom: Markup;
  };
  bind: (state: Record<string, number>, playing: boolean) => void;
}
export interface SimCourse extends BaseCourse {
  mode: 'sim';
  lessons: SimTopic[];
  terms: Term[];
  sources: Source[];
}
export type Course = LabCourse | SimCourse;
export type Guide = { mode: 'guide' | 'term' | 'example' | 'review' | 'find'; index?: number };
