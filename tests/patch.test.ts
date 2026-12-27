import { describe, it, expect } from 'vitest';
import { connect, INPUTS, LIMIT, PATCHES, patchFrame, replayPatch, runPatch, STEPS, type Patch } from '../src/exhibits/patch';

describe('patchable integrator pair', () => {
  it('tracks the circle analytic solution with simultaneous integration', () => {
    const run = runPatch(PATCHES.circle);
    expect(run.events).toHaveLength(STEPS);
    for (const {state:s} of run.events) {
      expect(s.x).toBeCloseTo(Math.cos(s.t), 6);
      expect(s.y).toBeCloseTo(Math.sin(s.t), 6);
      expect(s.dx).toBeCloseTo(-s.y, 10);
      expect(s.dy).toBeCloseTo(s.x, 10);
    }
  });
  it('uses both signed summer inputs for damping', () => {
    const {events} = runPatch(PATCHES.damped);
    const w = Math.sqrt(15)/4;
    for (const {state:s} of events) {
      expect(s.dx).toBeCloseTo(-s.y - 0.5*s.x, 10);
      expect(s.y).toBeCloseTo(Math.exp(-s.t/4)*Math.sin(w*s.t)/w, 6);
      expect(s.x**2 + s.y**2).toBeLessThanOrEqual(1);
    }
  });
  it('evaluates cosine at the intermediate stages as well as the marks', () => {
    for (const {state:s} of runPatch(PATCHES.driven).events) {
      expect(s.x).toBeCloseTo(Math.sin(s.t), 7);
      expect(s.y).toBeCloseTo(1-Math.cos(s.t), 7);
    }
  });
  it('integrates a sine and a triangle to their half-period areas', () => {
    for (const wave of ['triangle','sin'] as const) {
      const run = runPatch({...PATCHES.driven,wave});
      expect(patchFrame(run,STEPS/2).current.x).toBeCloseTo(wave==='triangle'? Math.PI/2 : 2,6);
    }
  });
  it('patches the same source to multiple inputs without mutating previous settings', () => {
    const step = connect(PATCHES.blank,'dx',{source:'1',gain:1});
    const both = connect(step,'dy',{source:'1',gain:-0.5});
    const {current} = patchFrame(runPatch(both),STEPS);
    expect(current.x).toBeCloseTo(2*Math.PI, 9);
    expect(current.y).toBeCloseTo(-Math.PI, 9);
    expect(connect(both,'dy',null)).toEqual(step);
    expect(PATCHES.blank.leads.dx).toBeNull();
  });
  it('retains state with unplugged inputs', () => {
    const patch = {...PATCHES.blank,x0:-1,y0:1};
    expect(patchFrame(runPatch(patch),STEPS).current).toMatchObject({x:-1,y:1});
  });
  it('allows feedback through integrators but refuses instantaneous self-reference', () => {
    for (const port of ['a','b'] as const) {
      expect(()=>connect(PATCHES.circle,port,{source:'S',gain:1})).toThrow('Algebraic loop');
    }
    const pos = connect(PATCHES.circle,'dx',{source:'X',gain:1});
    const run = runPatch(pos);
    expect(run.events.length).toBeLessThan(STEPS);
    expect(run.events.at(-2)!.state.x).toBeLessThanOrEqual(LIMIT);
    expect(run.events.at(-1)!.exceeded).toBe(true);
    expect(run.events.at(-1)!.state.x).toBeGreaterThan(LIMIT);
    expect(()=>patchFrame(run,STEPS)).toThrow();
  });
  it('rejects invalid settings and cursors', () => {
    for (const change of [{wave:'square'},{x0:NaN},{y0:4},{leads:{}}]) {
      expect(()=>runPatch({...PATCHES.blank,...change} as Patch)).toThrow();
    }
    for (const port of INPUTS) {
      expect(()=>connect(PATCHES.circle,port,{source:'X',gain:5 as 1})).toThrow();
    }
    for (const n of [NaN,-1,0.1,STEPS+1]) expect(()=>patchFrame(runPatch(PATCHES.blank),n)).toThrow();
  });
  it('binds replay to the wiring, time and sampled states', () => {
    const run = runPatch(PATCHES.circle);
    expect(replayPatch(JSON.parse(JSON.stringify(run)))).toEqual(run);
    expect(patchFrame(run,2).points).toHaveLength(3);
    const changed = structuredClone(run);
    changed.patch.leads.dx = null;
    expect(()=>replayPatch(changed)).toThrow();
    run.events[10].state.t = 0;
    expect(()=>replayPatch(run)).toThrow();
  });
});
