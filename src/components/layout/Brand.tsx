import { Icon } from '../ui/Icon';
export function Brand({ home }: { home: string }) {
  return (
    <a className="brandlink" href={home}>
      <span className="logo">
        <Icon name="chip" size={25} />
      </span>
      Hardware Lab
    </a>
  );
}
