# Current Status

Updated 2026-12-27 for the illustrated feedback experiment on top of `abc18a0`.

This file is the **current-state authority** for the repository. `ROADMAP.md` describes where the project should go; `IMPLEMENTATION_PLAN.md` is still useful as a dependency/design specification, but many of its checkboxes predate later implementation and must not be treated as the live task ledger.

## What already exists

### Build / verification foundation

- TypeScript + Vite + Vitest browser project.
- Strict type-check / test / production build scripts.
- GitHub Actions CI and a Pages deployment workflow.
- Deterministic state/event/replay primitives under `src/core/`.
- Golden carry fixtures under `fixtures/carry/`.
- The second illustrated experiment at `#/feedback` draws the existing patch solver's XY trace on an illustrated scope. The two states open at `#/patch/damped` or `#/patch/open-b`, independently of the regular bench. Local verification includes 587 tests, 57 build modules and bilingual browser exercises. See [verification](docs/VERIFICATION.md).
- The illustrated home links to a 50-edge linear planimeter preset at `#/planimeter/lake`. The art and grid share one outline. Local checks passed typecheck, 584 tests in 30 files, production build (56 modules) and bilingual Chromium exercises. See [verification](docs/VERIFICATION.md).
- Polar and patch bench checks passed typecheck, 580 tests in 30 files, production build (55 modules), and bilingual Chromium exercises. See [verification](docs/VERIFICATION.md).
- Gallery and planimeter verification on Node 24.24.0 passed typecheck, 558 tests in 28 files and a 49-module build. See [browser scope](docs/VERIFICATION.md).
- The 2026-12-27 tree passed typecheck, all 548 tests in 27 files, production build (44 modules) and six local Chromium cases. See [verification](docs/VERIFICATION.md).
- The 2026-12-12 integrated source tree passed clean install, typecheck, all 538 tests in 26 files, and production build (41 modules) on Node 24.24.0; see `docs/VERIFICATION.md` for scope.
- Fresh 2026-09-13 combined-tree verification on Node 22.23.2: clean install, typecheck, all 525 tests across 25 files, and production build (40 modules) pass. Chromium passes 86 Space-ownership cases (72 actual-input / 14 synthetic), four Carry/Controlled-Key workflows, and four repeated-crank/direct/Controlled-Key/Carry workflows in English/Chinese at 1440px/390px. Exact local scope, production-asset identity and separately scoped historical checkpoints are retained in `docs/VERIFICATION.md`; these local checks do not certify deployment or later remote CI.
- The separate division candidate's local verification (`docs/VERIFICATION.md`, 2026-09-14 UTC+8) adds the division contrast to main `dea32e0`: Windows Node 24.11.1 / npm 11.6.2 clean install, typecheck, all 520 tests across 25 files, production build (40 modules), and diff check pass. Four actual English/Chinese × desktop/narrow Chromium cases pass all 112 primary division-event advances plus keyboard/focus, stable status, scenario/reset and route/language persistence checks. The desktop-English case additionally passes bounded cross-exhibit isolation checks. These local checks do not certify remote Node 22 CI or deployment. Earlier repeated-crank/Controlled-Key verification remains separately recorded.

Remote CI run `33437862103` passed for the previous operator-division checkpoint `7bebcea2d187f0ed2411de4098c846963df8b32a`. This status still does **not** substitute for CI on later commits.

### Mechanism models already present

