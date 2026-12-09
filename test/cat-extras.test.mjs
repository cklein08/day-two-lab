import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

// Stub stylesheet loading and isolate browser globals without changing the feature logic.
const source = (await readFile(new URL('../scripts/cat-extras.js', import.meta.url), 'utf8'))
  .replace("import { loadCSS } from './aem.js';", '')
  .replace('export default async function', 'async function');

class Element extends EventTarget {
  constructor(tagName = 'div') {
    super();
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.style = { setProperty() {} };
    this.className = '';
    this.textContent = '';
    this.bounds = {
      left: 100, top: 100, width: 400, height: 300,
    };
    this.classList = {
      contains: (name) => this.className.split(' ').includes(name),
      add: (name) => { if (!this.classList.contains(name)) this.className += ` ${name}`; },
      remove: (name) => { this.className = this.className.split(' ').filter((c) => c !== name).join(' '); },
    };
  }

  setAttribute(name, value) { this.attributes[name] = String(value); }

  getAttribute(name) { return this.attributes[name]; }

  append(...children) {
    children.forEach((child) => {
      child.parentElement = this;
      this.children.push(child);
    });
  }

  after(child) { this.parentElement.append(child); }

  remove() {
    this.parentElement.children = this.parentElement.children.filter((child) => child !== this);
  }

  click() { this.dispatchEvent(new Event('click')); }

  getBoundingClientRect() { return this.bounds; }
}

