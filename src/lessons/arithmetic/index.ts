import { initial } from './model';
import type { LabKit } from '../types';

export default function define(E: LabKit) {
  const { tx } = E;
  const groups = [tx('_.signals'), tx('_.gates'), tx('_.addition'), tx('_.words')];

  define.slugs.forEach((slug, i) => {
    const t = (key: string) => tx(slug + '.' + key);
    const group = groups[i < 3 ? 0 : i < 6 ? 1 : i < 10 ? 2 : 3];
    E.lesson(
      t('name'),
      t('title'),
      t('lead'),
      {},
      null,
      [tx('_.why'), t('why')],
      t('task'),
      [tx('_.example'), E.p(t('example'))],
      [
        t('question'),
        [t('choices.0'), t('choices.1'), t('choices.2')],
        Number(t('correct')),
        [t('reason'), t('reason'), t('reason')],
      ],
      {
        group,
      },
    );
  });

  return {
    topic: tx('course.topic'),
    intro: tx('course.intro'),
    terms: [
      ['S', tx('course.sum')],
      ['C', tx('course.carry')],
      ['FA', tx('course.fa')],
      ['V', tx('course.v')],
      ['Z', tx('course.z')],
    ],
    refs: [['Nand2Tetris · Boolean Arithmetic', 'https://www.nand2tetris.org/project02']],
    final: [tx('course.final.0'), tx('course.final.1'), tx('course.final.2')],
  };
}
define.slugs = Object.keys(initial);
define.lessonFields = [
  'name',
  'title',
  'lead',
  'why',
  'task',
  'example',
  'question',
  'choices.0',
  'choices.1',
  'choices.2',
  'correct',
  'reason',
];