- decimal wheel/register replay with runtime fail-closed rejection of unknown serialized event discriminators plus action-derived validation of the envelope, complete ordered crank/carry event sequence, warnings/errors, endpoints, and exact enumerable trace/state/action shape;
- carry chain;
- carriage shift;
- hardened difference-column / finite-difference stepping with state validation, derived arithmetic checks, fail-closed event replay, and row/output consistency;
- deterministic Difference Engine tabular-output teaching flow separating calculated values, persistent check-copy, and master/stereotype output roles;
- revolution counter;
- stepped-drum conceptual model;
- pinwheel conceptual model;
- a bounded fixed-314 repeated-crank P/M lesson separating unchanged setting columns from seven units-place turns, one non-arithmetic carriage shift, and two tens-place turns; full-turn events expose per-column contribution maps, accumulator changes, actual turn counts and per-place counts without historical geometry/timing;
- direction-neutral ordinal rotary-carry scheduler with boundary/conditioning/strictly increasing transfer-slot/carry-out events and fail-closed replay;
- direct-multiplication functional model with an inspectable encoded-multiple table, digit selection, operation cycles, carriage shifts, and fail-closed action-derived replay;
- generic key-driven accumulator with place-value contribution, serialized carry, key-stroke cycles, validated state, and fail-closed action-derived replay that rejects carry/event/final-state tampering;
- generic key-stroke-integrity controller wrapping that accumulator, with incomplete release/detection/input lock, exactly-once errant-stroke commit, lock release, deterministic trace and action-derived replay;
- generic operator-driven division with quotient-nine and exact-zero boundary handling, explicit pending/detected/correction phases, per-place quotient counts, mandatory add-back, zero-place shifts, action-derived cycle-bound replay, and undersized-register rejection;
- generic setting–crank interlock with explicit lock/phase transitions, invalid-action rejection, and hardened replay;
- generic dual-register lifecycle with independent result/revolution clears, explicit mode selection, recorded already-zero clears, preserved-register evidence fields, and action-derived fail-closed replay;
- typed control-provenance profiles preserving source/model, H/R claim type, E1–E4 strength, documented roles, and explicit not-established boundaries;
- typed carry-provenance profiles separating Pascal/Felt, Odhner/Talamini, and Thomas 1820 patent/object, 1865, 1880 proposal, and R/E3 revision-history contexts;
- typed mechanical-error-control profiles separating Thomas inertia/load, Odhner/Talamini carry scheduling, and Bush frontlash/backlash-transmission responsibilities without pseudo-quantitative reliability fields;
- typed P/M operator-work profiles derived from existing multiplication, key-driven, division, and printing-ledger traces, with categorical counts and no scalar efficiency/productivity score;
- typed four-track named-machine source anchors separating Babbage archive records from the directly inspected 2020 DE2 R/E2 technical reconstruction, Smithsonian component records from the directly inspected Bush–Caldwell 1931 application paper, Curta patent/operator/service documents, 1843 Analytical Engine printed pages, specialist transcription boundaries, and later reconstruction choices;
- generic deterministic printing ledger separating working accumulator state from structured persistent ITEM/SUBTOTAL/TOTAL lines, including subtotal retention, total clearing, replay, and tamper rejection;
- typed output-contract profiles separating identified register-only/printing objects, primary total/subtotal patent semantics, and Difference Engine persistent-output roles;
- generic continuous integrator with independent/input/integrated quantities, P/M inspection interval, ordered observation/advance events, safe numeric validation, and action-derived replay binding actions, cycle ownership, ordered events and final state;
- continuous-flow teaching chain with explicit adder relation, tracer-output boundary, and fixture-derived fail-closed replay;
- paired integrator trace with simultaneous output updates, contact offsets, nominal ratios, per-step changes, radius range and distance to the starting point;
- linear planimeter with a constrained pivot, signed translation and rotation contributions, explicit closing edge, and replay checked against the input path;
- polar linkage with normal wheel projection, arm windings and a closure-only correction. The separate patch engine integrates two coupled states with configurable feedback and intermediate-stage signal evaluation.
- shared mechanism core and trace/replay support.

These are not all historical geometric reconstructions. Several intentionally model functional behavior only.

### Exhibits / public UI already present

- [Polar planimeter](research/polar-planimeter.md) at `#/polar` and [analog patch bench](research/patch-bench.md) at `#/patch`. Both support stepping, scrubbing, pause and replay.

