import { assertStableEnumerableDataTree, traceValuesEqual } from '../../core/trace';

// UCRL-1717, Fig. 19 gives the nominal setup. Relative gains are teaching
// controls, not measurements. The run always stops at the same drive setting.
export const CIRCLE_CASES = [
  { id: 'matched', a: 1, b: 1 },
  { id: 'unequal', a: 0.8, b: 1.25 },
  { id: 'slow', a: 0.9, b: 0.9 },
] as const;
export type CircleCase = typeof CIRCLE_CASES[number]['id'];
export const INTERVALS = 120;
const h = 2 * Math.PI / INTERVALS;
const amplitude = 40;

// Fig. 9 and §3A: one input turn translates the disc by 1/30 inch.
// This records the nominal local contact, before the drive sign and P gains.
function contact(turns: number) {
  return { turns, offsetInches: turns / 30, ratio: turns / 50 };
}

function reading(index: number, u: number, v: number, a: number, b: number) {
  return {
    index, x: index * h, drive: 50 * (index * h),
    u, v, du: v === 0 ? 0 : -a * v, dv: b * u,
    first: contact(v), second: contact(u),
    radius: Math.hypot(u, v), gap: Math.hypot(u - amplitude, v),
  };
}
export type Reading = ReturnType<typeof reading>;

export function circleTrace(id: string) {
  const setup = CIRCLE_CASES.find(entry => entry.id === id);
  if (!setup) throw new Error('Unknown circle test');
  const { a, b } = setup;
  const initial = reading(0, amplitude, 0, a, b);
  const omega = Math.sqrt(a * b);
  // A = [[0,-a],[b,0]], A² = -ab I. Apply exp(hA) to BOTH old outputs.
  // Holding the inputs fixed for one step would introduce spurious radial drift.
  const c = Math.cos(omega * h);
  const s = Math.sin(omega * h) / omega;
  let previous = initial;
  const events = Array.from({ length: INTERVALS }, (_, sequence) => {
    const { u, v, du, dv } = previous;
    const pen = reading(sequence + 1, c * u + s * du, c * v + s * dv, a, b);
    previous = pen;
    return {
      type: 'COUPLED_ADVANCE' as const, sequence, claim: 'P/M' as const,
      deltaU: pen.u - u, deltaV: pen.v - v, pen,
    };
  });
  return { setup: { ...setup }, initial, events, final: { ...previous } };
}

export function replayCircle(trace: ReturnType<typeof circleTrace>) {
  const message = 'Invalid circle trace';
  assertStableEnumerableDataTree(trace, message);
  const setup = Object.getOwnPropertyDescriptor(trace, 'setup')?.value;
  const id = setup && Object.getOwnPropertyDescriptor(setup, 'id')?.value;
  const expected = circleTrace(id);
  if (!traceValuesEqual(trace, expected)) throw new Error(message);
  return expected.final;
}

export function circleFrame(id: CircleCase, cursor: number) {
  if (!Number.isInteger(cursor) || cursor < 0 || cursor > INTERVALS) {
    throw new Error('Invalid circle cursor');
  }
  const { setup, initial, events } = circleTrace(id);
  const applied = events.slice(0, cursor);
  const points = [initial, ...applied.map(event => event.pen)];
  const radii = points.map(point => point.radius);
  return {
    setup, points, current: points[cursor], applied,
    minRadius: Math.min(...radii), maxRadius: Math.max(...radii),
  };
}
