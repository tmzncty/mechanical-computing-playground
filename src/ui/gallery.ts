import { inspect, SHAPES } from '../exhibits/planimeter';
import { plate } from '../exhibits/planimeter/plate';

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

export function gallery(t: T) {
  const groups = catalogue(t);
  const preview = inspect({ vertices: SHAPES.field, closed: true, mount: 5 }, 4);
  return `<section class="mc-feature">
    <div class="mc-invite">
      <p class="mc-label">${t('INSTRUMENT 01   /   PLANIMETER', '展品 01　/　直线式求积仪')}</p>
      <h1>${t('Trace a line.<br>Measure an area.', '沿着地界走一圈，<br>就能量出面积？')}</h1>
      <p>${t('Guide the brass arm around a field. The little wheel adds and subtracts as it rolls. Close the loop to read the area.', '让描针沿着边界走，看杆上的量轮时而前进，时而倒转。回到起点时，轮子就记下了这块地有多大。')}</p>
      <a class="mc-enter" href="#/planimeter">${t('Try the planimeter','动手量一量')}　→</a>
      <div class="mc-nearby"><a href="#/polar">${t('Try the polar arm','换成极式求积仪')} →</a><a href="#/patch">${t('Wire a feedback loop','自己接反馈线')} →</a></div>
    </div>
    <a class="mc-preview" href="#/planimeter" aria-label="${t('Open the planimeter','打开求积仪')}">
      <svg viewBox="0 0 600 320" aria-hidden="true">${plate(preview, SHAPES.field, t)}</svg>
      <div><span>${t('STEP','描边')} 04 / 06</span><span>∑ s = ${preview.roll.toFixed(3)}</span><span>${t('OPEN','尚未闭合')}</span></div>
    </a>
  </section>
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
