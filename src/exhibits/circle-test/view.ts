import { CIRCLE_CASES, INTERVALS, circleFrame, type CircleCase, type Reading } from './index';
import './view.css';

type Translate = (en: string, zh: string) => string;
type Frame = ReturnType<typeof circleFrame>;
const number = (n: number) => (Math.abs(n) < 0.005 ? 0 : n).toFixed(2);

// Keep the drive fixed when changing gains, language or route. Time only
// selects an event prefix. No timer advances the model behind the page.
let selected: CircleCase = 'matched';
let cursor = INTERVALS / 4;

function plot({ points, current }: Frame, t: Translate) {
  const px = (u: number) => 180 + 3 * u;
  const py = (v: number) => 180 - 3 * v;
  const path = points.map(p => [px(p.u), py(p.v)].join(',')).join(' ');
  const x = px(current.u), y = py(current.v);
  return `<svg viewBox="0 0 360 360" role="img" aria-label="${t('Pen trace, horizontal U and vertical V', '笔迹，横轴 U，纵轴 V')} · (${number(current.u)}, ${number(current.v)})">
    <defs><pattern id="circle-grid" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M30 0H0V30" stroke="#34433b" fill="none" /></pattern></defs>
    <rect width="360" height="360" fill="url(#circle-grid)"/>
    <path d="M10 180H350 M180 10V350" stroke="#859084"/>
    <g fill="#c4d0c1" font-size="13">
      <text x="334" y="169">U</text><text x="190" y="20">V</text>
      <text x="32" y="198">−40</text><text x="303" y="198">40</text>
      <text x="188" y="56">40</text><text x="188" y="314">−40</text>
      <text x="165" y="198">0</text>
    </g>
    <circle cx="180" cy="180" r="120" fill="none" stroke="#a8b8ac" stroke-width="2" stroke-dasharray="5 5"/>
    <path d="M180 180L${x} ${y}" stroke="#8dd5dc" stroke-width="1.6"/>
    <polyline points="${path}" stroke="#ffcb68" stroke-width="3.5" stroke-linejoin="round" fill="none"/>
    <rect x="292" y="172" width="16" height="16" stroke="#fff" stroke-width="1.6" fill="none"/>
    <circle cx="${x}" cy="${y}" r="5.5" fill="#ffce76" stroke="#111b16" stroke-width="2"/>
  </svg>`;
}

function discs(p: Reading, t: Translate) {
  const gauges = [p.first, p.second].map(({ turns, offsetInches, ratio }, i) => {
    const x = 64 + 46 * ratio;
    return `<div>
      <b>∫${i + 1} · ${i ? 'U' : 'V'} = ${number(turns)}</b>
      <svg viewBox="0 0 128 100" aria-hidden="true">
        <circle cx="64" cy="50" r="48" fill="#17140f" stroke="#947952"/>
        <circle cx="64" cy="50" r="30" fill="none" stroke="#6b573b" stroke-dasharray="2 3"/>
        <path d="M18 50H110 M64 4V96" stroke="#ae9e86"/>
        <path d="M64 50H${x}" stroke="#8dd5dc" stroke-width="4"/>
        <rect x="${x - 3}" y="38" width="6" height="24" rx="2" fill="#ffcb68"/>
        <text x="2" y="55" fill="white">−</text><text x="114" y="55" fill="white">+</text>
      </svg>
      <span>${number(offsetInches)} in · ×${number(ratio)}</span>
    </div>`;
  });
  return `<div class="ct-discs">${gauges.join('')}</div>
    <small>${t('Schematic · contact offset and nominal wheel ratio, before drive reversal and gain. At the center the wheel stops. Across it the direction flips.',
      '示意图 · 黄线是接触位置。下方为偏距（英寸）和原始轮盘转速比，尚未计入驱动反向和倍率。接触点过盘心时，轮子先停再反转。')}</small>`;
}

