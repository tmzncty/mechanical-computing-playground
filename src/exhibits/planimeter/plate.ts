import type { Measurement, Point } from './index';

export const unit = 22, left = 246, baseline = 264;
const sx = (x: number) => left + unit * x;
const sy = (y: number) => baseline - unit * y;
const line = (vertices: readonly Point[]) => vertices.map(([x, y]) => sx(x) + ',' + sy(y)).join(' ');

// The interactive sheet keeps its outer SVG during pointer capture.
export function plate(frame: Measurement, guide: readonly Point[], t: (en: string, zh: string) => string) {
  const { path, current: p } = frame;
  const start = path.vertices[0];
  const ink = line(path.vertices);
  const ticks = Array.from({ length: 25 }, (_, i) =>
    `<path d="M${sx(i-10)} 282v${i % 5 ? 6 : 11}" stroke="#788b82"/>`).join('');
  return `<defs>
    <pattern id="pm-grid" x="${left}" y="${baseline}" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M22 0H0V22" fill="none" stroke="#46665f" stroke-width="1"/>
    </pattern>
    <linearGradient id="pm-brass" x2="0" y2="1">
      <stop stop-color="#fff0b2"/><stop offset=".36" stop-color="#ecc279"/>
      <stop offset=".76" stop-color="#c99349"/><stop offset="1" stop-color="#89602f"/>
    </linearGradient>
  </defs>
  <rect width="600" height="320" fill="#112d29"/>
  <rect width="600" height="320" fill="url(#pm-grid)" opacity=".55"/>
  <rect x="246" y="66" width="308" height="176" fill="#96d3ad" fill-opacity=".09" stroke="#6b9d8f" stroke-dasharray="3 4"/>
  <g fill="#c1dfcf" font-size="15" font-family="monospace">
    <text x="24" y="34">${t('LINEAR  /  L = 10', '直线式  /  L = 10')}</text>
    <text x="554" y="48" text-anchor="end">${t('1 grid = 1 × 1', '每格 1 × 1')}</text>
    <text x="24" y="310">${t('P  ·  rail', 'P  ·  导轨')}</text>
    <text x="290" y="310" text-anchor="middle">${t('W  ·  wheel', 'W  ·  量轮')}</text>
    <text x="570" y="310" text-anchor="end">${t('T  ·  tracer', 'T  ·  描针')}</text>
  </g>
  <path d="M14 264H586" stroke="#69847a" stroke-width="11"/>
  <path d="M14 264H586" stroke="#172622" stroke-width="4"/>${ticks}
  ${guide.length ? `<polygon points="${line(guide)}" fill="#a6e7c3" fill-opacity=".1" stroke="#c2d4b6" stroke-width="2" stroke-dasharray="6 6"/>` : ''}
  ${path.closed ? `<polygon points="${ink}" fill="#7cdebd" fill-opacity=".19" fill-rule="evenodd"/>` : ''}
  <polyline points="${ink}${path.closed ? ' ' + line([start]) : ''}" stroke="#91f0ce" stroke-width="4" stroke-linejoin="round" fill="none"/>
  ${start ? `<rect x="${sx(start[0])-6}" y="${sy(start[1])-6}" width="12" height="12" fill="#112d29" stroke="#edffed" stroke-width="2"/>` : ''}
  ${p ? `<g transform="translate(${sx(p.pivot)} 264)">
    <rect x="-22" y="-12" width="44" height="24" rx="5" fill="url(#pm-brass)" stroke="#151b16" stroke-width="2"/>
    <g transform="rotate(${-p.angle*180/Math.PI})">
      <rect x="0" y="-7" width="220" height="14" rx="6" fill="url(#pm-brass)" stroke="#191c13" stroke-width="2"/>
      <path d="M13 0H207" stroke="#815427" stroke-width="1.5"/>
      <g transform="translate(${unit*path.mount} 0)">
        <rect x="-7" y="-17" width="14" height="34" rx="4" fill="#202328" stroke="#ffdf96" stroke-width="2"/>
        <path d="M-4 -10h8M-4 -5h8M-4 0h8M-4 5h8M-4 10h8" stroke="#ceb278"/>
      </g>
    </g>
    <circle r="7" fill="#81562f" stroke="#ffdc89" stroke-width="2"/>
    <path d="M-4 2L4 -2" stroke="#181f18" stroke-width="2"/>
  </g>
  <g transform="translate(${sx(p.x)} ${sy(p.y)})">
    <circle r="12" fill="#12352f" stroke="#ffda82" stroke-width="4"/>
    <circle r="4" fill="#ff855d"/>
    <path d="M-18 0H-6M6 0H18M0 -18V-6M0 6V18" stroke="#ffebbf" stroke-width="1.5"/>
  </g>
  <g fill="#fff4d7" stroke="#102d29" stroke-width="4" paint-order="stroke" font-size="17" font-weight="bold">
    <text x="${sx(p.pivot)-14}" y="240">P</text>
    <text x="${sx(p.wheelX)-18}" y="${sy(p.wheelY)-19}">W</text>
    <text x="${sx(p.x)+18}" y="${sy(p.y)-10}">T</text>
  </g>` : ''}`;
}
