import { shoreline } from '../exhibits/planimeter/lake';
import { feedbackPlate } from './feedback';

type T = (en: string, zh: string) => string;
type Entry = [string, string, string];
interface Group { title: string; entries: Entry[] }

function catalogue(t: T): Group[] {
  return [
    { title: t('Continuous motion', '连续量与轨迹'), entries: [
      ['/patch', t('Analog patch bench', '模拟计算实验台'), t('Unplug a lead to change the curve', '拔掉一根线，让螺旋变成圆')],
      ['/polar', t('Polar planimeter', '极式求积仪'), t('Measure a circle with zero roll', '量轮没转，面积从哪里来？')],
      ['/planimeter', t('Linear planimeter', '直线式求积仪'), t('Trace the edge of a plot', '描一圈地界，读出面积')],
      ['/continuous', t('Integration', '机械积分'), t('Watch two inputs accumulate', '把两根轴的输入加起来再积分')],
      ['/circle-test', t('Circle test', '画圆试验'), t('Drive two axes with feedback', '两台积分器能画出一个圆吗？')],
    ] },
    { title: t('Arithmetic', '算术与数轮'), entries: [
      ['/visible-carry', t('Carry', '进位'), t('Follow 0099 + 1 across the wheels', '跟着 0099 + 1 看数轮逐级翻转')],
      ['/multiplication', t('Multiplication', '乘法'), t('Choose between cranks and tables', '比较反复摇柄与机械查表')],
      ['/division', t('Division', '除法'), t('Undo an extra subtraction', '多减了一次，怎样退回来？')],
      ['/finite-difference', t('Differences', '有限差分'), t('Build squares by addition', '只用加法排出平方数表')],
      ['/curta', 'Curta', t('Meet a pocket calculator', '拆读掌心里的计算器')],
    ] },
    { title: t('Running a machine', '操作与校验'), entries: [
      ['/controls', t('Interlocks', '互锁'), t('Recover from a partial keystroke', '按键只按了一半怎么办？')],
      ['/mechanical-error-control', t('Error control', '误差控制'), t('Compare three mechanical remedies', '看三种机构怎样处理误差')],
      ['/output-contracts', t('Output', '输出与留痕'), t('Read a running paper record', '纸带怎样留下小计和总计？')],
      ['/arithmetic-labor', t('Operator work', '操作分工'), t('Who decides when to stop?', '该停手了，谁来判断？')],
    ] },
    { title: t('Programs and evidence', '程序与史料'), entries: [
      ['/analytical-engine', t('Analytical Engine', '分析机'), t('Send a number from Store to Mill', '跟一个数从存储部走到运算部')],
      ['/hand-crank-backprop', t('Hand-crank learning', '手摇反向传播'), t('Turn an error into a weight change', '摇动曲柄，让误差改变权重')],
      ['/source-atlas', t('Source atlas', '史料图谱'), t('Inspect the records behind the models', '回到图纸、手册和馆藏记录')],
      ['/about', t('About the collection', '关于本馆'), t('How to read the models', '怎样区分史实与教学模型')],
    ] },
  ];
}

