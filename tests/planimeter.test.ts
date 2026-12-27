import { describe, expect, it } from 'vitest';
import {
  LENGTH, MAX_POINTS, MOUNTS, SHAPES, inspect, measure, replayMeasurement, reversePath,
  type Measurement, type Path, type Point,
} from '../src/exhibits/planimeter';

const field = { vertices: SHAPES.field, closed: true, mount: 5 };

describe('linear planimeter', () => {
  it('keeps an empty sheet and open strokes distinct from zero area', () => {
    for (const vertices of [[], [[0, 1]], [[1, 1], [2, 3], [1, 1]]] as Point[][]) {
      const result = measure({ ...field, closed: false, vertices });
      expect(result.area).toBeNull();
      expect(result.current?.x ?? null).toBe(vertices.at(-1)?.[0] ?? null);
    }
  });

  it('separates the signed reading from distance traveled and waits for closure', () => {
    const first = inspect(field, 1);
    expect(first.events[0]).toMatchObject({ translation: -2, rotation: 0, roll: -2 });
    expect(first.area).toBeNull();
    expect(inspect(field, 5).area).toBeNull();
    const last = inspect(field, 6);
    expect(last.events.at(-1)?.type).toBe('CLOSE');
    expect(last.current).toEqual(first.events[0].from);
    expect(last.roll).toBeCloseTo(4.8, 12);
    expect(last.area).toBeCloseTo(48, 12);
  });

  it.each(MOUNTS)('keeps a rigid arm and rolling axis at %s', mount => {
    const trace = measure({ ...field, mount });
    for (const { from, to, rotation, translation, roll } of trace.events) {
      expect(Math.hypot(to.x - to.pivot, to.y)).toBeCloseTo(LENGTH, 12);
      expect(Math.hypot(to.wheelX - to.pivot, to.wheelY)).toBeCloseTo(mount, 12);
      expect(rotation).toBeCloseTo(mount * (to.angle - from.angle), 12);
      expect(translation + rotation).toBe(roll);
    }
    expect(trace.area).toBeCloseTo(48, 11);
    expect(measure(reversePath({ ...field, mount })).area).toBeCloseTo(-48, 11);
    expect(measure({ ...field, mount, vertices: SHAPES.triangle }).area).toBeCloseTo(30, 11);
    expect(measure({ ...field, mount, vertices: SHAPES.crossing }).area).toBeCloseTo(0, 11);
  });

  it('shows the change of mount before closure', () => {
    const a = inspect({ ...field, mount: 2.5 }, 2);
    const b = inspect({ ...field, mount: 7.5 }, 2);
    expect(b.roll - a.roll).toBeCloseTo(5 * (Math.asin(0.5) - Math.asin(0.2)), 11);
  });

  it('agrees with independent midpoint quadrature of the local wheel movement', () => {
    const vertices: Point[] = [[1, 1], [14, 9], [0, 7]];
    for (const mount of MOUNTS) {
      for (const { from, to, roll } of measure({ ...field, vertices, mount }).events) {
        let sum = 0;
        const n = 20000, dx = (to.x - from.x) / n, dy = (to.y - from.y) / n;
        for (let i = 0; i < n; i++) {
          const y = from.y + (i + 0.5) * dy;
          const q = Math.sqrt(100 - y * y);
          sum += -y / 10 * (dx + y / q * dy) + mount * dy / q;
        }
        expect(roll).toBeCloseTo(sum, 6);
      }
    }
  });

  it('matches shoelace independently on long self-crossing and repeated paths', () => {
    const vertices: Point[] = Array.from({ length: MAX_POINTS }, (_, i) => [(i * 7 % 137) / 10, 1 + (i * i % 81) / 10]);
    const area = vertices.reduce((sum, [x, y], i) => {
      const [a, b] = vertices[(i + 1) % vertices.length];
      return sum + (x * b - y * a) / 2;
    }, 0);
    const trace = measure({ ...field, vertices });
    expect(trace.area).toBeCloseTo(area, 9);
    expect(replayMeasurement(JSON.parse(JSON.stringify(trace)))).toEqual(trace);
    expect(measure({ ...field, vertices: [...SHAPES.field, ...SHAPES.field] }).area).toBeCloseTo(96, 10);
  });

  it('rejects unreachable controls, sparse paths and invalid cursors', () => {
    for (const vertices of [[], [[0, 1], [2, 2]], new Array(3), new Array(MAX_POINTS + 1).fill([1, 2]),
      ...[[1, 10], [NaN, 3], [15, 3], [0, -1], [Infinity, 2]].map(p => [...field.vertices, p])]) {
      expect(() => measure({ ...field, vertices } as Path)).toThrow();
    }
    expect(() => measure({ ...field, mount: 4 })).toThrow();
    for (const cursor of [-1, 7, NaN, 1.5]) expect(() => inspect(field, cursor)).toThrow();
  });

  it('recomputes the path and rejects tampered poses, settings, events and totals', () => {
    const changes: ((t: Measurement) => void)[] = [
      t => { t.area = 0; }, t => { t.path.mount = 7.5; }, t => { t.path.vertices.pop(); },
      t => { t.events.reverse(); }, t => { t.events[0].from.wheelX = 100; },
      t => { Object.assign(t, { extra: undefined }); },
      t => { Object.defineProperty(t, 'roll', { get: () => 4.8 }); },
    ];
    for (const change of changes) {
      const t = measure(field);
      change(t);
      expect(() => replayMeasurement(t)).toThrow();
    }
  });
});

describe('illustrated shoreline', () => {
  const path = { ...field, vertices: SHAPES.lake };

  it('keeps the area blank until the last segment and replays the lake', () => {
    const edges = path.vertices.length;
    expect(edges).toBe(50);
    expect(inspect(path, edges - 1).area).toBeNull();
    const closed = inspect(path, edges);
    expect(closed.events.at(-1)?.type).toBe('CLOSE');
    expect(replayMeasurement(JSON.parse(JSON.stringify(closed)))).toEqual(closed);
  });

  it.each(MOUNTS)('matches the signed polygon area at mount %s', mount => {
    const polygon = path.vertices.reduce((total, [x, y], i, points) => {
      const [a, b] = points[(i + 1) % points.length];
      return total + (x * b - y * a) / 2;
    }, 0);
    expect(polygon).toBeCloseTo(43.310376, 10);
    expect(measure({ ...path, mount }).area).toBeCloseTo(polygon, 10);
    expect(measure(reversePath({ ...path, mount })).area).toBeCloseTo(-polygon, 10);
  });
});
