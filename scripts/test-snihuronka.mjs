// Run install-studio-ui.mjs first. THREE_JS points to a local r160 browser
// bundle, CHROME_PATH optionally selects a system Chromium executable.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1';
const capture = !process.argv.includes('--no-shots');
const three = process.env.THREE_JS;
if (three) await fs.access(three);
if (capture) await fs.mkdir('qa-screenshots', { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  for (const renderer of [three ? 'three' : 'webgl', 'software']) {
    for (const width of [1440, 390]) {
      const mobile = width === 390;
      const page = await browser.newPage({
        viewport: { width, height: mobile ? 844 : 900 },
        isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
      });
      const errors = [];
      page.on('pageerror', e => errors.push(e.stack || e.message));
      if (renderer === 'software') await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          return type.includes('webgl') ? null : get.call(this, type, ...args);
        };
      });
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin === origin && ['/index.html', '/studio-ui.js', '/studio-ui.css'].includes(url.pathname)) {
          return route.fulfill({ path: fileURLToPath(new URL('../docs' + url.pathname, import.meta.url)) });
        }
        if (renderer === 'three' && url.href === 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js') {
          return route.fulfill({ path: three });
        }
        return route.abort();
      });
      await page.goto(origin + '/index.html?hero=snigur');
      assert.deepEqual(errors, []);
      assert.equal(await page.evaluate(() => { cancelAnimationFrame(raf); return backend; }), renderer);
      assert.equal(await page.locator('#mobilePick option[value=snigur]').count(), 1);
      assert.equal(await page.locator('#catalog [data-id=snigur]').count(), 1);
      const report = await page.evaluate(checkSnow, mobile);
      console.log('PASS', renderer, width, report);
      for (const shot of shots(mobile, renderer)) {
        await page.evaluate(drawSnow, shot);
        if (capture) {
          const clip = await page.locator('#viewport').boundingBox();
          await page.screenshot({ clip, path: `qa-screenshots/snow-${renderer}-${width}-${shot[0]}.png` });
        }
      }
      assert.deepEqual(await page.evaluate(() => {
        load('sivka');
        setClip('idle');
        seekTo(.2);
        sceneParticles();
        return [id, forgeVfxV2.audit().hero, forgeVfxV2.commands().length];
      }), ['sivka', 'sivka', 0], 'Effects leaked after changing heroes');
      await checkControls(page, mobile, renderer, width);
      assert.deepEqual(errors, []);
      await page.close();
    }
  }
} finally {
  await browser.close();
}

async function checkControls(page, mobile, renderer, width) {
  const passive = page.locator('#states [data-clip=passive]');
  const option = page.locator('#mobileClip option[value=passive]');
  async function pick(hero) {
    if (mobile) await page.locator('[data-tab=roster]').click();
    const picker = page.locator('#mobilePick');
    if (await picker.isVisible()) await picker.selectOption(hero);
    else await page.locator(`#catalog [data-id="${hero}"]`).click();
    assert.equal(await page.evaluate(() => id), hero);
  }
  await pick('snigur');
  assert.equal(await passive.count(), 1);
  assert.equal(await option.count(), 1);
  assert(await passive.isVisible(), 'Missing passive control');
  await passive.click();
  assert.equal(await page.evaluate(() => clip), 'passive');
  await page.evaluate(() => {
    seekTo(1.1);
    frame(performance.now());
    cancelAnimationFrame(raf);
  });
  if (capture && renderer !== 'software') {
    await page.screenshot({ path: `qa-screenshots/snow-${renderer}-${width}-ui.png`, fullPage: true });
  }
  await pick('sivka');
  assert.equal(await passive.count(), 0);
  assert.equal(await option.count(), 0);
}

