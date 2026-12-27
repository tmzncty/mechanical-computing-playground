import {
  connect, feedbackPatch, GAINS, INPUTS, LIMIT, PATCHES, patchFrame, runPatch, SOURCES, STEPS, WAVES,
  type Cable, type Patch, type Run, type Source,
} from './index';
import { fmt, transport, type Translate } from '../../ui/transport';

type Preset = keyof typeof PATCHES;
interface Bench {
  preset: Preset | null;
  patch: Patch;
  cursor: number;
  plot: 'phase' | 'time';
}

function newBench(connected: boolean): Bench {
  return {
    preset: connected ? 'damped' : null,
    patch: feedbackPatch(connected),
    cursor: STEPS,
    plot: 'phase',
  };
}
const workbench = newBench(true);
let illustration = newBench(true);
const colors = {X:'#8aefce', Y:'#ffc66d', S:'#efa3dc', F:'#91c9fb', '1':'#d7dda6'};
const labels = {dx:'X′',dy:'Y′',a:'A',b:'B'};
const sign = (n:number) => n>0 ? '+'+n : String(n);
function term(c:Cable|null) {
  return c ? (c.gain<0?'−':'') + (Math.abs(c.gain)===1?'':'0.5·') + c.source : '0';
}

function wires(leads:Patch['leads']) {
  return INPUTS.map((key,i)=>{
    const lead=leads[key];
    if (!lead) return '';
    const y1=26+52*SOURCES.indexOf(lead.source), y2=32.5+65*i;
    const d=`M0 ${y1} C45 ${y1+26},60 ${y2+20},100 ${y2}`;
    return `<path d="${d}" stroke="#0b1715" stroke-width="8" />
      <path d="${d}" stroke="${colors[lead.source]}" stroke-width="3.5" ${lead.gain<0?'stroke-dasharray="7 3"':''}/>`;
  }).join('');
}

function scope(plot: Bench['plot'], frame:ReturnType<typeof patchFrame>, t:Translate) {
  const {points,current} = frame;
  const bound = Math.max(1, Math.ceil(Math.max(...points.flatMap(p=>[Math.abs(p.x),Math.abs(p.y)])) - 1e-7));
  const phase = plot==='phase';
  const path = (channel:'x'|'y')=>{
    const xy = (p:typeof current) => [
      phase ? 220 + 145*p.x/bound : 28 + 384*p.t/(2*Math.PI), 170 - 145*p[channel]/bound,
    ];
    const [x,y]=xy(current);
    return `<polyline stroke="${colors[channel==='x'?'X':'Y']}" stroke-width="3" stroke-linejoin="round"
      ${!phase && channel==='y' ? 'stroke-dasharray="7 4"' : ''} fill="none" points="${points.map(p=>xy(p).join(',')).join(' ')}"/>
      <circle cx="${x}" cy="${y}" r="5" stroke="#162621" fill="#fff1c5"/>`;
  };
  return `<svg viewBox="0 0 440 340" role="img" aria-label="${phase?t('Y versus X','横轴 X、纵轴 Y'):t('X and Y over time','X、Y 随时间变化')}">
    <defs><pattern id="scope-grid" width="29" height="29" x="220" y="170" patternUnits="userSpaceOnUse">
      <path d="M29 0H0V29" fill="none" stroke="#36584f" stroke-width="1.4"/></pattern></defs>
    <rect width="440" height="340" fill="url(#scope-grid)"/>
    <path d="M18 170H422 M${phase?220:28} 14V326" stroke="#709887"/>
    <g font-size="15" fill="#d2e7ce" font-family="monospace">
      <text x="16" y="23">${phase?'Y':'X ━  Y ┄'} ±${bound}</text>
      <text x="422" y="326" text-anchor="end">${phase?'X ±'+bound:'t  0 → 2π'}</text>
      <text x="422" y="23" text-anchor="end">t ${fmt(current.t)}</text>
    </g>${phase?'':path('x')}${path('y')}</svg>`;
}

