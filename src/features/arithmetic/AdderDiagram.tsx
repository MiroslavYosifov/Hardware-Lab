import type { AdderStage } from '../../lessons/arithmetic/model';
import { M, B, W, G, N } from '../../engines/shared/drawing.js';

type Point = { x: number; y: number };
const color = (value: number) => (value ? M : B);
function Signal({ x, y, name, value }: Point & { name: string; value: number }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={color(value)}
      fontFamily="ui-monospace,Consolas,monospace"
      fontSize="18"
      fontWeight="550"
    >
      {name}={value}
    </text>
  );
}
function Wire({
  path,
  value,
  active,
  junction,
}: {
  path: string;
  value: number;
  active?: boolean;
  junction?: [number, number];
}) {
  return (
    <>
      <path
        d={path}
        stroke={color(value)}
        strokeWidth={active ? 4 : 2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {junction && <circle cx={junction[0]} cy={junction[1]} r="4" fill={color(value)} />}
    </>
  );
}
function Gate({ x, y, name, active }: Point & { name: 'AND' | 'OR' | 'XOR'; active: boolean }) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width="62"
        height="38"
        rx="7"
        fill={N}
        stroke={active ? G : W}
        strokeWidth={active ? 3 : 1}
      />
      <text
        x={x + 31}
        y={y + 25}
        textAnchor="middle"
        fill={active ? G : W}
        fontFamily="ui-monospace,Consolas,monospace"
        fontSize="18"
        fontWeight="550"
      >
        {name}
      </text>
    </>
  );
}

// Fan-out has a junction dot. A crossing without a dot is not connected.
export function AdderDiagram({
  stage,
  step,
  title,
}: {
  stage: AdderStage;
  step: number;
  title: string;
}) {
  const { a, b, p, g } = stage;
  const full = 'cin' in stage;
  return (
    <svg
      className="adder-map"
      role="img"
      aria-label={title}
      viewBox={full ? '0 0 468 184' : '0 0 270 184'}
      width="100%"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Signal x={26} y={35} name="A" value={a} />
      <Signal x={26} y={59} name="B" value={b} />
      <Wire path="M47 29H100 M62 29V131H100" value={a} junction={[62, 29]} />
      <Wire path="M47 53H100 M82 53V155H100" value={b} junction={[82, 53]} />
      <Gate x={100} y={22} name="XOR" active={step === 0} />
      <Gate x={100} y={124} name="AND" active={step === 1} />
      {full ? (
        <FullAdderOutputs stage={stage} step={step} />
      ) : (
        <>
          <Wire path="M162 41H212" value={p} active={step === 0} />
          <Signal x={238} y={47} name="S" value={p} />
          <Wire path="M162 143H212" value={g} active={step === 1} />
          <Signal x={238} y={149} name="C" value={g} />
        </>
      )}
    </svg>
  );
}
function FullAdderOutputs({
  stage,
  step,
}: {
  stage: Extract<AdderStage, { cin: number }>;
  step: number;
}) {
  const { p, cin, sum, g, h, carry } = stage;
  return (
    <>
      <Wire
        path="M162 41H206V29H250 M206 41V92H250"
        value={p}
        active={step === 0}
        junction={[206, 41]}
      />
      <Signal x={184} y={28} name="P" value={p} />
      <Signal x={164} y={81} name="Ci" value={cin} />
      <Wire path="M192 75H230V53H250 M230 75V116H250" value={cin} junction={[230, 75]} />
      <Gate x={250} y={22} name="XOR" active={step === 2} />
      <Gate x={250} y={85} name="AND" active={step === 3} />
      <Wire path="M312 41H412" value={sum} active={step === 2} />
      <Signal x={438} y={47} name="S" value={sum} />
      <Wire path="M162 143H334V140H346" value={g} active={step === 1} />
      <Signal x={203} y={166} name="G" value={g} />
      <Wire path="M312 104H325V116H346" value={h} active={step === 3} />
      <Signal x={336} y={91} name="H" value={h} />
      <Gate x={346} y={109} name="OR" active={step === 4} />
      <Wire path="M408 128H421" value={carry} active={step === 4} />
      <Signal x={444} y={134} name="C" value={carry} />
    </>
  );
}