function explanation(frame: Frame, t: Translate) {
  switch (frame.setup.id) {
    case 'matched': return t(
      'Start at (40, 0). V rises first. As V grows, it pulls U down. When U reaches zero, V stops rising and the pen turns left.',
      '笔从 (40, 0) 出发。起初只有 V 在升，V 越大，U 降得越快。等 U 降到零，V 也就不再升了，笔尖正往左走。');
    case 'unequal': return t(
      'The gains multiply to 1, preserving the period. V now swings as far as 50. Compare the first quarter with the endpoint. Looking only at the join misses the ellipse.',
      '两路倍率相乘仍是 1，周期没变，V 却能升到 50。对照四分之一程和终点，只看接缝就会漏掉这个椭圆。');
    case 'slow': return t(
      'Both gains fell together. The radius stays 40, but the same drive now takes the pen through only 324°. The gap measures distance to the start, not a change in radius.',
      '两路一起调低后，半径仍是 40。同样的驱动行程只能画出 324° 的圆弧。缺口量的是笔尖离起点多远，半径没有缩短。');
  }
}

export function mountCircleTest(host: HTMLElement, t: Translate) {
  const titles = {
    matched: t('Matched', '基准'),
    unequal: t('Unequal gains', '一慢一快'),
    slow: t('Both slower', '两路都慢'),
  };
  host.innerHTML = `
    <section class="circle-lab">
      <div class="ct-cases" role="group" aria-label="${t('Choose gains', '选择倍率')}">
        ${CIRCLE_CASES.map(({ id, a, b }) => `<button data-case="${id}">${titles[id]} <small>${a} / ${b}</small></button>`).join('')}
      </div>
      <div class="ct-bench">
        <div>
          <div class="ct-plot"></div>
          <p class="ct-key">${t('□ Start · ● Pen · Dashed guide at radius 40', '□ 起点　● 笔尖　虚线为半径 40 的参考圆')}</p>
          <label for="ct-drive">${t('Drive position', '驱动进度')} <output id="ct-progress"></output></label>
          <input type="range" min="0" max="${INTERVALS}" step="1" id="ct-drive" />
          <div class="ct-buttons">
            <button data-jump="0">${t('Reset', '归零')}</button>
            <button data-jump="1">${t('Step', '单步')}</button>
            <button data-jump="${INTERVALS / 4}">${t('Next ¼', '下一刻度 ¼')}</button>
            <button data-jump="${INTERVALS}">${t('End', '到终点')}</button>
          </div>
        </div>
        <div>
          <h2>${t('Two outputs, one pen', '两根输出轴，一支笔')}</h2>
          <div class="ct-readings" role="status" aria-atomic="true"></div>
          <div class="ct-loop"></div>
          <div class="ct-contacts"></div>
          <p class="ct-explanation"></p>
        </div>
      </div>
      <details><summary>${t('Inspect the last six advances', '看最近六次推进记录')}</summary>
        <p>${t('Each row samples both outputs together. ΔU and ΔV are changes since the preceding mark.', '每行同时读取两根轴。ΔU、ΔV 是从上一刻度到这里的变化量。')}</p>
        <div class="ct-log" tabindex="0"><table><thead><tr><th>#</th><th>50x</th><th>ΔU</th><th>ΔV</th><th>U</th><th>V</th><th>r</th></tr></thead><tbody></tbody></table></div>
      </details>
    </section>
    <section class="circle-lab">
      <h2>${t('What did the operator set?', '操作员究竟把哪两个数调到了 0 和 40？')}</h2>
      <p>${t('In 1952 Earl G. Sorensen described checking a pair of integrators together after individual adjustment. Figure 19 sets the integrand counters to 0 and 40, but starts the plot at horizontal 40 and vertical 0. Each counter reads the other channel’s output. The plot compares those outputs with each other, not with time.',
        '1952 年，厄尔·索伦森记下了单机调好以后怎样联试两台积分器。图 19 把两个被积量计数器依次调到 0、40，绘图台却从横 40、纵 0 起笔。每台读入的是另一台的输出。纸上的横轴和纵轴各接一路输出，时间轴不在纸上。')}</p>
      <p><a href="https://escholarship.org/content/qt6k39z6ns/qt6k39z6ns.pdf#page=17">H/E1 · UCRL-1717 §3A, pp. 15–17, Fig. 9 ↗</a> · <a href="https://escholarship.org/content/qt6k39z6ns/qt6k39z6ns.pdf#page=67">H/E1 · UCRL-1717 §4J, pp. 64–66, Fig. 19 ↗</a></p>
      <p>${t('P/M · The original 1/50 scale cancels the drive scale 50. The second and third settings are invented comparisons. All runs stop at x = 2π. The 120 intervals are viewing marks. No backlash, slippage or physical tolerances are simulated.',
        'P/M · 原图中的 1/50 与驱动倍率 50 抵消。后两组倍率是为对照另设的。三次都停在 x = 2π，120 格只供读数。模型没有模拟回差、打滑或实机公差。')}</p>
      <p><a href="#/patch">${t('Wire your own loop','自己接反馈线')}</a> · <a href="#/continuous">${t('Try a single integrator', '试试单个积分器')}</a> · <a href="https://github.com/tmzncty/mechanical-computing-playground/blob/main/research/circle-test.md">${t('Read the derivation and source notes', '查看推导和史料考证')}</a></p>
    </section>`;

  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const drive = host.querySelector<HTMLInputElement>('#ct-drive')!;
  const cases = host.querySelectorAll<HTMLButtonElement>('[data-case]');
  const jumps = host.querySelectorAll<HTMLButtonElement>('[data-jump]');
  function update() {
    const frame = circleFrame(selected, cursor);
    const { current: p, setup: { a, b } } = frame;
    drive.value = String(cursor);
    find('#ct-progress').textContent = `${cursor} / ${INTERVALS}  ·  50x = ${number(p.drive)}`;
    cases.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === selected)));
    find('.ct-plot').innerHTML = plot(frame, t);
    const metrics = [
      [t('Pen (U, V)', '笔尖 (U, V)'), `${number(p.u)}, ${number(p.v)}`],
      [t('Radius', '当前半径'), number(p.radius)],
      [t('Radii so far', '沿途半径范围'), `${number(frame.minRadius)} – ${number(frame.maxRadius)}`],
      [t('Distance to start', '距起点'), number(p.gap)],
    ];
    find('.ct-readings').innerHTML = metrics.map(([name, value]) => `<div>${name}<strong>${value}</strong></div>`).join('');
    find('.ct-loop').innerHTML = `<b>${t('How each output drives the other', '两路怎样互相驱动')}</b>
      <div>V → ∫₁ → U　 dU/dx = −${a} V = ${number(p.du)}</div>
      <div>U → ∫₂ → V　 dV/dx = +${b} U = ${number(p.dv)}</div>`;
    find('.ct-contacts').innerHTML = discs(p, t);
    find('.ct-explanation').textContent = explanation(frame, t);
    find('tbody').innerHTML = frame.applied.slice(-6).map(({ pen, deltaU, deltaV }) =>
      `<tr><th scope="row">${pen.index}</th>${[pen.drive, deltaU, deltaV, pen.u, pen.v, pen.radius].map(n => `<td>${number(n)}</td>`).join('')}</tr>`
    ).join('') || `<tr><td colspan="7">${t('At the starting point', '还在起点')}</td></tr>`;
    jumps.forEach(button => {
      const done = button.dataset.jump !== '0' && cursor === INTERVALS;
      if (done && document.activeElement === button) jumps[0].focus();
      button.disabled = done;
    });
  }
  cases.forEach((button, i) => button.onclick = () => {
    selected = CIRCLE_CASES[i].id;
    update();
  });
  jumps.forEach(button => button.onclick = () => {
    const by = Number(button.dataset.jump);
    cursor = by === 0 ? 0 : (Math.floor(cursor / by) + 1) * by;
    update();
  });
  drive.oninput = () => { cursor = drive.valueAsNumber; update(); };
  update();
}
