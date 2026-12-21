// Contracts between the lesson modules and the engines that run them.
import type { InitialState, LabKit, LabLesson, State } from '../engines/lab/kit';
import type { CourseDefinition } from '../engines/lab/catalog';
import type { Markup } from '../engines/shared/markup';
import type { Cell, Row, Run, SimTopic } from '../features/lesson/course';

export type {
  InitialState,
  LabKit,
  LabLesson,
  State,
  CourseDefinition,
  Markup,
  Cell,
  Row,
  Run,
  SimTopic,
};

/** One laboratory experiment: two inputs and the measured quantity. */
export interface ExperimentModel {
  a: number[];
  b: number[];
  formula: string;
  calculate: (a: number, b: number) => number;
}
export type ExperimentModels = Record<string, ExperimentModel>;

/** One lesson of a simulation module ("sim" engine). */
export interface SimLessonDef {
  id: string;
  slug: string;
  /** Steps of the simulation for the selected input options. */
  model?: (...values: number[]) => Run;
  /** Options that solve the challenge: an index per input (-1 = any) or a test. */
  answer?: number[] | ((...values: number[]) => unknown);
  visual?: (values: number[], step: number, rows: Row[]) => Markup;
  diagram?: (lesson: SimTopic, values: number[], step: number, rows: Row[], run: Run) => Markup;
}
