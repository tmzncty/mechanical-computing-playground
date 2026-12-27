import { polarRun, SETUPS, STOPS, type PolarSettings } from './index';
import { fmt, transport, type Translate } from '../../ui/transport';

let settings: PolarSettings = { setup:'outside', mount:2, direction:1 };
let cursor = STOPS;

function diagram(frame: ReturnType<typeof polarRun>, t: Translate) {
  const { current: p, initial, events, settings: {setup} } = frame;
  const { radius, center } = SETUPS[setup];
  const px = (x:number) => 230 + (x - (center ? 1.5 : 0))*28;
  const py = (y:number) => 182 - y*28;
  const line = (x:number, y:number, a:number, b:number) => `M${px(x)} ${py(y)}L${px(a)} ${py(b)}`;
  const track = [initial, ...events.map(e=>e.pose)];
  const angle = Math.atan2(p.hy-p.y,p.x-p.hx)*180/Math.PI;
  const label = (x:number, y:number, key:string) =>
    `<text x="${px(x)+13}" y="${py(y)-10}" fill="#fff3ce" font-size="16" stroke="#122824" paint-order="stroke" stroke-width="4">${key}</text>`;
  return `<svg viewBox="0 0 460 364" role="img" aria-label="${t('Polar linkage and signed wheel travel','极式连杆与量轮滚距')} ${fmt(frame.roll)}">
    <defs><pattern id="pol-grid" width="28" height="28" patternUnits="userSpaceOnUse" x="${px(0)}" y="182">
      <path d="M28 0H0V28" fill="none" stroke="#365a51"/></pattern></defs>
    <rect width="460" height="364" fill="url(#pol-grid)"/>
    <circle cx="${px(0)}" cy="182" r="${frame.neutralRadius*28}" fill="none" stroke="#d2ad70" stroke-dasharray="3 6" stroke-width="2"/>
    <circle cx="${px(center)}" cy="182" r="${radius*28}" fill="#83e5c1" fill-opacity=".08" stroke="#93c4b2" stroke-width="2" stroke-dasharray="8 7"/>
    <polyline points="${track.map(q=>px(q.x)+','+py(q.y)).join(' ')}" stroke="#8cebc9" stroke-width="4" fill="none"/>
    <polyline points="${track.map(q=>px(q.hx)+','+py(q.hy)).join(' ')}" stroke="#81c2ef" stroke-width="1.6" stroke-dasharray="6 4" fill="none"/>
    <path d="${line(0,0,p.hx,p.hy)}" stroke="#82b5cd" stroke-width="9"/>
    <path d="${line(p.hx,p.hy,p.x,p.y)}" stroke="#ebbc6b" stroke-width="10"/>
    <path d="${line(0,0,p.hx,p.hy)}L${px(p.x)} ${py(p.y)}" stroke="#342618" stroke-width="1.5" fill="none"/>
    <rect x="${px(0)-9}" y="173" width="18" height="18" fill="#89c4da" stroke="#112521" stroke-width="2"/>
    <circle cx="${px(p.hx)}" cy="${py(p.hy)}" r="8" fill="#1f2b22" stroke="#edc481" stroke-width="3"/>
    <g transform="translate(${px(p.wx)} ${py(p.wy)}) rotate(${angle})">
      <rect x="-6" y="-15" width="12" height="30" rx="3" fill="#171d1a" stroke="#f5ca7c" stroke-width="2"/>
      <path d="M-4 -7h8 M-4 0h8 M-4 7h8" stroke="white"/></g>
    <circle cx="${px(p.x)}" cy="${py(p.y)}" r="8" fill="#ff8457" stroke="#ffe3b8" stroke-width="3"/>
    ${label(0,0,'O')}${label(p.hx,p.hy,'H')}${label(p.x,p.y,'T')}
  </svg>`;
}

