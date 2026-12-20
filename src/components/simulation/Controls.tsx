import { Icon } from '../ui/Icon';
import { scoped } from '../../core/i18n';
const tx = scoped('ui:');
interface ControlProps {
  name: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}
export function Segments({
  name,
  label,
  value,
  onChange,
  options,
}: ControlProps & { options: string[] }) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {options.map((text, index) => (
        <button
          key={text}
          data-k={name}
          data-v={index}
          aria-pressed={value === index}
          onClick={() => onChange(index)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
export function Slider({
  name,
  label,
  value,
  onChange,
  max,
  text,
}: ControlProps & { max: number; text: string }) {
  return (
    <label className="slider">
      <span>
        {label}
        <output>{text}</output>
      </span>
      <input
        aria-label={label}
        data-range={name}
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        aria-valuetext={text}
        onChange={event => onChange(event.currentTarget.valueAsNumber)}
      />
    </label>
  );
}
interface ActionProps {
  action: string;
  icon: 'reset' | 'back' | 'pause' | 'play' | 'end';
  label: string;
  disabled?: boolean;
  onClick: () => void;
}
function Action({ action, icon, label, disabled, onClick }: ActionProps) {
  return (
    <button
      className="icon"
      data-act={action}
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name={icon} size={17} />
    </button>
  );
}
export function Reset({ onClick }: { onClick: () => void }) {
  return <Action action="reset" icon="reset" label={tx('lab.nachalni_nastroyki')} onClick={onClick} />;
}
interface PlaybackProps {
  step: number;
  last: number;
  playing: boolean;
  go: (step: number) => void;
  toggle: () => void;
}
export function Playback({ step, last, playing, go, toggle }: PlaybackProps) {
  const ended = step === last;
  const playTitle = playing
    ? tx('lab.pauza')
    : ended
      ? tx('lab.pusni_otnachalo')
      : tx('lab.avtomatichno_izpalnenie');
  return (
    <div className="playback">
      <Action
        action="rewind"
        icon="reset"
        label={tx('lab.varni_v_nachaloto')}
        disabled={!step && !playing}
        onClick={() => go(0)}
      />
      <Action
        action="prev"
        icon="back"
        label={tx('lab.predishna_stapka')}
        disabled={!step}
        onClick={() => go(step - 1)}
      />
      <Action action="play" icon={playing ? 'pause' : 'play'} label={playTitle} onClick={toggle} />
      <Action
        action="end"
        icon="end"
        label={tx('lab.kam_rezultata')}
        disabled={ended}
        onClick={() => go(last)}
      />
      <button
        className="primary"
        data-act={ended ? 'rewind' : 'next'}
        onClick={() => go(ended ? 0 : step + 1)}
      >
        {ended ? tx('lab.otnachalo') : tx('lab.napred')} <Icon name={ended ? 'reset' : 'arrow'} />
      </button>
    </div>
  );
}
