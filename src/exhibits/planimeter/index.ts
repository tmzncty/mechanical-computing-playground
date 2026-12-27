import { assertStableEnumerableDataTree, traceValuesEqual } from '../../core/trace';
import { lake } from './lake';

export type Point = readonly [number, number];
export const LENGTH = 10;
export const MAX_POINTS = 512;
export const MOUNTS = [2.5, 5, 7.5] as const;
export const SHAPES = {
  lake,
  field: [[2, 2], [12, 2], [12, 5], [8, 5], [8, 8], [2, 8]],
  triangle: [[2, 2], [12, 2], [7, 8]],
  crossing: [[2, 2], [12, 8], [2, 8], [12, 2]],
} as const;
export interface Path {
  vertices: readonly Point[];
  closed: boolean;
  mount: number;
}

function pose([x, y]: Point, mount: number) {
  const q = Math.sqrt(LENGTH ** 2 - y ** 2);
  const pivot = x - q;
  return {
    x, y, pivot, angle: Math.asin(y / LENGTH),
    wheelX: pivot + mount * q / LENGTH, wheelY: mount * y / LENGTH,
    // Endpoint term from integrating the pivot's normal motion.
    primitive: y * q / (2 * LENGTH),
  };
}
type Pose = ReturnType<typeof pose>;

// On a straight edge integrate ds = -(y/L) d(pivot) + mount d(angle).
// Never report an open path as area. See research/linear-planimeter.md.
function traverse(from: Pose, to: Pose, mount: number, sequence: number, closing: boolean) {
  const angleChange = to.angle - from.angle;
  const translation = -(from.y + to.y) * (to.x - from.x) / (2 * LENGTH)
    + to.primitive - from.primitive - LENGTH / 2 * angleChange;
  const rotation = mount * angleChange;
  return {
    type: closing ? 'CLOSE' : 'TRACE', sequence, from, to,
    translation, rotation, roll: translation + rotation,
  } as const;
}

function validate(path: Path) {
  const { vertices, closed, mount } = path;
  if (!MOUNTS.some(m => m === mount) || typeof closed !== 'boolean'
    || !Array.isArray(vertices) || vertices.length > MAX_POINTS || (closed && vertices.length < 3)) {
    throw new Error('Invalid planimeter settings');
  }
  for (const point of vertices) {
    if (!Array.isArray(point) || point.length !== 2) throw new Error('Invalid tracer point');
    const [x, y] = point;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 14 || y < 1 || y > 9) {
      throw new Error('Tracer outside the drawing window');
    }
  }
}

export function measure(path: Path) {
  validate(path);
  const { mount, closed } = path;
  const vertices: Point[] = path.vertices.map(([x, y]) => [x || 0, y]);
  const poses = vertices.map(point => pose(point, mount));
  const events = poses.slice(1).map((to, i) => traverse(poses[i], to, mount, i, false));
  if (closed) events.push(traverse(poses.at(-1)!, poses[0], mount, events.length, true));
  const roll = events.reduce((sum, event) => sum + event.roll, 0);
  return {
    path: { vertices, closed, mount }, events, roll, area: closed ? LENGTH * roll : null,
    current: events.at(-1)?.to ?? poses[0] ?? null,
  };
}
export type Measurement = ReturnType<typeof measure>;

export function replayMeasurement(trace: Measurement) {
  const error = 'Invalid planimeter trace';
  assertStableEnumerableDataTree(trace, error);
  const expected = measure(trace.path);
  if (!traceValuesEqual(trace, expected)) throw new Error(error);
  return expected;
}

// Cursor counts drawn edges. The closing edge is a separate operation.
export function inspect(path: Path, cursor: number) {
  validate(path);
  const end = Math.max(0, path.vertices.length - 1) + Number(path.closed);
  if (!Number.isInteger(cursor) || cursor < 0 || cursor > end) throw new Error('Invalid edge cursor');
  return measure({ ...path, vertices: path.vertices.slice(0, cursor + 1), closed: path.closed && cursor === end });
}

export function reversePath(path: Path): Path {
  validate(path);
  const vertices = [...path.vertices].reverse();
  if (path.closed) vertices.unshift(vertices.pop()!);
  return { ...path, vertices };
}
