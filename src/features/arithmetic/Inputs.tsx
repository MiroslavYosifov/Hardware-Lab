import { Segments, Slider } from '../../components/simulation/Controls';
import { bits, operations, signed, type Inputs, type Topic } from '../../lessons/arithmetic/model';
import type { getLabels } from '../../lessons/arithmetic/labels';
interface Props {
  slug: Topic;
  values: Inputs;
  labels: ReturnType<typeof getLabels>;
  change: (key: keyof Inputs, value: number) => void;
}

export function ArithmeticInputs({ slug, values, labels, change }: Props) {
  function control(name: keyof Inputs, label: string) {
    return { name, label, value: values[name], onChange: (value: number) => change(name, value) };
  }
  function bit(name: 'a' | 'b' | 'cin', label: string) {
    return (
      <div className="row spread">
        <span className="unit">{label}</span>
        <Segments {...control(name, label)} options={['0', '1']} />
      </div>
    );
  }
  function operand(key: 'a' | 'b') {
    const width = slug === 'two-bits' ? 2 : 8;
    const n = values[key];
    const text =
      bits(n, width) + ' · ' + n + (['overflow', 'alu'].includes(slug) ? ' (' + signed(n) + ')' : '');
    return <Slider {...control(key, key.toUpperCase())} max={2 ** width - 1} text={text} />;
  }
  if (slug === 'signal' || slug === 'threshold')
    return (
      <>
        <Slider
          {...control('voltage', labels.source)}
          max={33}
          text={(values.voltage / 10).toFixed(1) + ' V'}
        />
        <div className="volt-scale">
          <i style={{ left: (values.voltage / 33) * 100 + '%' }} />
        </div>
        <div className="row spread">
          {['0 V', '0.8 V', '2.0 V', '3.3 V'].map(v => (
            <span key={v} className="unit">
              {v}
            </span>
          ))}
        </div>
      </>
    );
  if (slug === 'switch') return bit('a', 'G');
  if (['two-bits', 'byte', 'subtract', 'overflow', 'alu'].includes(slug))
    return (
      <div className="stack">
        {slug === 'alu' && <Segments {...control('op', labels.operation)} options={operations} />}
        {operand('a')}
        {operand('b')}
      </div>
    );
  return (
    <div className="row spread">
      {bit('a', 'A')}
      {bit('b', 'B')}
      {slug === 'full-adder' && bit('cin', 'Ci')}
    </div>
  );
}