- grouped home and shared bilingual directory with 18 destinations, including [the linear planimeter](research/linear-planimeter.md) at `#/planimeter`. The interactive drawing supports pointer or coordinate input, enlargement, undo, edge replay, three wheel positions and reversal.

The current browser shell contains non-empty routes or views for:

- visible carry with the existing interactive P/M chain, Pascaline/Felt profiles, a Pascal/Belair-grounded one-direction complement panel, and a replayable generic complement-register v2 trace whose one forward-add action yields O(width) decimal-boundary summaries rather than one event per unit;
- Visible Carry's background Space shortcut leaves native/custom interactive controls, editable contexts, already-canceled events, modifiers and IME composition with their own keyboard owner; Space activates the complete/reset/language buttons without a competing carry step;
- interactive finite differences plus a separately stepped calculation→persistent-output responsibility flow;
- interactive multiplication comparison with visitor-requested single turns and explicit carriage shift for the fixed-314 repeated path, constant 3/1/4 actuator settings, event snapshots and trace-derived summaries; the existing direct path retains its separate event/cycle stepping. Guide-controlled buttons are explicitly not historical interlocks;
- interactive operator-division contrast retaining `8478 ÷ 314` and adding `1000 ÷ 64`: the existing core exposes pending overshoot, detection, add-back and quotient correction, then the explicit result of 15 with remainder 40. Two selectable P/M traces distinguish the first residual 40 from the corrected 40, show current operation counts separately from inspection events, preserve route/language progress, and restore keyboard focus with a stable status node;
- interactive controls area with setting–crank interlock, an operator-controlled incomplete-key-stroke workbench, and independently stepped result/revolution-register lifecycle scenarios, each preserving source/P/M boundaries; the key workbench accepts normal/interrupted strokes, permits rejected-input/early-release experiments, exposes nested place-value/carry events, and replays the visitor's actual accepted history without permitting operations on historical views;
- interactive output-contract lesson exposing `+12, +8, SUBTOTAL, +5, TOTAL`, persistent record versus accumulator state, and source-separated register/listing/Difference Engine comparisons;
- Curta;
- interactive Analytical Engine P/M information flow for `(ab+c)d`, with Store/Mill/card roles, intermediate `p/q`, output, stepping, and fixture-derived hardened replay that rejects alternate-fixture substitution and adversarial trace shape changes;
- interactive continuous mechanical integration workbench with A/B inputs, explicit sum, coordinate/integral phases, tracer output, stepping, reset, and a link to the documented frontlash responsibility;
- bilingual `#/circle-test` with a scrubber, contact diagrams and equal-drive comparisons based on [UCRL-1717](research/circle-test.md). The two altered gain pairs are pedagogical, separate from MIT/Bush evidence;
- bilingual mechanical-error-control comparison preserving distinct Thomas, Odhner/Talamini, and Bush source/problem/control boundaries;
- bilingual arithmetic-work comparison showing what operators choose/repeat/shift/correct/request versus what mechanisms represent/execute/retain across four existing scenarios;
- bilingual four-track source atlas exposing what each Difference Engine No. 2, Bush Differential Analyzer, Curta or Analytical Engine source supports and does not establish, including access-host and inspected-page metadata;
- hand-crank backpropagation;
- about / evidence explanation.

Some of these are substantially more complete as pedagogical software than as historical research exhibits.

### Backpropagation track already present

- Stage A linear model;
- Stage B 2→2→1 chain-rule model;
- analytic gradient tests;
- learning-rate stability / overshoot behavior;
- explicit phase machine;
- mechanical mapping layer;
- reverse-phase event exposure.

This remains a **counterfactual pedagogical machine**, not a historical reconstruction.

## Research/evidence work completed in the 2026-09-01 reconciliation