function checkSnow(mobile) {
  const qa = window.snigurQA, fx = window.forgeVfxV2;
  const parts = [];
  let peak = 0, frames = 0;
  function expect(ok, reason) {
    if (!ok) throw Error([id, star, clip, clock, reason].join(' '));
  }
  expect(id === 'snigur' && qa && fx.ids().includes(id), 'Missing live hero');
  expect(document.documentElement.scrollWidth <= innerWidth + 2, 'Horizontal overflow');
  const socket = name => vfxPoint(viewer.W[viewer.jidx[name]], 0, 0, 0);
  const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  function sample(t) {
    seekTo(t);
    sceneParticles();
    const commands = fx.commands(), audit = fx.audit();
    expect(audit.hero === id && audit.star === star && audit.clip === clip, 'Stale FX');
    expect(!audit.rejected && !audit.dropped && commands.length <= (mobile ? 26 : 48), 'Bad FX budget or geometry '+JSON.stringify(audit));
    expect(viewer.W.every(m => m.every(Number.isFinite)), 'Invalid joint');
    for (const cmd of commands) {
      expect(['glow', 'ground', 'ribbon'].includes(cmd.kind), 'Block effect');
      expect((cmd.pts || [cmd.p]).every(p => p.every(Number.isFinite) && p[1] >= 0), 'Below floor');
    }
    peak = Math.max(peak, commands.length);
    frames++;
    return commands;
  }
  for (const rank of [1, 2, 3]) {
    document.querySelector('#stars [data-star="' + rank + '"]').click();
    expect(star === rank && viewer.star === rank, 'Rank switch');
    parts.push(qa.model.parts.filter(p => p.st[0] <= rank && rank <= p.st[1]).length);
    training.enabled = true;
    training.preset = 'near';
    setClip('idle');
    expect(!sample(.25).length, 'Lingering effects');
    const soles = () => ['L', 'R'].map(side =>
      vfxPoint(viewer.W[viewer.jidx[side + 'Foot']], 0, -.12, .047)[1]);
    expect(soles().every(y => Math.abs(y) < .01), 'Unplanted boots');
    setClip('walk');
    for (const fraction of [.12, .29, .55, .81]) {
      sample(clipDuration() * fraction);
      expect(Math.abs(Math.min(...soles())) < .012, 'Missing support foot');
    }
    for (const action of ['stun', 'knock', 'jump', 'victory']) {
      setClip(action);
      sample(clipDuration() * .39);
    }
    setClip('attack');
    attackIndex = 0;
    const launch = sample(.57);
    const origin = qa.releasePoint();
    expect(distance(origin, socket('StaffTip')) < .005 &&
      launch.some(f => f.kind === 'glow' && distance(f.p, origin) < .005), 'Detached projectile');
    const trail = sample(.78);
    expect(trail.length && distance(origin, qa.releasePoint()) < .005, 'Projectile follows moving staff');
    expect(qa.events().some(e => e.type === 'attack' && distance(e.point, qa.attackEnd()) < .005), 'Attack miss');
    expect(sample(1.02).length, 'Missing impact');
    training.preset = 'far';
    sample(1.02);
    expect(!qa.events().length && !qa.contact(), 'Out-of-range attack connected');
    setClip('cast');
    sample(1.22);
    expect(!qa.events().length, 'Out-of-range freeze');
    training.preset = 'near';
    setClip('cast');
    const targets = qa.events().filter(e => e.type === 'freeze');
    const frozen = (commands, e) => commands.some(f => f.kind === 'ground' &&
      Math.hypot(f.p[0] - e.point[0], f.p[2] - e.point[2]) < .02);
    const before = sample(1.05);
    expect(!targets.some(e => frozen(before, e)), 'Premature freeze');
    const frost = sample(1.22);
    expect(targets.length > 1 && targets.every(e => frozen(frost, e)), 'Missing close freeze');
    expect(frost.some(f => f.kind === 'ribbon' && distance(f.pts[0], socket('Mouth')) < .01), 'Detached breath');
    expect(!sample(clipDuration()).length, 'Cast cleanup');
    expect(JSON.stringify(sample(1.22)) === JSON.stringify(frost), 'Non-deterministic frost');
    qa.setShieldBreak(false);
    sample(2.84);
    expect(!qa.frozen(qa.targets()[0],2.84),'Freeze lingered without a broken shield');
    qa.setShieldBreak(true);
    sample(2.84);
    expect(qa.frozen(qa.targets()[0],2.84)===(rank===3),'Cast retaliation rank');
    setClip('passive');
    expect(sample(1.1).some(f => f.kind === 'ribbon'), 'Missing aura');
    setClip('hit');
    const shield = sample(.33);
    expect(shield.some(f => f.kind === 'ribbon') === (rank > 1), 'Wrong shield rank');
    sample(.56);
    const reply = sample(.96);
    expect(qa.events().some(e => e.type === 'retaliate') === (rank === 3), 'Shield retaliation');
    if (rank === 3) expect(frozen(reply, qa.contact()), 'Missing freeze on attacker');
    setClip('death');
    sample(.52 * clipDuration());
    const d = forgeDeathQA.audit();
    expect(d.hero === id && d.rank === rank && d.fragments > 0 && d.fragments <= d.budget, 'Death fragments');
    sample(clipDuration());
    expect(forgeDeathQA.audit().finished && !forgeDeathQA.audit().fragments, 'Death cleanup');
  }
  expect(parts[0] < parts[1] && parts[1] < parts[2], 'Missing rank geometry');
  return { parts, peak, frames };
}

function shots(mobile, renderer) {
  const common = [['idle', 3, 'idle', .35, 29], ['cast', 3, 'cast', 1.22, -59]];
  if (!capture || mobile || renderer === 'software') return common;
  return [...common,
    ['first', 1, 'idle', .35, 29], ['second', 2, 'idle', .35, 29],
    ['front', 3, 'idle', .35, 0], ['side', 3, 'idle', .35, -90],
    ['back', 3, 'idle', .35, 180], ['walk', 2, 'walk', .28, 54],
    ['portrait', 3, 'idle', .35, -18, 1.17],
    ['attack', 3, 'attack', .78, 70], ['near', 3, 'attack', .78, 57],
    ['aura', 3, 'passive', 1.1, 40, .78],
    ['shield', 2, 'hit', .33, 38], ['crack', 3, 'hit', .56, 61],
    ['retaliate', 3, 'hit', .96, 65],
  ];
}

function drawSnow([label, rank, action, t, yaw, zoom = 1]) {
  document.querySelector('#stars [data-star="' + rank + '"]').click();
  training.enabled = ['attack', 'cast', 'hit'].includes(action);
  training.preset = label === 'attack' ? 'auto' : 'near';
  setClip(action);
  attackIndex = 0;
  auto = false;
  Object.assign(state, { yaw, zoom, pitch: action === 'passive' ? 31 : 12 });
  viewer._forgeCamera = null;
  seekTo(t);
  frame(performance.now());
  cancelAnimationFrame(raf);
}
