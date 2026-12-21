import { addExperiments, experimentFields } from '../experiments';
import models from './models';
import commandToFrame from './command-to-frame';
import rasterization from './rasterization';
import texturesUv from './textures-uv';
import parallelThreads from './parallel-threads';
import spritesFrames from './sprites-frames';
import type { CourseDefinition, LabKit } from '../types';

export default function define(kit: LabKit) {
  const { tx } = kit;
  const course: CourseDefinition = {
    topic: tx('course.topic'),
    terms: [
      ['GPU · VRAM', tx('course.terms.0.1')],
      ['Draw call', tx('course.terms.1.1')],
      ['Vertex · fragment', tx('course.terms.2.1')],
      ['Texel · UV', tx('course.terms.3.1')],
      ['Shader · SIMT', tx('course.terms.4.1')],
    ],
    refs: [
      ['MDN · WebGL tutorial', 'https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial'],
      [
        tx('course.refs.1.0'),
        'https://webgl2fundamentals.org/webgl/lessons/webgl-shaders-and-glsl.html',
      ],
      [tx('course.refs.2.0'), 'https://webgl2fundamentals.org/webgl/lessons/webgl-3d-textures.html'],
      [
        tx('course.refs.3.0'),
        'https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html',
      ],
      [
        tx('course.refs.4.0'),
        'https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices',
      ],
    ],
    final: [tx('course.final.0'), tx('course.final.1'), tx('course.final.2')],
  };
  commandToFrame(kit);
  rasterization(kit);
  texturesUv(kit);
  parallelThreads(kit);
  spritesFrames(kit);
  course.intro = addExperiments(kit, models);
  return course;
}
define.slugs = [
  'command-to-frame',
  'rasterization',
  'textures-uv',
  'parallel-threads',
  'sprites-frames',
  ...Object.keys(models),
];
define.experiments = models;
define.experimentFields = experimentFields;
