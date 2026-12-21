import { addExperiments, experimentFields } from '../experiments';
import models from './models';
import readingFromSsd from './reading-from-ssd';
import bitsPerCell from './bits-per-cell';
import writeErase from './write-erase';
import iopsQueues from './iops-queues';
import sustainedWrite from './sustained-write';
import type { CourseDefinition, LabKit } from '../types';

export default function define(kit: LabKit) {
  const { tx } = kit;
  const course: CourseDefinition = {
    topic: tx('course.topic'),
    terms: [
      ['M.2 · PCIe · NVMe', tx('course.terms.0.1')],
      [tx('course.terms.1.0'), tx('course.terms.1.1')],
      ['FTL · Flash Translation Layer', tx('course.terms.2.1')],
      ['IOPS · QD', tx('course.terms.3.1')],
      ['WAF · Write amplification factor', tx('course.terms.4.1')],
      [tx('course.terms.5.0'), tx('course.terms.5.1')],
    ],
    refs: [
      [
        'Operating Systems: Three Easy Pieces · Flash-based SSDs',
        'https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf',
      ],
      [
        'Kingston · Flash Memory Guide',
        'https://media.kingston.com/pdfs/MKF-283.3-Flash-Memory-Guide_EN.pdf',
      ],
      [tx('course.refs.2.0'), 'https://spdk.io/doc/nvme_spec.html'],
    ],
    final: [tx('course.final.0'), tx('course.final.1'), tx('course.final.2')],
  };
  readingFromSsd(kit);
  bitsPerCell(kit);
  writeErase(kit);
  iopsQueues(kit);
  sustainedWrite(kit);
  course.intro = addExperiments(kit, models);
  return course;
}
define.slugs = [
  'reading-from-ssd',
  'bits-per-cell',
  'write-erase',
  'iops-queues',
  'sustained-write',
  ...Object.keys(models),
];
define.experiments = models;
define.experimentFields = experimentFields;
