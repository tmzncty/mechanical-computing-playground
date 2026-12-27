import { describe, expect, it } from 'vitest';
import { CIRCLE_CASES, INTERVALS, circleFrame, circleTrace, replayCircle } from '../src/exhibits/circle-test';

describe('UCRL circle test · ideal coupled outputs', () => {
  it('distinguishes the two integrands from the plot settings at the origin of the drive', () => {
    const frame = circleFrame('matched', 0);
    expect(frame.applied).toEqual([]);
    expect(frame.points).toHaveLength(1);
    expect(frame.current).toMatchObject({ u: 40, v: 0, dv: 40, radius: 40, drive: 0, gap: 0 });
    expect(Math.abs(frame.current.du)).toBe(0);
  });

  it('exchanges the counter inputs and reverses the local wheel across the center', () => {
    const { initial, events } = circleTrace('matched');
    expect(initial.first).toEqual({ turns: 0, offsetInches: 0, ratio: 0 });
    expect(initial.second).toEqual({ turns: 40, offsetInches: 4 / 3, ratio: 0.8 });
    const top = events[INTERVALS / 4 - 1].pen;
    expect(top.first.offsetInches).toBeCloseTo(4 / 3, 11);
    expect(top.first.ratio).toBeCloseTo(0.8, 11);
    expect(top.du).toBeCloseTo(-40, 11);
    expect(top.second.ratio).toBeCloseTo(0, 11);
    expect(events[INTERVALS / 4 - 2].pen.second.ratio).toBeGreaterThan(0);
    expect(events[INTERVALS / 4].pen.second.ratio).toBeLessThan(0);
  });

  it('passes all four independent landmarks in the right order', () => {
    const { events } = circleTrace('matched');
    [[0, 40], [-40, 0], [0, -40], [40, 0]].forEach(([u, v], i) => {
      const point = events[(i + 1) * INTERVALS / 4 - 1].pen;
      expect(point.u).toBeCloseTo(u, 10);
      expect(point.v).toBeCloseTo(v, 10);
      expect(point.drive).toBeCloseTo(25 * Math.PI * (i + 1), 10);
    });
  });

  it.each(CIRCLE_CASES)('checks $id against the independent global solution at every mark', ({ id, a, b }) => {
    const trace = circleTrace(id);
    let prior = trace.initial;
    for (const [i, event] of trace.events.entries()) {
      const x = 2 * Math.PI * (i + 1) / INTERVALS;
      const { u, v, du, dv } = event.pen;
      expect(event.pen.first.turns).toBe(v);
      expect(event.pen.second.turns).toBe(u);
      expect(event.pen.first.ratio).toBeCloseTo(event.pen.first.offsetInches / (5 / 3), 12);
      expect(event.sequence).toBe(i);
      expect(event.pen.x).toBeCloseTo(x, 12);
      expect(u).toBeCloseTo(40 * Math.cos(Math.sqrt(a * b) * x), 10);
      expect(v).toBeCloseTo(40 * Math.sqrt(b / a) * Math.sin(Math.sqrt(a * b) * x), 10);
      expect(b * u * u + a * v * v).toBeCloseTo(1600 * b, 8);
      expect(du).toBeCloseTo(-a * v, 11);
      expect(dv).toBeCloseTo(b * u, 11);
      expect(prior.u + event.deltaU).toBeCloseTo(u, 11);
      expect(prior.v + event.deltaV).toBeCloseTo(v, 11);
      prior = event.pen;
    }
    expect(replayCircle(JSON.parse(JSON.stringify(trace)))).toEqual(trace.final);
  });

  it('separates return to start from constant radius at a fixed drive', () => {
    const ellipse = circleFrame('unequal', INTERVALS);
    expect(ellipse.minRadius).toBeCloseTo(40, 10);
    expect(ellipse.maxRadius).toBeCloseTo(50, 10);
    expect(ellipse.current.gap).toBeCloseTo(0, 10);
    const slow = circleFrame('slow', INTERVALS);
    expect(slow.minRadius).toBeCloseTo(40, 10);
    expect(slow.maxRadius).toBeCloseTo(40, 10);
    expect(slow.current.gap).toBeCloseTo(24.72135955, 8);
  });

  it('replays only the visible prefix, without sharing mutable state', () => {
    const frame = circleFrame('unequal', 3);
    expect(frame.points).toHaveLength(4);
    expect(frame.applied).toEqual(circleTrace('unequal').events.slice(0, 3));
    expect(frame.maxRadius).toBeLessThan(41);
    frame.current.u = 1000;
    expect(circleFrame('unequal', 3).current.u).toBeLessThan(40);
  });

  it('rejects unsupported fixtures and cursors', () => {
    expect(() => circleTrace('constructor')).toThrow();
    for (const index of [-1, 0.5, NaN, Infinity, INTERVALS + 1]) {
      expect(() => circleFrame('matched', index)).toThrow();
    }
  });

  it('rejects altered setup, order, pen, deltas, endpoint and malformed data', () => {
    for (const alter of [
      (t: ReturnType<typeof circleTrace>) => { t.setup.id = 'slow'; },
      (t: ReturnType<typeof circleTrace>) => { t.initial.u = 0; },
      (t: ReturnType<typeof circleTrace>) => t.events.reverse(),
      (t: ReturnType<typeof circleTrace>) => { t.events[1].pen.radius = 1; },
      (t: ReturnType<typeof circleTrace>) => { t.events[23].deltaV = NaN; },
      (t: ReturnType<typeof circleTrace>) => { t.final.gap = 7; },
      (t: ReturnType<typeof circleTrace>) => { Reflect.deleteProperty(t.events, '9'); },
      (t: ReturnType<typeof circleTrace>) => Object.assign(t, { extra: undefined }),
      (t: ReturnType<typeof circleTrace>) => Object.defineProperty(t.setup, 'id', { get: () => 'matched' }),
    ]) {
      const trace = circleTrace('matched');
      alter(trace);
      expect(() => replayCircle(trace)).toThrow();
    }
  });
});
