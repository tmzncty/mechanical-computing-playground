import { inspect, LENGTH, MAX_POINTS, MOUNTS, reversePath, SHAPES, type Point, type Path } from './index';
import { baseline, left, plate, unit } from './plate';

type Mode = keyof typeof SHAPES | 'draw';
let draft: Path | undefined;
let mode: Mode = 'field';
let path: Path = { vertices: SHAPES.field, closed: true, mount: 5 };
let cursor = 4;
let zoomed = false;
let target: Point = [7, 5];
const fmt = (n: number) => (Math.abs(n) < 0.0005 ? 0 : n).toFixed(3);

export function mountPlanimeter(host: HTMLElement, t: (en: string, zh: string) => string, enterLake = false) {
  if (enterLake) {
    if (mode === 'draw') draft = path;
    mode = 'lake';
    path = { ...path, vertices: SHAPES.lake, closed: true };
    cursor = 0;
  }
  const modes: Record<Mode,string> = {
    lake: t('Lake shore', '插画里的湖'), field: t('L-shaped plot', '折角地块'), triangle: t('Triangle', '三角形'),
    crossing: t('Figure eight', '交叉描线'), draw: t('Draw your own', '自己画'),
  };
  host.innerHTML = `<section class="pm-lab">
    <div class="pm-modes" role="group" aria-label="${t('Outline', '轮廓')}">
      ${Object.entries(modes).map(([key, name]) => `<button data-shape="${key}">${name}</button>`).join('')}
    </div>
    <p id="pm-lake" hidden>${t('The picture shows a polar arm. Here a linear planimeter follows a simplified shoreline. Drag the slider to trace it, then reverse direction.', '画里摆的是极式求积仪。这里换用直线式，沿简化的湖岸走一圈。拖动滑杆描边，再试试反向。')}</p>
    <div class="pm-bench"><div>
      <div id="pm-tools" hidden><output id="pm-position"></output><button id="pm-zoom"></button></div>
      <svg id="pm-sheet" role="img" viewBox="0 0 600 320"></svg>
      <div id="pm-draw">
        <p>${t('Tap corners or drag inside the dotted box. Each stroke continues the previous one. Close to join the last point to the first.', '在虚线框内点出顶点，或按住拖动画线。抬手后可接着画，按“闭合”把最后一点连回起点。')}</p>
        <div class="pm-actions">
          <button id="pm-close">${t('Close', '闭合')}</button><button id="pm-undo">${t('Undo', '撤销')}</button>
          <button id="pm-clear">${t('Clear', '清空')}</button>
        </div>
        <details><summary>${t('Enter a point by coordinates', '按坐标落点')}</summary>
          <form id="pm-point"><label>X <input required type="number" step="0.1" min="0" max="14" name="x"></label>
            <label>Y <input required type="number" step="0.1" min="1" max="9" name="y"></label>
            <button>${t('Add point', '落点')}</button></form>
        </details>
      </div>
      <label class="pm-track" for="pm-range">${t('Retrace the boundary', '沿边界回放')} <output id="pm-count"></output></label>
      <input id="pm-range" type="range" min="0" step="1"/>
      <div class="pm-actions">
        <button id="pm-next">${t('Next edge', '走一段')}</button><button id="pm-end">${t('Finish', '走完')}</button>
        <button id="pm-reverse">${t('Reverse', '反向')}</button><button id="pm-reset">${t('Rewind', '回到起点')}</button>
      </div>
    </div><div>
      <div class="pm-output" role="status" aria-atomic="true"></div>
      <label class="pm-mount">${t('Wheel position from P', '量轮距支点 P')} <select id="pm-mount">
        ${MOUNTS.map(d => `<option value="${d}">${d} / 10</option>`).join('')}</select></label>
      <div class="pm-note"></div>
      <details><summary>${t('How far did the wheel roll?', '量轮这一步滚了多远？')}</summary><div id="pm-delta"></div></details>
    </div></div>
  </section>
  <section class="pm-source"><h2>${t('What does the wheel ignore?', '量轮漏掉了哪一段运动？')}</h2>
    <p>${t('The wheel axle runs along the arm. Sliding lengthwise gives no reading. Only motion across the arm turns the wheel. Move the wheel along the arm halfway through a replay to compare the same path with a different setup. The intermediate readings change, yet a full circuit gives the same total.',
    '轮轴与描杆平行。沿杆的运动让轮子侧滑，垂直于杆的运动才让它滚动。把回放停在第二段，换个量轮位置，再按“走完”。中途的读数会变，绕完一圈的总数却相同。每次换位置都会从头重算。')}</p>
    <p>${t('P/M · Ideal linear planimeter. The drawing uses arbitrary units and straight segments. Each additional circuit counts again. Overlapping loops can cancel. The fill shows the outline, not its signed weight.',
    'P/M · 理想直线式求积仪。长度以格为单位，采样点之间按直线计算。多绕一圈会多算一次，反向的环会抵消。底色只提示轮廓，不代表各处的计数。')}</p>
    <a href="https://www.icmc.usp.br/pessoas/szani/sma332/material/PlanimetersCalculusRevised.pdf#page=3">Leise · Fig. 2 ↗</a> ·
    <a href="https://github.com/tmzncty/mechanical-computing-playground/blob/main/research/linear-planimeter.md">${t('Derivation', '公式推导')}</a> ·
    <a href="#/polar">${t('Compare the polar planimeter','对照极式求积仪')}</a> · <a href="#/circle-test">${t('Try the circle test', '去画圆试验')}</a></section>`;
  const el = (s: string) => host.querySelector<HTMLElement>(s)!;
  const sheet = host.querySelector<SVGSVGElement>('#pm-sheet')!;
  const slider = host.querySelector<HTMLInputElement>('#pm-range')!;
  const mount = host.querySelector<HTMLSelectElement>('#pm-mount')!;
  const form = host.querySelector<HTMLFormElement>('#pm-point')!;
  const size = () => Math.max(0, path.vertices.length - 1) + Number(path.closed);
  function refresh() {
    const frame = inspect(path, cursor);
    const current = frame.current, last = frame.events.at(-1);
    const drawing = mode === 'draw';
    const n = path.vertices.length;
    const writable = drawing && !path.closed && n < MAX_POINTS && cursor === size();
    host.querySelectorAll<HTMLButtonElement>('[data-shape]').forEach(b => b.setAttribute('aria-pressed', String(mode === b.dataset.shape)));
    sheet.innerHTML = plate(frame, path.closed ? path.vertices : [], t);
    sheet.classList.toggle('writable', writable);
    sheet.setAttribute('aria-label', current ? t('Tracer at ', '描针坐标 ') + [current.x, current.y].join(', ') : t('Empty sheet', '空白图纸'));
    el('#pm-lake').hidden = mode !== 'lake';
    el('#pm-draw').hidden = !drawing;
    el('#pm-tools').hidden = !drawing;
    el('#pm-position').textContent = current ? `T (${current.x}, ${current.y})` : t('Place a point', '请落点');
    el('#pm-zoom').textContent = zoomed ? t('Full instrument', '看整机') : t('Enlarge sheet', '放大画布');
    sheet.setAttribute('viewBox', drawing && zoomed ? '222 49 356 210' : '0 0 600 320');
    const disable = (id: string, flag: boolean) => { (el(id) as HTMLButtonElement).disabled = flag; };
    if (cursor === size() && ['pm-next', 'pm-end', 'pm-close'].includes(document.activeElement?.id ?? '')) {
      slider.focus({ preventScroll: true });
    }
    disable('#pm-undo', !n || cursor !== size());
    disable('#pm-clear', !n);
    disable('#pm-close', n < 3 || path.closed || cursor !== size());
    disable('#pm-point button', !writable);
    disable('#pm-next', cursor === size());
    disable('#pm-end', cursor === size());
    disable('#pm-reverse', !path.closed);
    disable('#pm-reset', !cursor);
    slider.max = String(size());
    slider.value = String(cursor);
    slider.disabled = !size();
    mount.value = String(path.mount);
    el('#pm-count').textContent = cursor + ' / ' + size();
    const area = frame.area;
    el('.pm-output').innerHTML = `<small>${t('Signed wheel travel', '量轮累计滚距')}</small>
      <strong id="pm-roll">${fmt(frame.roll)}</strong>
      <small>${t('Signed area · square units', '有向面积 · 平方格')}</small>
      <strong id="pm-area">${area === null ? '—' : fmt(area)}</strong>
      <span>${area === null ? t('Open path · no area yet', '路径尚未闭合') : t('Arm length × wheel travel', '杆长 × 累计滚距') + ' · L = ' + LENGTH}</span>`;
    el('.pm-note').textContent = !path.closed && cursor < size() ? t('Go to the end to resume drawing.', '按“走完”回到末端继续画。')
      : !path.closed && n === MAX_POINTS ? t('Point limit reached. Close or undo.', '已达点数上限，请闭合或撤销。')
      : !path.closed ? t(`${n} of ${MAX_POINTS} points. At least three to close.`, `已落 ${n} / ${MAX_POINTS} 点，至少三点可闭合。`)
      : mode === 'crossing' ? t('One lobe runs clockwise and the other counterclockwise. The equal areas cancel.', '顺时针、逆时针各走一环。两块面积相等，符号相反，合起来为零。')
      : area === null ? t('Watch the wheel reverse. A negative step subtracts from the reading. Finish the loop before reading the area.', '量轮也会倒转。负的滚距从累计值里扣掉。走完一圈，再读面积。')
      : t('Reverse the path. The sign flips while the magnitude stays the same. Counterclockwise is positive.', '点一下“反向”。读数变号，绝对值不变。逆时针记为正。');
    el('#pm-delta').textContent = last ? [
      t('Pivot', '支点平移') + ' ' + fmt(last.translation), t('Turn', '描杆转动') + ' ' + fmt(last.rotation),
      t('Net', '净滚距') + ' ' + fmt(last.roll),
    ].join('  ·  ') : t('No edge traced yet.', '尚未走过一段。');
  }
  function seek(i: number) { cursor = i; refresh(); }
  function edit(vertices: readonly Point[], closed = false) {
    path = { ...path, vertices, closed };
    seek(size());
  }
  function append(point: Point) {
    if (mode !== 'draw' || path.closed || cursor !== size() || path.vertices.length >= MAX_POINTS) return;
    const prev = path.vertices.at(-1);
    if (!prev || prev[0] !== point[0] || prev[1] !== point[1]) edit([...path.vertices, point]);
  }

  host.querySelectorAll<HTMLButtonElement>('[data-shape]').forEach(b => b.onclick = () => {
    if (mode === b.dataset.shape) return;
    if (mode === 'draw') draft = path;
    mode = b.dataset.shape as Mode;
    path = mode === 'draw' ? draft ?? { vertices: [], closed: false, mount: path.mount }
      : { ...path, vertices: SHAPES[mode], closed: true };
    seek(mode === 'lake' ? 0 : size());
  });
  el('#pm-zoom').onclick = () => { zoomed = !zoomed; refresh(); };
  el('#pm-reset').onclick = () => seek(0);
  el('#pm-next').onclick = () => seek(Math.min(cursor + 1, size()));
  el('#pm-end').onclick = () => seek(size());
  el('#pm-reverse').onclick = () => { path = reversePath(path); refresh(); };
  el('#pm-close').onclick = () => edit(path.vertices, true);
  el('#pm-undo').onclick = () => edit(path.closed ? path.vertices : path.vertices.slice(0, -1));
  el('#pm-clear').onclick = () => edit([]);
  slider.oninput = () => seek(slider.valueAsNumber);
  mount.onchange = () => { path = { ...path, mount: Number(mount.value) }; refresh(); };
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    target = [Number(data.get('x')), Number(data.get('y'))];
    append(target);
  };
  form.querySelectorAll('input').forEach((input, i) => { input.value = String(target[i]); });
  function trace(event: PointerEvent) {
    const transform = sheet.getScreenCTM();
    if (!transform) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
    const x = Math.round((p.x - left) * 10 / unit) / 10;
    const y = Math.round((baseline - p.y) * 10 / unit) / 10;
    if (x >= 0 && x <= 14 && y >= 1 && y <= 9) append([x, y]);
  }
  sheet.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || !sheet.classList.contains('writable')) return;
    sheet.setPointerCapture(e.pointerId);
    trace(e);
  };
  sheet.onpointermove = e => {
    if (e.isPrimary && e.buttons === 1 && sheet.hasPointerCapture(e.pointerId)) trace(e);
  };
  sheet.onpointerup = e => { if (sheet.hasPointerCapture(e.pointerId)) trace(e); };
  refresh();
}
