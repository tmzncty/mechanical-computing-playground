import { describe, expect, it } from 'vitest';
import { polarRun, replayPolar, SETUPS, STOPS, type PolarSettings } from '../src/exhibits/polar';

describe('polar linkage', () => {
  for (const setup of ['outside','inside','neutral'] as const) {
    for (const mount of [1,2,3] as const) {
      it(`measures ${setup}, wheel at ${mount} in both directions`, () => {
        for (const direction of [-1,1] as const) {
          const trace = polarRun({setup,mount,direction});
          const expected = direction * Math.PI * SETUPS[setup].radius ** 2;
          expect(trace.area).toBeCloseTo(expected, 8);
          const winding = setup === 'outside' ? 0 : direction;
          expect(trace.beta).toBeCloseTo(2*Math.PI*winding, 8);
          expect(trace.phi).toBeCloseTo(2*Math.PI*winding, 8);
          expect(trace.correction).toBeCloseTo(winding * Math.PI * (41-8*mount), 9);
          for (const {pose:p} of trace.events) {
            expect(Math.hypot(p.hx,p.hy)).toBeCloseTo(5, 10);
            expect(Math.hypot(p.x-p.hx,p.y-p.hy)).toBeCloseTo(4, 10);
            expect(Math.hypot(p.wx-p.hx,p.wy-p.hy)).toBeCloseTo(mount, 10);
          }
        }
      });
    }
  }
  const inside: PolarSettings = {setup:'inside', mount:2, direction:1};
  it('gives zero roll throughout the neutral circle and reverse roll inside it', () => {
    const neutral = polarRun({...inside,setup:'neutral'});
    for (const e of neutral.events) expect(Math.abs(e.pose.rate)).toBeLessThan(1e-12);
    expect(neutral.area).toBeCloseTo(25*Math.PI, 9);
    expect(polarRun(inside).roll).toBeCloseTo(-4*Math.PI, 9);
  });
  it('projects only a prefix and does not correct an open path', () => {
    const partial = polarRun(inside, 90);
    expect(partial.events).toEqual(polarRun(inside).events.slice(0, 90));
    expect(partial.area).toBeNull();
    expect(partial.correction).toBeNull();
    expect(polarRun(inside,0).current).toEqual(partial.initial);
  });
  it('checks the wheel projection independently against successive displacements', () => {
    const trace = polarRun({...inside,setup:'outside'});
    const p = [trace.initial,...trace.events.map(e=>e.pose)];
    for (let i=1;i<STOPS;i++) {
      const {x,y,hx,hy,rate} = p[i];
      const dx = p[i+1].wx-p[i-1].wx, dy = p[i+1].wy-p[i-1].wy;
      const approximate = ((x-hx)*dy - (y-hy)*dx)*STOPS/(16*Math.PI);
      expect(Math.abs(approximate-rate)).toBeLessThan(0.05);
    }
  });
  it('rejects invalid inputs and altered evidence', () => {
    for (const setup of [{mount:0},{direction:0},{setup:'constructor'}]) {
      expect(()=>polarRun({...inside,...setup} as PolarSettings)).toThrow();
    }
    for (const n of [-1,0.1,STOPS+1,NaN]) expect(()=>polarRun(inside,n)).toThrow();
    const trace = polarRun(inside);
    expect(replayPolar(JSON.parse(JSON.stringify(trace)))).toEqual(trace);
    trace.events[0].pose.wx += 0.01;
    expect(()=>replayPolar(trace)).toThrow();
  });
});