- `docs/EVIDENCE_POLICY.md` now separates claim type (`M/H/R/P`) from historical evidence strength (`E1–E4`).
- `docs/RESEARCH_GAPS.md` provides a prioritized mechanism/research queue.
- `research/carry-is-the-hard-part.md` now uses Pascaline sautoir and Comptometer/key-driven carry as concrete comparison cases.
- `research/multiplication-mechanisms.md` now directly anchors Steiger US558,913's multiplier-lever/table-control and one-complete-turn-per-multiplier-figure protocol, the patent's non-universal left-starting convenience, and identified NMAH lever-set controls/registers; it separately preserves the repository's `7 → shift → 2` order and generated lookup table as P/M.
- `research/key-driven-computation.md` opens the Comptometer-style `keypress → accumulate` track.
- `research/finite-difference-design.md` now separates mathematical facts from Babbage-specific historical claims.
- `docs/PRIOR_ART.md`, `docs/STRUCTURE_EVIDENCE.md`, README, ROADMAP, TODO, and AGENTS have been reconciled with the current implementation and evidence policy.

## Where the repository is currently weak

The main weakness is no longer “there is no code.” It is that **historical/mechanism provenance is still thinner than the implementation**.

The most important remaining gaps are:

- carry maps now add Thomas 1820 patent/object separation, 1865 rapid overrun/sequential phasing/simultaneous-load false-result evidence, and the 1880 proposal versus R/E3 adoption boundary; exact Thomas and rotary production mapping, factory instructions/direct measurement, force/contact-load/material/lubrication/tolerance/wear/safe-rate/failure envelopes, and source-specific geometry remain open;
- direct multiplication now has a tested pedagogical functional state/event model and a fourth comparison path, but no source-specific Millionaire geometry is claimed;
- key-driven computation now has tested accumulator and incomplete-stroke integrity/interlock P/M models; simultaneous multi-column operation, exact Model E/F trigger/release geometry/timing, primary patent mapping, and universal production claims remain intentionally unmodeled;
- `research/curta-type-ii-service-leaf-index.md` now systematically indexes every rendered page of two undated 43-page green replacement-leaf variants and a separate German Model II 11×8×15 service issue explicitly dated autumn 1967; it records exact readable leaves and control responsibilities while preserving that no complete green-leaf chronology, cross-scan identity, production adoption, hidden geometry or interchangeability is established; `research/curta-source-map.md` retains separate BOM/drawing sheet dates;
- `research/analytical-engine-information-flow.md` directly anchors 1843 printed pp. 677, 679 and 704 and now separates the 1888 Bath reading, Cambridge-confirmed 1889 compilation chapter 32 / pp. 331–338 range, and Fourmilab items 10–20 transcription; because the relevant page images remain inaccessible, card-role/`(ab+c)d` content stays E3 and no modern BAB-code cross-walk is claimed;
- `research/subtraction-and-division.md` now separates the sole exposed Thomas 1868 H/E1 legend opening (inputs/mode/result/multiplier-quotient/crank/carriage/independent clears), distinct 1867 and ca.1873 object controls/capacities, and the ribbon-operated no-revolution-register ca.1820 survivor from the generic P/M overshoot/add-back trace; complete Thomas multiplication/division procedure pages and exact Curta division-example edition/pages remain open;
- `research/differential-analyzer.md` now directly inspects the Smithsonian object group/components and Bush–Caldwell 1931 application facsimile pp. 1898–1902/Figs. 1–3; bounded 2026-09-02 retries reconfirm Bush 1931 and Shannon 1941 identities but both full texts remain inaccessible, so the atlas encodes separate bibliographic-only construction/theory roles with no false pages, equations, geometry, torque/error or P/M timing claims;
- `research/difference-engine-source-map.md` now reconciles the Scheutz number conflict at identity precision: period Mechanics' Magazine pp.167/426 identify No.2214 as Wetherell–Hoffstaedt's unrelated pump patent (16 Oct 1854) and adjacent No.2216 as Scheutz calculating/printing (17 Oct), agreeing with the Society of Arts p.393 entry and Merzbach Appendix I; Smithsonian's catalog wording remains visibly 2214 because no inspected source establishes how that conflict arose, while exact geometry/timing/performance and the unexposed letter remain open;
- `research/simulator-matrix.md` now records a bounded prior-art/reuse matrix, but several third-party license, stepping, and maintenance fields remain explicitly unverified;
- `research/key-driven-computation.md` now combines Turck 1921 pp.159–162 with Felt & Tarrant's directly inspected ca.1920 p.8 and 1921 pp.IX–XI addition-recovery rules plus Ziehm US1,110,734 p.4/claims 11,16,19: correct/complete the partial key before Correction/Release, while other columns remain locked; Model F object identity and separate zeroing controls are preserved, but patent-to-production mapping, hidden geometry/timing and repository event names remain open/P-M;
- `research/control-and-zeroing-source-map.md` records IIIF `NMAH-AHB2018q019415` as exactly one unnumbered opening, anchors A/B/C/D/M/N/O/P roles there, keeps 1867 `MA.327900`, ca.1873 `MA.335215`, and ca.1820 `nmah_690692` revisions separate, and explicitly refuses to infer absent multiplication/division/add-back procedure or Thomas event timing;
- `research/output-and-audit-trail.md` and `#/output-contracts` now compare register-only output, identified printing/listing objects, US885202A subtotal/total semantics, and Difference Engine persistent-output roles; direct museum-page access, printer geometry, period office procedure, commercial context, and source-specific production mapping remain open;
- `research/human-machine-arithmetic-labor.md`, typed adapters, and `#/arithmetic-labor` now synthesize operator versus machine responsibility from existing tested traces; historical productivity/time/effort and source-specific workflows remain explicitly open;
- `docs/REPRESENTATION_AND_PROTOCOL.md` compares representation, operator protocol, and persistent-output/error-control responsibilities; reliability/torque/tolerance and source-specific geometry remain future work.

