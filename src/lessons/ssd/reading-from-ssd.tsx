import { cat, joined } from '../../engines/shared/markup';
import type { LabKit } from '../types';
export default function readingFromSsd(kit: LabKit) {
  const {
    tx,
    arr,
    narrow,
    svg,
    M,
    W,
    D,
    rect,
    dot,
    line,
    txt,
    defs,
    pins,
    screw,
    pad,
    p,
    defaultQ,
    welcome,
  } = kit;
  function drive(t: number) {
    const sm = narrow.matches;
    return svg(
      620,
      238,
      tx('_.nvme_ssd_s_konektor'),
      cat(
        defs,
        rect(22, 39, 560, 159, 'url(#pcb)', '#549a88', 9, 2),
        rect(575, 50, 27, 135, '#87642f', '#b7ab82', 3),
        <g transform="translate(602 54) rotate(90)">
          {pins(0, 0, 14, 7, 5, 21)}
          {pins(105, 0, 4, 7, 5, 21)}
        </g>,
        arr(6, i =>
          line(`M565 ${70 + i * 11}H${518 - i * 3}l-24 24H411L350 ${63 + i * 9}H80`, '#448975', 1.7),
        ),
        arr(7, i => line(`M548 ${154 + i * 5}H${440 - i * 5}l-12 -12H60`, '#4a8374', 1)),
        screw(38, 118),
        pins(54, 48, 38, 7, 4, 5, '#abc3a2'),
        pins(64, 184, 30, 7, 4, 5, '#abc3a2'),
        joined(
          [62, 202].map((x, i) =>
            cat(
              rect(x, 66, 120, 105, 'url(#chip)', '#051820', 6, 2),
              txt(x + 60, 119, 'NAND', t === 2 ? M : W, sm ? 22 : 17),
              pins(x + 15, 145, 9, 7, 4, 3, '#587079'),
              dot(x + 10, 76, 2, '#9babb0'),
            ),
          ),
          '',
        ),
        arr(2, i => pins(367, 61 + i * 99, 15, 7, 3, 14)),
        rect(359, 72, 118, 92, 'url(#chip)', '#91aea8', 5, 2),
        txt(418, 125, 'FTL', t === 1 ? M : W, sm ? 24 : 20),
        rect(502, 85, 54, 67, 'url(#chip)', '#879b93', 3),
        txt(529, 125, 'I/O', W, sm ? 20 : 15),
        joined(
          [
            pad(t === 0, 570, 43, 38, 148),
            pad(t === 1, 351, 63, 134, 110),
            pad(t === 2, 54, 58, 277, 121),
            pad(t === 3, 493, 77, 70, 83),
            pad(t === 4, 570, 43, 38, 148),
          ],
          '',
        ),
        t === 1
          ? line('M593 40V24H419V62', M, 3, true)
          : t === 2
            ? line('M351 116H330', M, 3, true)
            : t === 3
              ? line('M195 180V213H531V161', M, 3, true)
              : t === 4
                ? line('M559 119H606', M, 3, true)
                : '',
        txt(47, 25, 'M.2', D, sm ? 21 : 15, 'start'),
        txt(568, 229, 'PCIe', t === 0 || t === 4 ? M : D, sm ? 21 : 15),
      ),
      'diagram',
    );
  }
  welcome(
    tx('reading-from-ssd.name'),
    tx('reading-from-ssd.title'),
    tx('reading-from-ssd.lead'),
    drive,
    [
      [
        tx('reading-from-ssd.phases.0.label'),
        tx('reading-from-ssd.phases.0.title'),
        tx('reading-from-ssd.phases.0.text'),
      ],
      [
        tx('reading-from-ssd.phases.1.label'),
        tx('reading-from-ssd.phases.1.title'),
        tx('reading-from-ssd.phases.1.text'),
      ],
      ['NAND', tx('reading-from-ssd.phases.2.title'), tx('reading-from-ssd.phases.2.text')],
      [
        tx('reading-from-ssd.phases.3.label'),
        tx('reading-from-ssd.phases.3.title'),
        tx('reading-from-ssd.phases.3.text'),
      ],
      ['RAM', tx('reading-from-ssd.phases.4.title'), tx('reading-from-ssd.phases.4.text')],
    ],
    [tx('reading-from-ssd.why.title'), tx('reading-from-ssd.why.body')],
    tx('reading-from-ssd.try'),
    [
      tx('reading-from-ssd.extra.title'),
      p(tx('reading-from-ssd.extra.body.0'), tx('reading-from-ssd.extra.body.1')),
    ],
    defaultQ(
      tx('reading-from-ssd.quiz.question'),
      [
        tx('reading-from-ssd.quiz.options.0'),
        tx('reading-from-ssd.quiz.options.1'),
        tx('reading-from-ssd.quiz.options.2'),
      ],
      0,
      tx('reading-from-ssd.quiz.feedback.0'),
      tx('reading-from-ssd.quiz.feedback.1'),
      tx('reading-from-ssd.quiz.feedback.2'),
    ),
  );
}