export function mountPolar(host: HTMLElement, t: Translate) {
  const choices = {outside:t('Outside · r=3','极点在外 · r=3'), inside:t('Inside · r=3','极点在内 · r=3'), neutral:t('Zero test · r=5','零圆试验 · r=5')};
  host.innerHTML = `<section class="lab">
    <div class="lab-choices">${Object.entries(choices).map(([key,text])=>`<button data-pole="${key}">${text}</button>`).join('')}</div>
    <div class="lab-layout"><div>
      <div class="lab-display"></div>
      <p class="lab-key">${t('O pole · H hinge · T tracer. Gold dots mark the zero circle.','O 极点　H 铰点　T 描针。金色点线是零圆。')}</p>
      <div class="lab-transport"></div>
    </div><div>
      <div class="lab-settings"><label>${t('Wheel from H','量轮距 H')} <select id="pole-mount">
        <option>1</option><option>2</option><option>3</option></select></label>
        <button id="pole-reverse"></button></div>
      <div class="lab-data"></div>
      <p class="lab-advice"></p>
      <details><summary>${t('Where did the correction come from?','校正量从哪儿来？')}</summary>
        <p id="pole-turns"></p>
        <p>${t('The hinge also sweeps an area. If both arms make one positive turn, add π(41 − 8d), where d is the wheel mount. A reverse turn subtracts it. Read the signed area only after closure.',
          '铰点自己也会围出面积。两杆都逆时针绕一圈时，要加上 π(41 − 8d)，d 是量轮距铰点的距离。反向时扣掉这项，闭合后才能读有向面积。')}</p></details>
    </div></div></section>
    <section class="lab lab-source"><h2>${t('Why can a wheel stand still?','描针在走，量轮为什么不转？')}</h2>
      <p>${t('On the zero circle the wheel moves along its axle. It slides sideways without rolling. Choose the radius-5 test and set the mount to 2. Run it again with the wheel at 1 or 3. The target circle stays put while the zero circle moves.',
        '走在零圆上时，轮子沿轮轴方向侧滑。选半径 5 的试验，把量轮距 H 调到 2，再换到 1 或 3。描针走的圆没变，金色零圆却移动了。')}</p>
      <p>${t('H/E1 · The Amsler manual explains the inside-pole constant. P/M · The lengths 5 and 4, selectable wheel positions and signed convention belong to this model.','H/E1 · Amsler 手册记载了极点在内时的常数。P/M · 杆长 5 和 4、量轮位置和正负方向由本模型设定。')}</p>
      <a href="https://linealis.org/wp-content/uploads/2015/08/Amsler-manual.pdf#page=6">Amsler · § b ↗</a> ·
      <a href="https://github.com/tmzncty/mechanical-computing-playground/blob/main/research/polar-planimeter.md">${t('Derivation','推导与原页')}</a> ·
      <a href="#/planimeter">${t('Linear planimeter','对照直线式求积仪')}</a></section>`;
  const find = (s:string) => host.querySelector<HTMLElement>(s)!;
  const controls = transport(find('.lab-transport'), t, n=>{cursor=n; update();});
  const buttons = host.querySelectorAll<HTMLButtonElement>('[data-pole]');
  const wheel = host.querySelector<HTMLSelectElement>('select')!;
  const reverse = find('#pole-reverse');
  function update() {
    const run = polarRun(settings, cursor);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pole===settings.setup)));
    wheel.value = String(settings.mount);
    reverse.textContent = (settings.direction===1 ? '↺ ' : '↻ ') + t('Reverse','换向');
    find('.lab-display').innerHTML = diagram(run,t);
    const metrics = [
      [t('Wheel travel s','量轮滚距 s'),fmt(run.roll)],
      [t('Raw · 4s','原始值 · 4s'),fmt(run.raw)],
      [t('Correction','校正量'),run.correction===null ? '—':fmt(run.correction)],
      [t('Signed area','有向面积'),run.area===null ? '—':fmt(run.area)],
    ];
    find('.lab-data').innerHTML = metrics.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('');
    find('#pole-turns').textContent = `OH = ${fmt(run.beta/(2*Math.PI))} · HT = ${fmt(run.phi/(2*Math.PI))} ` + t('turns','圈');
    find('.lab-advice').textContent = (settings.direction===1?t('Counterclockwise. ','当前逆时针。'):t('Clockwise. ','当前顺时针。'))
      + (cursor!==STOPS ? t('The path is open. Finish the circuit to apply the correction.', '路径尚未闭合。走到终点，再看校正量。')
        : settings.setup==='outside' ? t('The hinge returns along its arc. Compare the same radius with the pole inside.', '铰点沿圆弧折返。保持半径不变，把极点放到里面试试。')
        : run.neutralRadius===SETUPS[settings.setup].radius ? t('The wheel never rolled. All the area comes from the correction.', '量轮从头到尾都没有滚动，面积全部来自校正项。')
        : t('Both arms turn a full revolution. The wheel measures the difference from the zero circle.', '两根杆都绕了一整圈。量轮记下的是相对零圆多出或少掉的面积除以杆长。'))
      + t(' Zero-circle radius ',' 零圆半径 ') + fmt(run.neutralRadius);
    controls.update(cursor,STOPS);
  }
  function set(change:Partial<PolarSettings>) { controls.stop(); settings={...settings,...change}; update(); }
  buttons.forEach(b=>b.onclick=()=>set({setup:b.dataset.pole as PolarSettings['setup']}));
  reverse.onclick=()=>set({direction:settings.direction===1?-1:1});
  wheel.onchange=()=>set({mount:Number(wheel.value) as PolarSettings['mount']});
  update();
}
