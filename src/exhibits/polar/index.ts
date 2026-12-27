import { assertStableEnumerableDataTree, traceValuesEqual } from '../../core/trace';

export const STOPS = 120;
export const POLE_ARM = 5, TRACER_ARM = 4;
export const SETUPS = {
  outside: { center: 5, radius: 3 },
  inside: { center: 0, radius: 3 },
  neutral: { center: 0, radius: 5 },
} as const;
export interface PolarSettings {
  setup: keyof typeof SETUPS;
  direction: 1 | -1;
  mount: 1 | 2 | 3;
}

// O=(0,0). H is one continuous branch of the intersection of the
// pole-arm circle and the tracer-arm circle centered at T.
function pose(settings: PolarSettings, t: number) {
  const { center, radius } = SETUPS[settings.setup];
  const a = POLE_ARM, l = TRACER_ARM;
  const x = center + radius * Math.cos(t), y = radius * Math.sin(t);
  const dx = -y, dy = x - center;
  const r = Math.hypot(x, y);
  if (!(Math.abs(a - l) < r && r < a + l)) throw new Error('Unreachable or singular linkage');
  const along = (a*a + r*r - l*l) / (2*r);
  const height = Math.sqrt(a*a - along*along);
  const hx = (along*x - height*y) / r, hy = (along*y + height*x) / r;
  const ux = (x - hx) / l, uy = (y - hy) / l;
  // Differentiate |T-H|² = l², with H' = beta' (-hy, hx).
  const betaRate = (ux*dx + uy*dy) / (hx*uy - hy*ux);
  const hingeNormal = (ux*hx + uy*hy) * betaRate;
  const phiRate = (ux*dy - uy*dx - hingeNormal) / l;
  return {
    x, y, hx, hy, wx: hx + settings.mount*ux, wy: hy + settings.mount*uy,
    betaRate, phiRate, rate: hingeNormal + settings.mount * phiRate,
  };
}

export function polarRun(settings: PolarSettings, cursor = STOPS) {
  const { setup, direction, mount } = settings;
  if (typeof setup !== 'string' || !Object.hasOwn(SETUPS, setup)
    || ![1, -1].includes(direction) || ![1, 2, 3].includes(mount)
    || !Number.isInteger(cursor) || cursor < 0 || cursor > STOPS) {
    throw new Error('Invalid polar settings');
  }
  const tau = Math.PI * 2;
  const h = direction * tau / STOPS;
  const initial = pose(settings, 0);
  let previous = initial;
  let roll = 0, beta = 0, phi = 0;
  const events = Array.from({length: cursor}, (_, index) => {
    const mid = pose(settings, (index + 0.5)*h);
    const end = pose(settings, (index + 1)*h);
    const integrate = (key: 'rate' | 'betaRate' | 'phiRate') =>
      h / 6 * (previous[key] + 4*mid[key] + end[key]);
    const delta = integrate('rate');
    roll += delta;
    beta += integrate('betaRate');
    phi += integrate('phiRate');
    previous = end;
    return { index: index + 1, delta, roll, beta, phi, pose: end };
  });
  const raw = TRACER_ARM * roll;
  // Only closed circuits admit integer windings. No exact target area or
  // inside/outside flag participates in measuring the wheel travel.
  const correction = cursor < STOPS ? null : Math.PI * (
    POLE_ARM ** 2 * Math.round(beta / tau)
    + TRACER_ARM * (TRACER_ARM - 2*mount) * Math.round(phi / tau)
  );
  return {
    settings: { setup, direction, mount }, cursor, initial, events, current: previous,
    roll, raw, beta, phi, correction, area: correction === null ? null : raw + correction,
    neutralRadius: Math.sqrt(POLE_ARM ** 2 + TRACER_ARM * (TRACER_ARM - 2*mount)),
  };
}

export function replayPolar(trace: ReturnType<typeof polarRun>) {
  assertStableEnumerableDataTree(trace, 'Unstable polar trace');
  const result = polarRun(trace.settings, trace.cursor);
  if (!traceValuesEqual(trace, result)) throw new Error('Invalid polar trace');
  return result;
}
