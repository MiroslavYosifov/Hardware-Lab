import { addExperiments, experimentFields } from '../experiments';
import models from './models';
import insideDram from './inside-dram';
import rowsBanks from './rows-banks';
import ddrTimings from './ddr-timings';
import bytesInJs from './bytes-in-js';
import memoryPeak from './memory-peak';
import type { CourseDefinition, LabKit } from '../types';

export default function define(kit: LabKit) {
  const { tx } = kit;
  const course: CourseDefinition = {
    topic: tx('course.topic'),
    terms: [
      ['DRAM', tx('course.terms.0.1')],
      [tx('course.terms.1.0'), tx('course.terms.1.1')],
      [tx('course.terms.2.0'), tx('course.terms.2.1')],
      ['DDR · MT/s', tx('course.terms.3.1')],
      [tx('course.terms.4.0'), tx('course.terms.4.1')],
    ],
    refs: [
      [tx('course.refs.0.0'), 'https://www.cs.cmu.edu/~gpekhime/Papers/chang_sigmetrics16.pdf'],
      [
        tx('course.refs.1.0'),
        'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays',
      ],
      [tx('course.refs.2.0'), 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf'],
    ],
    final: [tx('course.final.0'), tx('course.final.1'), tx('course.final.2')],
  };
  insideDram(kit);
  rowsBanks(kit);
  ddrTimings(kit);
  bytesInJs(kit);
  memoryPeak(kit);
  course.intro = addExperiments(kit, models);
  return course;
}
define.slugs = [
  'inside-dram',
  'rows-banks',
  'ddr-timings',
  'bytes-in-js',
  'memory-peak',
  ...Object.keys(models),
];
define.experiments = models;
define.experimentFields = experimentFields;
