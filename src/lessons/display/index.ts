import { addExperiments, experimentFields } from '../experiments';
import models from './models';
import frameToPanel from './frame-to-panel';
import densityDpr from './density-dpr';
import fpsHz from './fps-hz';
import vsyncVrr from './vsync-vrr';
import inputLatency from './input-latency';
import type { CourseDefinition, LabKit } from '../types';

export default function define(kit: LabKit) {
  const { tx } = kit;
  const course: CourseDefinition = {
    topic: tx('course.topic'),
    terms: [
      [tx('course.terms.0.0'), tx('course.terms.0.1')],
      ['CSS px · DPR', tx('course.terms.1.1')],
      ['FPS · Hz', tx('course.terms.2.1')],
      ['VSync · VRR', tx('course.terms.3.1')],
      ['Input lag · GtG', tx('course.terms.4.1')],
    ],
    refs: [
      [
        'MDN · Window.devicePixelRatio',
        'https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio',
      ],
      [
        'MDN · requestAnimationFrame',
        'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame',
      ],
      [
        'VESA · Adaptive-Sync',
        'https://vesa.org/featured-articles/vesa-adds-adaptive-sync-to-popular-displayport-video-standard/',
      ],
      [
        tx('course.refs.3.0'),
        'https://www.rtings.com/monitor/learn/monitor-refresh-rate-does-it-matter',
      ],
      [
        tx('course.refs.4.0'),
        'https://www.rtings.com/monitor/tests/motion/motion-blur-and-response-time',
      ],
    ],
    final: [tx('course.final.0'), tx('course.final.1'), tx('course.final.2')],
  };
  frameToPanel(kit);
  densityDpr(kit);
  fpsHz(kit);
  vsyncVrr(kit);
  inputLatency(kit);
  course.intro = addExperiments(kit, models);
  return course;
}
define.slugs = [
  'frame-to-panel',
  'density-dpr',
  'fps-hz',
  'vsync-vrr',
  'input-latency',
  ...Object.keys(models),
];
define.experiments = models;
define.experimentFields = experimentFields;
