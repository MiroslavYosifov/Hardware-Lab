import { addExperiments, experimentFields } from '../experiments.js';
import models from './models.js';
import readingFromSsd from './reading-from-ssd.js';
import bitsPerCell from './bits-per-cell.js';
import writeErase from './write-erase.js';
import iopsQueues from './iops-queues.js';
import sustainedWrite from './sustained-write.js';

export default function define(kit) {
  const { tx } = kit;
  const course = {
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
