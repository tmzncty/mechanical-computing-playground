export type Translate = (en: string, zh: string) => string;
export const fmt = (n: number) => (Math.abs(n) < 0.0005 ? 0 : n).toFixed(3);

export function transport(host: HTMLElement, t: Translate, change: (i: number) => void) {
  host.innerHTML = `<label>${t('Inspection mark', '观察刻度')} <output></output>
    <input type="range" step="1" min="0"></label>
    <div><button data-act="play"></button><button data-act="step">${t('Step', '单步')}</button>
    <button data-act="end">${t('End', '终点')}</button><button data-act="reset">${t('Rewind', '起点')}</button></div>`;
  const slider = host.querySelector('input')!;
  const output = host.querySelector('output')!;
  const [play, step, end, reset] = Array.from(host.querySelectorAll('button'));
  let timer: number | undefined;
  function stop() {
    window.clearInterval(timer);
    timer = undefined;
    play.textContent = t('Run', '运行');
    play.setAttribute('aria-pressed','false');
  }
  const seek = (i: number) => { stop(); change(i); };
  slider.oninput = () => seek(slider.valueAsNumber);
  reset.onclick = () => seek(0);
  step.onclick = () => seek(slider.valueAsNumber + 1);
  end.onclick = () => seek(Number(slider.max));
  play.onclick = () => {
    if (timer !== undefined) return stop();
    if (slider.value === slider.max) change(0);
    play.textContent = t('Pause', '暂停');
    play.setAttribute('aria-pressed','true');
    timer = window.setInterval(() => {
      if (!host.isConnected) return stop();
      change(slider.valueAsNumber + 1);
    }, 40);
  };
  stop();
  return {
    stop,
    update(i: number, max: number) {
      slider.max = String(max);
      slider.value = String(i);
      output.textContent = i + ' / ' + max;
      if (i === max) {
        stop();
        if (document.activeElement === step || document.activeElement === end) play.focus({preventScroll:true});
      }
      step.disabled = end.disabled = i === max;
    },
  };
}