function mark() {
  return `<svg viewBox="-24 -24 48 48" width="38" height="38" aria-hidden="true" fill="none" stroke="currentColor">
    ${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" stroke-width="4" d="M0-16V-22"/>`).join('')}
    <circle r="16" stroke-width="3"/><circle r="5" stroke-width="2"/>
    <path d="M0-5V-16M5 0H16M0 5V16M-5 0H-16" stroke-width="3"/></svg>`;
}

export function navigation(t: T, active: string) {
  if (active.startsWith('/patch/')) active = '/patch';
  if (active === '/planimeter/lake') active = '/planimeter';
  const link = ([href, name]: Entry) => `<a href="#${href}" ${active===href?'aria-current="page"':''}>${name}</a>`;
  return `<div class="mc-bar">
    <a class="mc-brand" href="#/">${mark()}<span>${t('Mechanical Computing', '机械计算游乐场')}<small>${t('PLAYGROUND', 'MECHANICAL COMPUTING')}</small></span></a>
    <nav aria-label="${t('Exhibits','展品导航')}">
      <a class="mc-short" href="#/patch">${t('Patch bench','接线实验台')}</a>
      <a class="mc-short" href="#/continuous">${t('Integration','积分')}</a>
      <a class="mc-short" href="#/circle-test">${t('Circle test','画圆试验')}</a>
      <details class="mc-menu"><summary>${t('All exhibits','展品目录')} <span aria-hidden="true">⌄</span></summary>
        <div>${catalogue(t).map(group=>`<div><b>${group.title}</b>${group.entries.map(link).join('')}</div>`).join('')}</div>
      </details>
    </nav>
    <button class="language" id="language-toggle" type="button">${t('中文','EN')}</button>
  </div>`;
}

export function bindMenu(root: HTMLElement) {
  const menu = root.querySelector<HTMLDetailsElement>('.mc-menu')!;
  menu.addEventListener('focusout', e => {
    if (e.relatedTarget instanceof Node && !menu.contains(e.relatedTarget)) menu.open = false;
  });
  menu.onkeydown = e => {
    if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary')!.focus(); }
  };
  menu.addEventListener('click', e => {
    if (e.target instanceof Element && e.target.closest('a')) menu.open = false;
  });
}

function lakePlate(t: T) {
  return `<div class="mc-invite">
      <h1>${t('How big is<br>this lake?', '沿湖走一圈，<br>湖面有多大？')}</h1>
      <p>${t('A little wheel rolls back and forth as you trace the shore. Complete the loop and multiply its net travel by the arm length to get the area.', '描针沿着湖岸走，量轮忽进忽退。回到起点时，用杆长乘上量轮的净滚距，就能算出面积。')}</p>
      <a class="mc-enter" href="#/planimeter/lake">${t('Trace the lake','动手量这片湖')}　→</a>
      <div class="mc-nearby"><a href="#/polar">${t('Explore the polar arm','看看画里的极式求积仪')} →</a><a href="#/patch">${t('Patch bench','接线实验台')} →</a></div>
    </div>
    <a class="mc-preview" href="#/planimeter/lake">
      <div>
        <img src="./lake-desk.webp" width="1536" height="1024" fetchpriority="high"
          alt="${t('A black cat watches a brass polar planimeter on a lamplit map.', '灯下，一只黑猫正看着地图上的黄铜极式求积仪。')}">
        <svg viewBox="0 0 1536 1024" aria-hidden="true">
          <polygon points="${shoreline.join(' ')}" fill="#4bcfba44" stroke="#fff5b7" stroke-width="5" stroke-linejoin="round"/>
        </svg>
      </div>
      <span>${t('Illustration · Polar planimeter','情境插画 · 极式求积仪')}</span>
      <span>${t('Trace with a linear arm','用直线式描岸线')} →</span>
    </a>`;
}

export function gallery(t: T, feedback = false) {
  const groups = catalogue(t);
  return `<nav class="mc-plates" aria-label="${t('Illustrated experiments','图版实验')}">
    <a href="#/" ${!feedback?'aria-current="page"':''}><span>01</span> ${t('Trace the lake','灯下量湖')}</a>
    <a href="#/feedback" ${feedback?'aria-current="page"':''}><span>02</span> ${t('Feedback','猫与示波器')}</a>
  </nav>
  <section class="mc-feature">${feedback ? feedbackPlate(t) : lakePlate(t)}</section>
  <div class="mc-directory"><h2>${t('Exhibits','逛逛展厅')}</h2>
    <span>${t('4 collections','四个展区')} · ${groups.reduce((n,g)=>n+g.entries.length,0)} ${t('stops','个入口')}</span></div>
  <div class="mc-groups">${groups.map((g,i)=>`<section>
    <h3><span>0${i+1}</span>${g.title}</h3>
    ${g.entries.map(([href,name,caption])=>`<a href="#${href}"><b>${name}</b><small>${caption}</small></a>`).join('')}
  </section>`).join('')}</div>
  <details class="mc-symbols"><summary>${t('Symbols on the machines','读懂展项里的符号')}</summary><div>
    ${[['↻',t('Turn a crank','转动曲柄')],['⚙',t('A moving part','运动的零件')],['→',t('Transfer','传递')],['Δ',t('Change','变化量')],['∫',t('Accumulate','积分')],['∂',t('Sensitivity','局部敏感度')]].map(([icon,label])=>`<span><b>${icon}</b> ${label}</span>`).join('')}
  </div></details>`;
}
