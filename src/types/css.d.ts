import 'react';

// Diagrams pass layout values to CSS through custom properties (style={{ '--n': 4 }}).
declare module 'react' {
  interface CSSProperties {
    [property: `--${string}`]: string | number | undefined;
  }
}