See `docs/RESEARCH_GAPS.md` for the full queue.

## Evidence-policy state

The older A–D labels mixed together:

- direct artifact evidence;
- historical interpretation;
- mathematical facts;
- pedagogical abstractions.

Those are not one scale. New and edited research should follow `docs/EVIDENCE_POLICY.md`:

```text
M = mathematical / computational
H = historical record
R = reconstruction / engineering interpretation
P = pedagogical / counterfactual
```

Historical/reconstruction claims then receive `E1–E4` evidence strength separately. Existing A–D badges may remain temporarily in UI code for compatibility, but should not guide new research writing.

## Current highest-priority work

1. **Deepen carry/control sources only where exact evidence is available**: carry production mapping/force/tolerance data, Thomas instruction pages, partial-stroke correction, and source-specific geometry remain open after the completed family-separated provenance maps.
2. **Deepen Difference Engine and Differential Analyzer facsimile/page/figure anchors** before any source-specific geometry; the generation/source maps now exist.
3. **Deepen remaining cross-machine comparison layers** after the completed output-contract slice: commercial context and eventually reliability/torque/tolerance only when evidence supports them.
4. **Only then deepen source-specific geometry/animation.** Do not reward visual detail unsupported by source detail.

## External publishing state

GitHub Actions `Deploy Pages` run `33443320058` succeeded for `db3b1aa`, and <https://tmzncty.github.io/mechanical-computing-playground/> was directly reachable on 2026-09-01. Each newer commit still requires its own completed deployment before its routes are claimed live.

## Definition of the next good release

A useful next release is not “more routes.” It should connect three research findings to tested mechanism models:

- historically grounded carry comparison;
- multiplication comparison including direct multiplication;
- key-driven / human-operation comparison.

Each should connect:

```text
source evidence
→ claimed mechanism relationship
→ deterministic state model
→ visible operation trace
→ explicit simplification boundary
```

That is the point where the playground becomes more than a collection of clever simulations.
