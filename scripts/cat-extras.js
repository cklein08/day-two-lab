import { loadCSS } from './aem.js';

function createCatSVG() {
  const create = (tag, attributes) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    return element;
  };
  const svg = create('svg', {
    viewBox: '0 0 80 64',
    width: '64',
    height: '52',
    'aria-hidden': 'true',
    stroke: '#2b2438',
    'stroke-width': '3',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  const shapes = [
    ['path', { d: 'M10 22 L18 4 L30 16 Z M70 22 L62 4 L50 16 Z', fill: '#ff9a3c' }],
    ['ellipse', {
      cx: '40', cy: '36', rx: '30', ry: '24', fill: '#ffb15e',
    }],
    ['path', { d: 'M30 14 L33 22 M40 12 L40 21 M50 14 L47 22', stroke: '#e07b1f' }],
    ...['29', '51'].map((cx) => ['ellipse', {
      class: 'cat-eyes', cx, cy: '34', rx: '3', ry: '4', fill: '#2b2438',
    }]),
    ['path', { class: 'cat-sleepy', d: 'M24 35 Q29 39 34 35 M46 35 Q51 39 56 35', fill: 'none' }],
    ['path', { d: 'M37 42 L43 42 L40 46 Z', fill: '#ff7a6b', 'stroke-width': '2' }],
    ['path', {
      d: 'M40 46 Q36 51 32 49 M40 46 Q44 51 48 49 M14 42 L2 40 M14 46 L3 50 M66 42 L78 40 M66 46 L77 50',
      fill: 'none',
      'stroke-width': '2',
    }],
  ];
  shapes.forEach(([tag, attributes]) => svg.append(create(tag, attributes)));
  return svg;
}

function initNightMode() {
  const key = 'purr-theme';
  const root = document.documentElement;
  try {
    if (localStorage.getItem(key) === 'night') root.dataset.theme = 'night';
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Cat theme preference could not be read; using the current theme.', error);
  }

  const button = document.createElement('button');
  button.className = 'night-toggle';
  button.type = 'button';
  const updateLabel = () => {
    const night = root.dataset.theme === 'night';
    button.textContent = 'Night mode';
    button.setAttribute('aria-pressed', String(night));
  };
  button.addEventListener('click', () => {
    const theme = root.dataset.theme === 'night' ? 'day' : 'night';
    root.dataset.theme = theme;
    updateLabel();
    try {
      localStorage.setItem(key, theme);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('Cat theme preference could not be saved; this change applies to this page only.', error);
    }
  });
  updateLabel();
  document.body.append(button);
}

function initFollowerCat(reducedMotion) {
  const finePointer = window.matchMedia('(pointer: fine)');
  const cat = document.createElement('div');
  cat.className = 'follower-cat';
  cat.setAttribute('aria-hidden', 'true');
  cat.hidden = true;
  const sleepy = document.createElement('span');
  sleepy.className = 'follower-zzz';
  sleepy.textContent = 'z z z';
  cat.append(createCatSVG(), sleepy);
  document.body.append(cat);

  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let frame = 0;
  let idleTimer;
  const clamp = (value, limit) => Math.max(0, Math.min(value, Math.max(0, limit)));
  const render = () => {
    cat.style.transform = `translate(${x}px, ${y}px)`;
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    clearTimeout(idleTimer);
  };
  const tick = () => {
    frame = 0;
    x += (targetX - x) * 0.15;
    y += (targetY - y) * 0.15;
    if (Math.abs(targetX - x) + Math.abs(targetY - y) < 0.5) {
      x = targetX;
      y = targetY;
    } else {
      frame = requestAnimationFrame(tick);
    }
    render();
  };
  const wake = () => {
    cat.classList.remove('asleep');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      cat.classList.add('asleep');
      cancelAnimationFrame(frame);
      frame = 0;
    }, 3500);
  };
  const onMove = (event) => {
    if (cat.hidden || event.pointerType === 'touch') return;
    targetX = clamp(event.clientX + 24, document.documentElement.clientWidth - 64);
    targetY = clamp(event.clientY + 24, window.innerHeight - 52);
    wake();
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const resize = () => {
    targetX = clamp(targetX, document.documentElement.clientWidth - 64);
    targetY = clamp(targetY, window.innerHeight - 52);
    x = clamp(x, document.documentElement.clientWidth - 64);
    y = clamp(y, window.innerHeight - 52);
    render();
  };
  const update = () => {
    stop();
    cat.hidden = reducedMotion.matches || !finePointer.matches || document.hidden;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', resize);
    if (!cat.hidden) {
      resize();
      wake();
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('resize', resize);
    }
  };
  x = clamp(window.innerWidth - 120, document.documentElement.clientWidth - 64);
  y = clamp(window.innerHeight - 100, window.innerHeight - 52);
  targetX = x;
  targetY = y;
  finePointer.addEventListener('change', update);
  reducedMotion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  update();
}

function burstPaws(image) {
  const rect = image.getBoundingClientRect();
  for (let i = 0; i < 18; i += 1) {
    const paw = document.createElement('span');
    paw.className = 'confetti-paw';
    paw.setAttribute('aria-hidden', 'true');
    paw.style.left = `${rect.left + rect.width / 2}px`;
    paw.style.top = `${rect.top + rect.height / 2}px`;
    paw.style.setProperty('--dx', `${(Math.random() - 0.5) * 360}px`);
    paw.style.setProperty('--dy', `${-120 - Math.random() * 220}px`);
    paw.style.setProperty('--rot', `${(Math.random() - 0.5) * 540}deg`);
    document.body.append(paw);
    setTimeout(() => paw.remove(), 1600);
  }
}

function initHeroEasterEgg(reducedMotion) {
  const intro = document.querySelector('main > .section:first-child > .default-content-wrapper:has(> h1)');
  const image = intro?.querySelector(':scope > p > picture:first-child img');
  if (!image || image.closest('a')) return;
  const picture = image.closest('picture');
  picture.parentElement.classList.add('cat-photo');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hero-cat-pet';
  button.setAttribute('aria-label', 'Pet the cat; five quick pats reveal a surprise');
  picture.after(button);

  const toast = document.createElement('div');
  toast.className = 'cat-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-atomic', 'true');
  document.body.append(toast);
  let clicks = 0;
  let resetTimer;
  let toastTimer;
  let purrTimer;
  const stopMotion = () => {
    image.classList.remove('purring');
    document.querySelectorAll('.confetti-paw').forEach((paw) => paw.remove());
    clearTimeout(purrTimer);
  };
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) stopMotion();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    stopMotion();
    clearTimeout(resetTimer);
    clearTimeout(toastTimer);
    clicks = 0;
    toast.classList.remove('show');
    toast.textContent = '';
  });
  button.addEventListener('click', () => {
    clicks += 1;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { clicks = 0; }, 2500);
    if (clicks < 5) return;
    clicks = 0;
    clearTimeout(toastTimer);
    toast.textContent = 'Purrrr... you found the secret. Treats are on us.';
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      toast.textContent = '';
    }, 3500);
    if (!reducedMotion.matches) {
      stopMotion();
      image.classList.add('purring');
      purrTimer = setTimeout(() => image.classList.remove('purring'), 2500);
      burstPaws(image);
    }
  });
}

export default async function initCatExtras() {
  if (document.body.classList.contains('cat-extras-ready')) return;
  await loadCSS(`${window.hlx.codeBasePath}/styles/cat-extras.css`);
  document.body.classList.add('cat-extras-ready');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  initNightMode();
  initFollowerCat(reducedMotion);
  initHeroEasterEgg(reducedMotion);
}
