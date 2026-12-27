import { feedbackPatch, patchFrame, runPatch, STEPS } from '../exhibits/patch';
import { fmt, type Translate } from './transport';

// A fourth, removable lead sits over the three fixed cords in the illustration.
function cable() {
  const d = 'M278 270 C282 554 496 706 706 575';
  return `<defs>
    <linearGradient id="lead" x2="0.6" y2="1">
      <stop stop-color="#c3ffee"/><stop offset=".48" stop-color="#24abaf"/><stop offset="1" stop-color="#67ddd3"/>
    </linearGradient>
    <radialGradient id="plug" cx=".35" cy=".25">
      <stop stop-color="#a7fff9"/><stop offset=".68" stop-color="#168f91"/><stop offset="1" stop-color="#0d5250"/>
    </radialGradient>
  </defs>
  <g fill="none" stroke-linecap="round">
    <path d="${d}" stroke="#100e0b" opacity=".64" stroke-width="34" transform="translate(6 11)"/>
    <path d="${d}" stroke="#124443" stroke-width="30"/>
    <path d="${d}" stroke="url(#lead)" stroke-width="22"/>
    <path d="${d}" stroke="#cbffec" opacity=".62" stroke-width="4" transform="translate(-3 -4)"/>
  </g>
  <g fill="url(#plug)" stroke="#143833" stroke-width="3">
    <circle cx="278" cy="270" r="23"/><circle cx="706" cy="575" r="23"/>
  </g>`;
}

let connected = true;

export function feedbackPlate(t: Translate) {
  return `<div class="mc-invite">
    <h1>${t('One wire.<br>Two curves.', '拔掉一根线，<br>螺旋就成了圆？')}</h1>
    <p></p>
    <button class="mc-enter" type="button"></button>
    <div class="mc-nearby"><a class="mc-transfer">${t('Open this wiring on the bench','带着这套接线去实验台')} →</a></div>
  </div>
  <div class="mc-preview">
    <button class="mc-scope" type="button">
      <img src="./feedback-desk.webp" width="1536" height="1024" fetchpriority="high"
        alt="${t('A kitten watches an analog computer.','黑猫正看着模拟计算机。')}">
      <svg viewBox="0 0 1536 1024" aria-hidden="true">
        <g class="mc-cable">${cable()}</g>
        <circle cx="706" cy="575" r="31" stroke="#a2fff6" stroke-width="4" fill="none"/>
        <circle cx="749" cy="523" r="31" stroke="#a2fff6" stroke-width="3" fill="#0c3636"/>
        <text x="749" y="539" fill="#bffdf9" text-anchor="middle" font-size="46">B</text>
        <g stroke="#448a75" fill="none" stroke-width="2" opacity=".64">
          <circle cx="1089" cy="382" r="107"/><circle cx="1089" cy="382" r="214"/>
          <path d="M841 382H1337 M1089 135V629"/>
        </g>
        <polyline fill="none" stroke="#92ffce" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle class="mc-spot" r="12" fill="#fffbd8"/>
      </svg>
    </button>
    <span role="status"></span><span class="mc-radius"></span>
  </div>`;
}

export function bindFeedback(root: HTMLElement, t: Translate) {
  const feature = root.querySelector<HTMLElement>('.mc-feature')!;
  const scope = feature.querySelector<HTMLButtonElement>('.mc-scope')!;
  const button = feature.querySelector<HTMLButtonElement>('.mc-enter')!;
  function draw() {
    const run = runPatch(feedbackPatch(connected));
    const { points, current } = patchFrame(run, STEPS);
    // Fixed origin and equal axis scales in the original artwork's coordinates.
    const project = ({x,y}: typeof current) => [1089 + 214*x, 382 - 214*y];
    const [x,y] = project(current);
    const action = connected ? t('Unplug B', '拔掉 B 线') : t('Reconnect B', '接回 B 线');
    feature.querySelector('p')!.textContent = connected
      ? t('The blue lead sends half of X back with a minus sign. Tap the picture to unplug it and watch the trace change.',
          '蓝线把 X 的一半反向送回加法器，光点越走越靠近圆心。点一下插画，拔掉这根线试试。')
      : t('Without B, the spot stays one unit from the center. Reconnect the lead to bring back the inward spiral.',
          '拔掉 B 线后，光点到圆心的距离始终是 1。把线接回去，看看轨迹怎样重新向内收紧。');
    button.textContent = action;
    scope.setAttribute('aria-label', action);
    feature.querySelector('a.mc-transfer')!.setAttribute('href', connected ? '#/patch/damped' : '#/patch/open-b');
    scope.querySelector('.mc-cable')!.setAttribute('visibility', connected ? 'visible' : 'hidden');
    scope.querySelector('polyline')!.setAttribute('points', points.map(project).join(' '));
    scope.querySelector('.mc-spot')!.setAttribute('transform', `translate(${x} ${y})`);
    feature.querySelector('[role=status]')!.textContent = connected
      ? t('B connected · spiral','B 已接入 · 阻尼螺旋') : t('B open · circle','B 已拔掉 · 圆');
    feature.querySelector('.mc-radius')!.textContent = `t = 2π　r = ${fmt(Math.hypot(current.x,current.y))}`;
  }
  button.onclick = scope.onclick = () => { connected = !connected; draw(); };
  draw();
}
