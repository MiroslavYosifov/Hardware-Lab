import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function iopsQueues(kit: LabKit) {
  const {
    tx,
    arr,
    fmt,
    range,
    stats,
    reset,
    box,
    M,
    G,
    F,
    stack,
    row,
    sbar,
    controls,
    stage,
    p,
    sel,
    track,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('iops-queues.name'),
    tx('iops-queues.title'),
    tx('iops-queues.lead'),
    { size: 4, qd: 1, us: 100 },
    () => {
      const { size, qd, us } = s,
        bytes = size * 1024,
        cap = 3500,
        raw = (qd * bytes) / us,
        mb = Math.min(cap, raw),
        iops = (mb * 1e6) / bytes,
        lat = (qd * bytes) / mb;
      return box(
        stack(
          row(
            sel(
              'size',
              [
                [4, '4 KiB'],
                [64, '64 KiB'],
                [128, '128 KiB'],
                [1024, '1 MiB'],
              ],
              tx('iops-queues.razmer_na_zayavka'),
            ),
            reset(),
          ),
          controls(
            range('qd', tx('iops-queues.zayavki_v_polet_qd'), 1, 32),
            range('us', tx('iops-queues.bazovo_vreme_za_operatsiya'), 50, 500, 10, ' µs'),
          ),
          stage(
            cat(
              sbar(tx('iops-queues.nezavarsheni_zayavki'), qd),
              <div className="numbers" style={{ '--n': '16' }}>
                {arr(32, i => (
                  <i
                    style={{
                      height: '16px',
                      borderRadius: '3px',
                      background: `${i >= qd ? F : (i * bytes) / us < cap ? M : G}`,
                    }}
                  ></i>
                ))}
              </div>,
              track(
                tx('iops-queues.prenos_tavan_3500_mb_s'),
                fmt(mb, 1) + ' MB/s',
                [[mb, 'green']],
                cap,
              ),
            ),
          ),
          stats(
            [tx('iops-queues.operatsii_s'), fmt(iops, 0)],
            [tx('iops-queues.sredno_vreme'), fmt(lat, 1) + ' µs'],
            [tx('iops-queues.izpolzvane'), fmt((100 * mb) / cap, 1) + '%', 'mint'],
          ),
        ),
        raw >= cap ? tx('iops-queues.vrazkata_e_nasitena') : tx('iops-queues.ima_myasto_za_paralelizam'),
        raw >= cap
          ? tx('iops-queues.dopalnitelnite_zayavki')
          : tx('iops-queues.pri_dostatachno_nezavisimi'),
      );
    },
    [tx('iops-queues.why.title'), tx('iops-queues.why.body')],
    tx('iops-queues.try'),
    [tx('iops-queues.extra.title'), p(tx('iops-queues.extra.body.0'), tx('iops-queues.extra.body.1'))],
    defaultQ(
      tx('iops-queues.quiz.question'),
      ['409,6 MB/s', '100 MB/s', '4096 MB/s'],
      0,
      tx('iops-queues.quiz.feedback.0'),
      tx('iops-queues.quiz.feedback.1'),
      tx('iops-queues.quiz.feedback.2'),
    ),
  );
}
