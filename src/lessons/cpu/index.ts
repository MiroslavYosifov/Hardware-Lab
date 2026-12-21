import { addExperiments, experimentFields } from '../experiments';
import models from './models';
import insideTheCore from './inside-the-core';
import pipeline from './pipeline';
import branchPrediction from './branch-prediction';
import cacheOrganization from './cache-organization';
import twoCores from './two-cores';
import type { CourseDefinition, LabKit } from '../types';

export default function define(kit: LabKit) {
  const { tx } = kit;
  const course: CourseDefinition = {
    topic: tx('course.topic'),
    terms: [
      [tx('course.terms.0.0'), tx('course.terms.0.1')],
      [tx('course.terms.1.0'), tx('course.terms.1.1')],
      [tx('course.terms.2.0'), tx('course.terms.2.1')],
      ['IPC · CPI', tx('course.terms.3.1')],
      [tx('course.terms.4.0'), tx('course.terms.4.1')],
    ],
    refs: [
      ['MIT · Pipelining the Beta', 'https://computationstructures.org/lectures/pbeta/pbeta.html'],
      [tx('course.refs.1.0'), 'https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html'],
      [
        'MDN · Atomics.add',
        'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/add',
      ],
    ],
    final: [tx('course.final.0'), tx('course.final.1'), tx('course.final.2')],
  };
  insideTheCore(kit);
  pipeline(kit);
  branchPrediction(kit);
  cacheOrganization(kit);
  twoCores(kit);
  course.intro = addExperiments(kit, models);
  return course;
}
define.slugs = [
  'inside-the-core',
  'pipeline',
  'branch-prediction',
  'cache-organization',
  'two-cores',
  ...Object.keys(models),
];
define.experiments = models;
define.experimentFields = experimentFields;