async function setup({
  reduced = false, fine = true, blockedStorage = false, saved = null,
} = {}) {
  const document = new EventTarget();
  document.body = new Element('body');
  document.documentElement = new Element('html');
  document.documentElement.clientWidth = 1200;
  document.hidden = false;
  document.createElement = (tag) => new Element(tag);
  document.createElementNS = (ns, tag) => new Element(tag);
  const picture = new Element('picture');
  const image = new Element('img');
  const paragraph = new Element('p');
  paragraph.append(picture);
  picture.append(image);
  image.closest = (selector) => (selector === 'picture' ? picture : null);
  const intro = { querySelector: () => image };
  const descendants = (root) => root.children.flatMap((child) => [child, ...descendants(child)]);
  const findAll = (selector) => descendants(document.body)
    .filter((element) => element.classList.contains(selector.slice(1)));
  document.querySelectorAll = findAll;
  document.querySelector = (selector) => (selector.startsWith('main >') ? intro : findAll(selector)[0]);
  const window = new EventTarget();
  window.hlx = { codeBasePath: '' };
  window.innerWidth = 1200;
  window.innerHeight = 800;
  const media = new Map();
  window.matchMedia = (query) => {
    if (!media.has(query)) {
      const item = new EventTarget();
      item.matches = query.includes('reduced-motion') ? reduced : fine;
      media.set(query, item);
    }
    return media.get(query);
  };
  const values = { 'purr-theme': saved };
  const storage = {
    getItem: (key) => { if (blockedStorage) throw new Error('Storage blocked'); return values[key]; },
    setItem: (key, value) => { if (blockedStorage) throw new Error('Storage blocked'); values[key] = value; },
  };
  const warnings = [];
  const jobs = new Map();
  let time = 0;
  let id = 0;
  let frames = 0;
  const schedule = (callback, delay) => {
    id += 1;
    jobs.set(id, { callback, at: time + delay });
    return id;
  };
  const context = {
    window,
    document,
    localStorage: storage,
    console: { warn: (...args) => warnings.push(args) },
    loadCSS: async () => {},
    setTimeout: schedule,
    clearTimeout: (job) => jobs.delete(job),
    requestAnimationFrame: (callback) => schedule(() => { frames += 1; callback(); }, 16),
    cancelAnimationFrame: (job) => jobs.delete(job),
  };
  vm.runInNewContext(`${source}\nglobalThis.initialize = initCatExtras;`, context);
  await context.initialize();
  return {
    document,
    window,
    image,
    paragraph,
    media,
    values,
    warnings,
    find: (selector) => findAll(selector)[0],
    all: findAll,
    frames: () => frames,
    tick: (duration) => {
      const end = time + duration;
      let next = [...jobs.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      while (next && next[1].at <= end) {
        const [jobId, job] = next;
        jobs.delete(jobId);
        time = job.at;
        job.callback();
        [next] = [...jobs.entries()].sort((a, b) => a[1].at - b[1].at);
      }
      time = end;
    },
  };
}

test('follower clamps, settles, sleeps, wakes and responds to visibility/preferences', async () => {
  const page = await setup();
  const cat = page.find('.follower-cat');
  const move = () => page.window.dispatchEvent(Object.assign(new Event('pointermove'), {
    clientX: 5000, clientY: 5000, pointerType: 'mouse',
  }));
  move();
  page.tick(1000);
  assert.equal(cat.style.transform, 'translate(1136px, 748px)');
  const settledFrames = page.frames();
  page.tick(500);
  assert.equal(page.frames(), settledFrames);
  page.tick(2000);
  assert.equal(cat.classList.contains('asleep'), true);
  move();
  assert.equal(cat.classList.contains('asleep'), false);
  page.document.hidden = true;
  page.document.dispatchEvent(new Event('visibilitychange'));
  const hiddenFrames = page.frames();
  page.tick(100);
  assert.equal(cat.hidden, true);
  assert.equal(page.frames(), hiddenFrames);
  page.document.hidden = false;
  page.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(cat.hidden, false);
  const motion = page.media.get('(prefers-reduced-motion: reduce)');
  motion.matches = true;
  motion.dispatchEvent(new Event('change'));
  assert.equal(cat.hidden, true);
});

test('hero secret requires five quick activations and cancels motion when preferences change', async () => {
  const page = await setup();
  const pet = page.paragraph.children.find((element) => element.tagName === 'BUTTON');
  assert.match(pet.getAttribute('aria-label'), /five quick pats/);
  for (let i = 0; i < 4; i += 1) pet.click();
  assert.equal(page.find('.cat-toast').textContent, '');
  page.tick(2501);
  pet.click();
  assert.equal(page.find('.cat-toast').textContent, '');
  for (let i = 0; i < 4; i += 1) pet.click();
  assert.match(page.find('.cat-toast').textContent, /found the secret/);
  assert.equal(page.all('.confetti-paw').length, 18);
  assert.equal(page.image.classList.contains('purring'), true);
  const motion = page.media.get('(prefers-reduced-motion: reduce)');
  motion.matches = true;
  motion.dispatchEvent(new Event('change'));
  assert.equal(page.all('.confetti-paw').length, 0);
  assert.equal(page.image.classList.contains('purring'), false);
  for (let i = 0; i < 5; i += 1) pet.click();
  assert.equal(page.all('.confetti-paw').length, 0);
  assert.match(page.find('.cat-toast').textContent, /found the secret/);
  page.tick(3500);
  assert.equal(page.find('.cat-toast').textContent, '');
});

test('blocked storage reports both failures without aborting controls', async () => {
  const page = await setup({ blockedStorage: true, reduced: true });
  assert.equal(page.warnings.length, 1);
  assert.equal(page.find('.follower-cat').hidden, true);
  page.find('.night-toggle').click();
  assert.equal(page.document.documentElement.dataset.theme, 'night');
  assert.equal(page.find('.night-toggle').getAttribute('aria-pressed'), 'true');
  assert.equal(page.warnings.length, 2);
  assert.equal(page.paragraph.children.some((element) => element.tagName === 'BUTTON'), true);
});

test('saved night mode restores and coarse pointers never start follower frames', async () => {
  const page = await setup({ saved: 'night', fine: false });
  assert.equal(page.document.documentElement.dataset.theme, 'night');
  assert.equal(page.find('.night-toggle').getAttribute('aria-pressed'), 'true');
  assert.equal(page.find('.follower-cat').hidden, true);
  page.tick(4000);
  assert.equal(page.frames(), 0);
  page.find('.night-toggle').click();
  assert.equal(page.values['purr-theme'], 'day');
  assert.equal(page.find('.night-toggle').getAttribute('aria-pressed'), 'false');
});