export function mountPatch(host: HTMLElement,t: Translate, entry?: 'damped'|'open-b', enteringRoute = true) {
  // Loading the illustrated circuit must leave the visitor's own bench intact.
  if (entry && enteringRoute) illustration = newBench(entry === 'damped');
  const desk = entry ? illustration : workbench;
  const names = {
    circle:t('Circle','画圆'),damped:t('Damped spiral','阻尼螺旋'),
    driven:t('Function input','函数输入'),blank:t('Blank panel','空白面板'),
  };
  const ports = {dx:t('X integrator','X 积分器'),dy:t('Y integrator','Y 积分器'),a:t('Summer A','加法器 A'),b:t('Summer B','加法器 B')};
  const options = [-1,0,1].map(n=>`<option>${n}</option>`).join('');
  host.innerHTML = `<section class="lab">
    <div class="lab-choices">${Object.entries(names).map(([id,label])=>`<button data-preset="${id}">${label}</button>`).join('')}</div>
    <div class="lab-layout patch-bench"><div>
      <div class="lab-settings">
        <label>X₀ <select id="patch-x">${options}</select></label>
        <label>Y₀ <select id="patch-y">${options}</select></label>
        <label>F <select id="patch-f">${WAVES.map(w=>`<option value="${w}">${w==='triangle'?t('Triangle','三角波'):w+'(t)'}</option>`).join('')}</select></label>
      </div>
      <div class="patch-head"><span>${t('Output','输出端')}</span><span>${t('Input  /  gain','输入端  /  倍率')}</span></div>
      <div class="patch-panel">
        <div>${SOURCES.map(id=>`<button data-output="${id}" style="--signal:${colors[id]}">${id}<i></i></button>`).join('')}</div>
        <svg aria-hidden="true" viewBox="0 0 100 260" preserveAspectRatio="none"></svg>
        <div>${INPUTS.map(id=>`<div class="patch-in">
          <button data-input="${id}"><i></i><span>${labels[id]}<small></small></span></button>
          <select aria-label="${ports[id]} · ${t('gain','倍率')}" data-gain="${id}">
            ${GAINS.map(g=>`<option value="${g}">${sign(g)}</option>`).join('')}</select></div>`).join('')}</div>
      </div>
      <div class="patch-hint"><div class="patch-mini" aria-hidden="true"></div><p class="patch-message" role="status"></p></div>
      <div class="patch-math"></div>
      <p class="lab-key">${t('X′ and Y′ feed the two integrators. S adds A and B. Dashed leads have negative gain. Changing the setup reruns the trace from its initial values to the selected mark.',
        'X′、Y′ 接入两个积分器。S 把 A 和 B 相加。虚线代表负倍率。改线后从初值重新算到当前刻度。')}</p>
    </div><div>
      <div class="lab-choices"><button data-plot="phase">${t('XY trace','XY 轨迹')}</button><button data-plot="time">${t('Over time','时间曲线')}</button></div>
      <div class="lab-display"></div><div class="patch-meter"></div>
      <div class="lab-transport"></div>
      <p class="patch-limit" role="alert"></p>
    </div></div>
    <details><summary>${t('Inspect one step','拆开看这一步')}</summary><div class="patch-event"></div>
      <p>${t('These rates are instantaneous. Each interval combines four slope samples for the pair, with the summer evaluated at each sample.','这里显示瞬时变化率。每一步对两路一起取四次斜率，每次都重新计算加法器。')}</p>
    </details>
  </section>
  <section class="lab lab-source"><h2>${t('Which wire makes the spiral shrink?', '拔掉哪根线，螺旋就不再收紧？')}</h2>
    <p>${t('Load Damped spiral. B returns half of X with the sign reversed. Tap B with no output selected to disconnect it. Now the radius stays constant. To restore damping, choose X, then B, then −0.5.',
      '选“阻尼螺旋”。B 把 X 的一半反向送回加法器。没选输出时，直接点 B 拔线，轨迹就变成了圆。再依次点 X、B，把倍率调到 −0.5，看看螺旋怎样收回来。')}</p>
    <p>${t('P/M · Ideal signals, explicit signs, 240 RK4 steps over 2π. The first sample beyond ±8 in either state stops the run. This is a display limit. There is no voltage or mechanical failure model.',
      'P/M · 理想信号，符号由倍率决定。在 2π 内用四阶龙格–库塔法推进 240 步。X 或 Y 首次采样越过 ±8 就停止。此限制只为方便观察，未模拟电压饱和或机械故障。')}</p>
    <a href="#/circle-test">${t('Circle test','画圆试验')}</a> · <a href="https://github.com/tmzncty/mechanical-computing-playground/blob/main/research/patch-bench.md">${t('Wiring and equations','接线与方程')}</a>
  </section>`;

  const find = (s:string)=>host.querySelector<HTMLElement>(s)!;
  const select = (s:string)=>host.querySelector<HTMLSelectElement>(s)!;
  const presets = host.querySelectorAll<HTMLButtonElement>('[data-preset]');
  const plots = host.querySelectorAll<HTMLButtonElement>('[data-plot]');
  const outputs = host.querySelectorAll<HTMLButtonElement>('[data-output]');
  const inputs = host.querySelectorAll<HTMLButtonElement>('[data-input]');
  let source:Source|null = null;
  let run:Run = runPatch(desk.patch);
  const controls = transport(find('.lab-transport'),t,n=>{desk.cursor=n; draw();});
  function draw() {
    const frame = patchFrame(run,desk.cursor);
    const {current:s,event} = frame;
    const picture = scope(desk.plot,frame,t);
    find('.lab-display').innerHTML = picture;
    find('.patch-mini').innerHTML = picture.replaceAll('scope-grid', 'mini-grid');
    find('.patch-meter').textContent = `X ${fmt(s.x)}   Y ${fmt(s.y)}   S ${fmt(s.sum)}`;
    find('.patch-event').textContent = `F = ${fmt(s.f)}   A = ${fmt(s.a)}   B = ${fmt(s.b)}   X′ = ${fmt(s.dx)}   Y′ = ${fmt(s.dy)}`
      + (event ? `   ΔX = ${fmt(event.deltaX)}   ΔY = ${fmt(event.deltaY)}` : '');
    find('.patch-limit').textContent = event?.exceeded ? t(`Stopped at ±${LIMIT}. Reduce the gain or reverse a feedback lead.`,`已越过 ±${LIMIT}，暂停计算。可调低倍率或反转反馈符号。`) : '';
    controls.update(desk.cursor,run.events.length);
  }
  function panel(message?:string) {
    presets.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===desk.preset)));
    plots.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.plot===desk.plot)));
    outputs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.output===source)));
    select('#patch-x').value=String(desk.patch.x0);
    select('#patch-y').value=String(desk.patch.y0);
    select('#patch-f').value=desk.patch.wave;
    const {leads} = desk.patch;
    host.querySelector('.patch-panel svg')!.innerHTML = wires(leads);
    inputs.forEach((b,i)=>{
      const port=INPUTS[i], lead=leads[port];
      const gain=select(`[data-gain="${port}"]`);
      gain.disabled=!lead;
      gain.value=String(lead?.gain??1);
      b.style.setProperty('--signal', lead ? colors[lead.source] : '#73877a');
      b.querySelector('small')!.textContent=lead ? '← '+lead.source : '—';
      b.setAttribute('aria-label',ports[port]+' · '+(lead ? term(lead):t('open','空置')));
    });
    find('.patch-message').textContent=message ?? (source
      ? t(`Output ${source} selected. Choose an input, or tap ${source} again to cancel.`,`已选 ${source}。点右边的输入端接线，再点 ${source} 取消。`)
      : t('Pick a left output, then a right input. Tap a connected input alone to unplug it.','先点左侧输出，再点右侧输入。单点已接线的输入端就能拔线。'));
    find('.patch-math').textContent=`X′ = ${term(leads.dx)}    Y′ = ${term(leads.dy)}    S = (${term(leads.a)}) + (${term(leads.b)})`;
    draw();
  }
  function replace(next:Patch, choice:Preset|null=null) {
    controls.stop();
    desk.patch=next;
    desk.preset=choice;
    source=null;
    const atEnd = desk.cursor === run.events.length;
    run=runPatch(desk.patch);
    desk.cursor=(choice || atEnd) ? run.events.length : Math.min(desk.cursor,run.events.length);
    panel();
  }
  presets.forEach(b=>b.onclick=()=>{
    const id=b.dataset.preset as Preset;
    desk.plot=id==='driven'?'time':'phase';
    replace(PATCHES[id],id);
  });
  plots.forEach(b=>b.onclick=()=>{desk.plot=b.dataset.plot as typeof desk.plot;panel();});
  outputs.forEach((b,i)=>b.onclick=()=>{controls.stop();source=source===SOURCES[i]?null:SOURCES[i];panel();});
  inputs.forEach((b,i)=>{
    const port=INPUTS[i];
    b.onclick=()=>{
      if (source==='S' && (port==='a'||port==='b')) {
        source=null;
        panel(t('S cannot feed its own adder directly. Route it through an integrator first.','S 不能直接接回自己的加法器。先经过一个积分器。'));
        return;
      }
      if (!source && !desk.patch.leads[port]) return panel(t('Pick an output on the left first.','请先选左侧输出。'));
      replace(connect(desk.patch,port,source?{source,gain:desk.patch.leads[port]?.gain??1}:null));
    };
    const gain=select(`[data-gain="${port}"]`);
    gain.onchange=()=>replace(connect(desk.patch,port,{source:desk.patch.leads[port]!.source,gain:Number(gain.value) as Cable['gain']}));
  });
  select('#patch-x').onchange=()=>replace({...desk.patch,x0:Number(select('#patch-x').value)});
  select('#patch-y').onchange=()=>replace({...desk.patch,y0:Number(select('#patch-y').value)});
  select('#patch-f').onchange=()=>replace({...desk.patch,wave:select('#patch-f').value as Patch['wave']});
  panel();
}
