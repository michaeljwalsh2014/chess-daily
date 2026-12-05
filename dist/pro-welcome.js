import { animateCelebration } from './daily-goals.js?v=20261204-pro-welcome';

const features = [
  {
    title: 'Play every bot',
    description: 'Pick any bot and set a custom clock from Play. In Settings, try every board and piece set, including Castle Guard.',
  },
  {
    title: 'Earn coins from game reviews',
    description: 'Pro gives you 2 coins for every qualifying review, with no daily cap. Review a game longer than 10 moves for 30 active seconds, then choose Finish review.',
  },
  {
    title: 'Try Beat the Bot',
    description: 'Pick Easier, Normal, or Harder for a daily opponent matched to your level. Your first win earns coins you can spend in the Store.',
  },
];

export function openProWelcome(onClose) {
  if (document.querySelector('#pro-welcome')) return;

  const previousFocus = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'pro-welcome';
  dialog.setAttribute('aria-labelledby', 'pro-welcome-title');
  dialog.innerHTML = `<div class="pro-welcome-card">
    <h2 id="pro-welcome-title" tabindex="-1">Yay, Michael gave you access to Pro!</h2>
    <p id="pro-welcome-detail"></p>
    <div class="pro-welcome-actions" hidden>
      <button class="button primary" type="button">See new features</button>
      <button class="button secondary" type="button">Skip</button>
    </div>
  </div>`;
  const title = dialog.querySelector('h2');
  const detail = dialog.querySelector('p');
  const actions = dialog.querySelector('.pro-welcome-actions');
  const [next, skip] = actions.querySelectorAll('button');
  let step = -1;
  let canvas;

  next.onclick = () => {
    step++;
    if (step === features.length) return dialog.close();
    title.textContent = features[step].title;
    detail.textContent = features[step].description;
    next.textContent = step === features.length - 1 ? 'Done' : 'Next';
    skip.textContent = 'Skip tour';
    title.focus();
  };
  skip.onclick = () => dialog.close();

  document.body.append(dialog);
  dialog.showModal();
  title.focus();

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    dialog.prepend(canvas);
    animateCelebration(canvas, true);
  }

  const timer = setTimeout(() => {
    canvas?.remove();
    actions.hidden = false;
  }, 3000);

  dialog.addEventListener('close', () => {
    clearTimeout(timer);
    dialog.remove();
    if (previousFocus instanceof HTMLElement && previousFocus !== document.body && previousFocus.isConnected) {
      previousFocus.focus();
    }
    onClose();
  }, { once: true });
}
