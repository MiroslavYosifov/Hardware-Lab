import { joined } from '../engines/shared/markup';
export function landscape(w: number, h: number, draw = true) {
  return (
    <svg
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      viewBox="0 0 120 68"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <rect width="120" height="68" fill={draw ? 'url(#sky)' : '#122e38'} />
      {draw ? (
        <>
          <circle cx="85" cy="24" r="11" fill="#ffe59e" />
          <path d="M0 41 25 19 51 41 66 27 89 47 108 33 120 39V68H0" fill="#567f95" />
          <path d="M13 30 25 19 36 29 28 26 23 29 21 26Z" fill="#d2e7dd" />
          <path d="M0 49 25 39 36 45 67 22 101 49 120 41V68H0" fill="#295368" />
          <path d="M53 33 67 22 83 34 71 30 65 34 62 30Z" fill="#d3eddf" />
          <path d="M0 46 36 51 57 45 78 51 120 43V68H0" fill="#1e736b" />
          <path d="M0 53H120V68H0Z" fill="#64c8b3" />
          <path d="M0 51 43 57 28 60 15 62 38 68H0M120 45 77 57 96 62 84 68H120" fill="#0c4247" />
          {joined(
            [3, 12, 17, 28, 95, 101, 110, 117].map((x, i) => (
              <path d={`M${x} ${i % 2 ? 34 : 44}l-5 14h2l-5 8h16l-5-8h2Z`} fill="#103740" />
            )),
            '',
          )}
          <path d="M49 57h22m-10 4h16m-35 3h13" stroke="#d7f0cc" strokeWidth="1.5" />
        </>
      ) : (
        <>
          <path stroke="#406171" d="M8 58h104M8 10h104M8 34h104M60 10v48M34 10v48M86 10v48" />
          <path d="M34 44 55 23 69 37 78 28 89 40" fill="none" stroke="#60828c" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}
