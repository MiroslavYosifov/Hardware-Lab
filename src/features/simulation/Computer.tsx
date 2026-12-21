import { useState, type MouseEvent } from 'react';
import { scoped } from '../../core/i18n';
import { Icon } from '../../components/ui/Icon';
import { execute, type Frame, type Program } from '../../engines/sim/machine';
import { bits, hex, ico, list, seqBits, txtrow } from '../../engines/sim/kit';
import { usePlayback } from '../../hooks/usePlayback';
import { defaultProgram, examples, machineLabels } from './programs';
import { AssemblyTasks, initialStep, type SimulationProps } from './Simulation';
import { Action, Challenge, Compare, Playback, Prediction, Trade, type StepState } from './Panels';
import type { ProgressStore } from '../../store/progress';

const tx = scoped('ui:');
export interface ComputerState extends StepState {
  source: string;
  draft: string;
  error: string;
  run: Program;
  baseline: Program;
  address: string | null;
}
function start(source: string): ComputerState {
  const baseline = execute(defaultProgram);
  try {
    return {
      ...initialStep,
      source,
      draft: source,
      error: '',
      run: execute(source),
      baseline,
      address: null,
    };
  } catch {
    return {
      ...initialStep,
      source: defaultProgram,
      draft: defaultProgram,
      error: '',
      run: baseline,
      baseline,
      address: null,
    };
  }
}
export function Computer({
  lesson,
  lessons,
  done,
  finish,
  store,
  memory,
}: SimulationProps & { store: ProgressStore; memory: Map<string, ComputerState> }) {
  const [state, setState] = useState(
    () => memory.get(lesson.slug) ?? start(store.get().code ?? defaultProgram),
  );
  const { step, run, baseline, draft, source, whole, guess, address } = state;
  const { wiring, faults } = machineLabels();
  const last = run.rows.length - 1,
    ended = step === last;
  const frame = run.rows[step],
    prior = run.rows[Math.max(0, step - 1)],
    instruction = frame.ir;
  const changed = frame.r.findIndex((v, i) => v !== prior.r[i]);
  const register =
    changed >= 0 ? changed : !instruction || instruction.w >> 12 === 0 ? 3 : (instruction.w >> 10) & 3;
  const addressText = address ?? String(frame.addr);
  const valid =
    addressText !== '' && Number.isInteger(+addressText) && +addressText >= 0 && +addressText <= 255;
  const watched = valid ? +addressText : frame.addr;
  function update(delta: Partial<ComputerState>) {
    const next = { ...state, ...delta };
    memory.set(lesson.slug, next);
    setState(next);
  }
  function move(value: number) {
    const step = Math.max(0, Math.min(last, value));
    update({ step, checked: false, guess: step ? guess : null });
  }
  const { pause, playing, toggle } = usePlayback(step, last, move, 950);
  function compile(code: string, verify = false) {
    let program: Program;
    try {
      program = execute(code, run.wire);
    } catch (error) {
      update({
        draft: code,
        error: (error as Error).message + tx('machine.predishniyat_kod_ostava'),
        checked: false,
      });
      return;
    }
    store.update(d => {
      d.code = code === defaultProgram ? null : code;
    });
    update({
      source: code,
      draft: code,
      run: program,
      step: verify ? program.rows.length - 1 : 0,
      error: '',
      guess: verify && code === source ? guess : null,
      checked: verify,
      passed: verify && program.ok,
      reason:
        program.error ||
        (program.wire
          ? tx('machine.vazstanovi_izpravnata_shema')
          : tx('machine.proveri_r1_r2_add_v_r3_i')),
    });
    if (verify && program.ok) finish();
  }
  function click(event: MouseEvent) {
    const button = (event.target as Element).closest('button');
    if (!button || button.disabled) return;
    const ds = button.dataset;
    if (ds.act === 'play') return toggle();
    pause();
    if (ds.wire !== undefined)
      return update({ run: execute(source, +ds.wire), step: 0, guess: null, checked: false });
    if (ds.program !== undefined) return compile(examples[+ds.program]);
    if (ds.phase !== undefined)
      return move(Math.floor((Math.max(1, step) - 1) / 3) * 3 + Number(ds.phase));
    if (ds.predict !== undefined) return update({ guess: ds.predict });
    switch (ds.act) {
      case 'compile':
        return compile(draft);
      case 'verify':
        return compile(draft, true);
      case 'follow':
        return update({ address: null });
      case 'nextop':
        return move(3 * (1 + Math.floor(step / 3)));
      case 'prevop':
        return move(3 * Math.floor((step - 1) / 3));
      case 'reset':
      case 'rewind':
        return move(0);
      case 'prev':
        return move(step - 1);
      case 'end':
        return move(last);
      case 'next':
        return move(ended ? 0 : step + 1);
      case 'span':
        return update({ whole: !whole });
      case 'hint':
        return update({ open: !state.open });
      case 'baseline':
        return update({ baseline: run });
    }
  }
  const values = (row: Frame) => [row.pc, row.r[register], row.ram[watched]];
  const decoder = instruction
    ? tx('machine.red_2') + instruction.i + tx('machine.adres') + frame.ip
    : tx('machine.nachalo');
  return (
    <>
      <div id="lab" onClick={click}>
        <section className="labbox">
          <div className="dark">
            <div className="labhead">
              <div className="tag">8-bit CPU · RAM 256 B</div>
              <div className="row">
                <span className="status">{tx('machine.takt_komanda', { t: step, p0: frame.k })}</span>
                <Action act="reset" icon="reset" hint={tx('machine.restartiray_protsesora')} />
              </div>
            </div>
            <div className="wiring">
              <div className="segments" role="group" aria-label={tx('machine.svarzvane_na_shemata')}>
                {wiring.map((label, i) => (
                  <button key={i} data-wire={i} aria-pressed={run.wire === i}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="wirehint">{faults[run.wire]}</div>
            </div>
            <div className="machine">
              <div>
                <div className="segments">
                  {[tx('machine.suma'), tx('machine.prenos'), tx('machine.tsikal'), 'RAM'].map(
                    (name, i) => (
                      <button key={i} data-program={i} aria-pressed={draft === examples[i]}>
                        {name}
                      </button>
                    ),
                  )}
                </div>
                <label htmlFor="asm">{tx('machine.asembler_primeri_i_sobstven')}</label>
                <textarea
                  autoCapitalize="off"
                  autoComplete="off"
                  spellCheck={false}
                  id="asm"
                  maxLength={4500}
                  value={draft}
                  onChange={event => {
                    pause();
                    update({ draft: event.target.value, error: '' });
                  }}
                />
                <div className="row spread">
                  <button data-act="compile" className="primary">
                    {tx('machine.sglobi_i_zaredi')}
                  </button>
                  <span id="dirty" className="tiny">
                    {draft !== source
                      ? state.error
                        ? tx('machine.ima_promeni')
                        : tx('machine.promeni_sglobi_otnovo')
                      : tx('machine.zaredeno')}
                  </span>
                </div>
                <div role="alert" id="asmError" className="fail">
                  {state.error || run.error}
                </div>
                <Instructions />
              </div>
              <div>
                {txtrow(tx('machine.dekoder'), decoder)}
                <div className="asmline">
                  <b>{instruction?.s ?? '—'}</b>
                  <span>
                    {instruction
                      ? hex(instruction.w, 4) + ' · ' + bits(instruction.w, 16)
                      : tx('machine.ir_prazen')}
                  </span>
                </div>
                {list([
                  ['PC ' + frame.pc, tx('machine.adres_2'), 'on'],
                  ['Z ' + frame.z, tx('machine.nula'), frame.z ? 'on' : ''],
                  ['C ' + frame.c, tx('machine.prenos_2'), frame.c ? 'warn' : ''],
                ])}
                {list(
                  frame.r.map((v, i) => [
                    v,
                    'R' + i,
                    v !== prior.r[i] ? 'on now' : i === register ? 'on' : '',
                  ]),
                )}
                {txtrow('R' + register + tx('machine.bitove'), hex(frame.r[register]))}
                {seqBits(frame.r[register])}
                {frame.chain && txtrow(tx('machine.prenosi_ot_b7_do_b0'), frame.chain)}
                <div className="ramwatch">
                  <label htmlFor="watch">{tx('machine.ram_adres')}</label>
                  <input
                    id="watch"
                    type="number"
                    min={0}
                    max={255}
                    value={addressText}
                    onChange={e => update({ address: e.target.value })}
                    onBlur={() => {
                      if (!valid) update({ address: null });
                    }}
                  />
                  <strong id="watched">{valid ? frame.ram[watched] : '—'}</strong>
                  <button className="watchbtn" data-act="follow">
                    {tx('machine.sledi_shinata')}
                  </button>
                </div>
                {txtrow('RAM[255]', frame.ram[255] + ' · ' + hex(frame.ram[255]))}
              </div>
            </div>
            <div className="path">
              {[tx('machine.izvlichane_2'), tx('machine.dekodirane_2'), tx('machine.izpalnenie')].map(
                (name, i) => (
                  <button
                    key={i}
                    data-phase={i + 1}
                    aria-current={frame.phase === i + 1 ? 'step' : undefined}
                  >
                    <span>0{i + 1}</span> {name}
                  </button>
                ),
              )}
            </div>
          </div>
          <div className="stepbody">
            <div className="msg" aria-live="polite">
              <h3>{frame.label}</h3>
              <p>{frame.reason}</p>
            </div>
            <span className="tiny">
              {step
                ? whole
                  ? tx('machine.nachalo_sega')
                  : tx('machine.predi_sled')
                : tx('machine.nachalno_sastoyanie')}
            </span>
            <Compare
              fields={['PC', 'R' + register, 'RAM[' + watched + ']']}
              previous={values(prior)}
              current={values(frame)}
              initial={[0, 0, 0]}
              step={step}
              whole={whole}
            />
            {run.halt ? (
              <Prediction
                question="RAM[255]"
                answer={run.ans}
                options={[...new Set(['0', '30', '42', run.ans])]}
                done={ended}
                step={step}
                guess={guess}
              />
            ) : (
              <p className="bad">{tx('machine.bez_uspeshno_spirane_nyama')}</p>
            )}
            <div className="row spread">
              <button className="utility" data-act="prevop" disabled={!step}>
                {tx('machine.predishna_komanda')}
              </button>
              <button className="utility" data-act="nextop" disabled={ended}>
                {tx('machine.tsyala_komanda')}
              </button>
            </div>
            <Playback step={step} last={last} playing={playing} />
          </div>
        </section>
      </div>
      <div id="notes" onClick={click}>
        <Challenge
          lesson={lesson}
          done={ended}
          solved={done.includes(lessons.indexOf(lesson))}
          state={state}
        />
        <Trade
          info={[tx('machine.kod_b'), tx('machine.taktove'), tx('machine.tsikalat_mozhe_da_sakrati')]}
          base={baseline.cost}
          current={run.cost}
          reference={
            wiring[baseline.wire] +
            ' · ' +
            baseline.rom.length +
            tx('machine.dumi_ram_255') +
            baseline.ans
          }
          live={
            wiring[run.wire] +
            ' · ' +
            run.rom.length +
            tx('machine.dumi_ram_255_2') +
            (ended ? '= ' + run.ans : tx('machine.sled_izpalnenie'))
          }
        />
        <details className="machinecode">
          <summary>
            {tx('machine.programna_pamet_dumi', { p0: run.rom.length })} <Icon name="down" size={18} />
          </summary>
          {run.rom.map((ins, i) => (
            <p key={i} className={instruction === ins ? 'good' : ''}>
              {hex(i)} · {hex(ins.w, 4)} · {ins.s}
            </p>
          ))}
        </details>
      </div>
      <div id="check">
        <AssemblyTasks lessons={lessons} lesson={lesson} done={done} />
      </div>
    </>
  );
}

// Spelled out so the content check sees every key.
const opcodes = () => [
  tx('machine.halt_stop'),
  tx('machine.load_r1_10_konstanta'),
  tx('machine.add_r3_r1_r2_suma'),
  tx('machine.store_r3_255_zapis'),
  tx('machine.sub_r3_r1_r2_razlika'),
  tx('machine.and_r3_r1_r2_bitovo_i'),
  tx('machine.xor_r3_r1_r2_izklyuchvashto'),
  tx('machine.read_r1_255_chetene'),
  tx('machine.jmp_2_prehod'),
  tx('machine.jz_7_prehod_pri_z_1'),
  tx('machine.or_r3_r1_r2_bitovo_ili'),
];
/** Reference card of the instruction set. */
function Instructions() {
  return (
    <details className="instructions">
      <summary>
        {tx('machine.instruktsii_i_kodirane')} {ico('down', 15)}
      </summary>
      <p>{tx('machine.registri_r0_r3_chisla_ot_0')}</p>
      <div>
        {opcodes().map((name, i) => (
          <p key={i}>
            <b>{bits(i, 4)}</b> · {name}
          </p>
        ))}
      </div>
      <p>{tx('machine.16_bitova_duma_kod_15_12_d')}</p>
    </details>
  );
}
