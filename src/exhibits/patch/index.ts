import { assertStableEnumerableDataTree, traceValuesEqual } from '../../core/trace';

export const STEPS = 240, LIMIT = 8;
export const SOURCES = ['X', 'Y', 'S', 'F', '1'] as const;
export const INPUTS = ['dx', 'dy', 'a', 'b'] as const;
export const GAINS = [-1, -0.5, 0.5, 1] as const;
export const WAVES = ['cos', 'sin', 'triangle'] as const;
export type Source = typeof SOURCES[number];
export type Input = typeof INPUTS[number];
type Gain = typeof GAINS[number];
export type Cable = { source: Source; gain: Gain };
export interface Patch {
  leads: Record<Input, Cable | null>;
  x0: number;
  y0: number;
  wave: typeof WAVES[number];
}

export const PATCHES = {
  circle: {
    x0: 1, y0: 0, wave: 'cos',
    leads: { dx: {source:'Y', gain:-1}, dy:{source:'X', gain:1}, a:null, b:null },
  },
  damped: {
    x0: 1, y0: 0, wave: 'cos',
    leads: { dx:{source:'S', gain:1}, dy:{source:'X', gain:1}, a:{source:'Y', gain:-1}, b:{source:'X', gain:-0.5} },
  },
  driven: {
    x0: 0, y0: 0, wave: 'cos',
    leads: { dx:{source:'F', gain:1}, dy:{source:'X', gain:1}, a:null, b:null },
  },
  blank: { x0: 0, y0: 0, wave:'cos', leads:{dx:null, dy:null, a:null, b:null} },
} as const satisfies Record<string, Patch>;

function validate(patch: Patch) {
  if (!WAVES.includes(patch.wave) || ![patch.x0, patch.y0].every(n => [-1, 0, 1].includes(n))) {
    throw new Error('Invalid initial values or function');
  }
  for (const port of INPUTS) {
    const cable = patch.leads[port];
    if (cable === null) continue;
    if (!cable || !SOURCES.includes(cable.source) || !GAINS.includes(cable.gain)) throw new Error('Invalid cable');
    if ((port === 'a' || port === 'b') && cable.source === 'S') throw new Error('Algebraic loop');
  }
}

export function connect(patch: Patch, port: Input, cable: Cable | null): Patch {
  if (!INPUTS.includes(port)) throw new Error('Invalid destination');
  const next = { ...patch, leads: { ...patch.leads, [port]: cable && { ...cable } } };
  validate(next);
  return next;
}

// Retain the adder and its A lead when B is open. The circle preset
// bypasses the adder and would give a different wiring diagram.
export function feedbackPatch(connected: boolean): Patch {
  return connect(PATCHES.damped, 'b', connected ? PATCHES.damped.leads.b : null);
}

function read(patch: Patch, t: number, x: number, y: number) {
  const f = patch.wave === 'cos' ? Math.cos(t) : patch.wave === 'sin' ? Math.sin(t)
    : 2 / Math.PI * Math.asin(Math.sin(t));
  const values = { X: x, Y: y, F: f, '1': 1, S: 0 };
  const input = (c: Cable | null) => c ? (values[c.source] * c.gain || 0) : 0;
  const a = input(patch.leads.a), b = input(patch.leads.b);
  values.S = a + b;
  return { t, x, y, f, a, b, sum: values.S, dx: input(patch.leads.dx), dy: input(patch.leads.dy) };
}

// Both integrators see the same trial state at each Runge–Kutta stage.
export function runPatch(settings: Patch) {
  validate(settings);
  const patch = structuredClone(settings);
  const h = 2*Math.PI / STEPS;
  const initial = read(patch, 0, patch.x0, patch.y0);
  let previous = initial;
  const events = [];
  for (let i = 0; i < STEPS; i++) {
    const { x, y, t } = previous;
    const trial = (k: typeof initial, scale: number) => read(patch, t+scale, x+scale*k.dx, y+scale*k.dy);
    const k2 = trial(previous, h/2), k3 = trial(k2, h/2), k4 = trial(k3, h);
    const step = (key: 'dx' | 'dy') => h/6 * (previous[key] + 2*k2[key] + 2*k3[key] + k4[key]);
    const deltaX = step('dx'), deltaY = step('dy');
    const state = read(patch, (i+1)*h, x+deltaX, y+deltaY);
    const exceeded = Math.max(Math.abs(state.x), Math.abs(state.y)) > LIMIT;
    events.push({ index:i+1, deltaX, deltaY, state, exceeded });
    previous = state;
    if (exceeded) break;
  }
  return { patch, initial, events };
}
export type Run = ReturnType<typeof runPatch>;

export function patchFrame(run: Run, cursor: number) {
  if (!Number.isInteger(cursor) || cursor < 0 || cursor > run.events.length) throw new Error('Invalid time cursor');
  const event = run.events[cursor - 1];
  const points = [run.initial, ...run.events.slice(0, cursor).map(e => e.state)];
  return { current: points[cursor], points, event };
}

export function replayPatch(run: Run) {
  assertStableEnumerableDataTree(run, 'Unstable patch trace');
  const expected = runPatch(run.patch);
  if (!traceValuesEqual(expected, run)) throw new Error('Invalid patch trace');
  return expected;
}
