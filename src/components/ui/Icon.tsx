import { icons } from '../../engines/shared/markup.js';
import parse from 'html-react-parser';
import type { ReactElement, ReactNode } from 'react';

const paths = Object.fromEntries(
  Object.entries(icons).map(([name, markup]) => {
    const svg = parse(`<svg>${markup}</svg>`) as ReactElement<{ children: ReactNode }>;
    return [name, svg.props.children];
  }),
);

// Only the fixed SVG paths bundled with the course can enter this component.
export function Icon({ name, size = 16 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
