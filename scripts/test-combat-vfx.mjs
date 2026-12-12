// Run with --baseline on the previous build to capture matching comparison frames.
// The default run is offline. For --three run scripts/install-studio-ui.mjs
// first and provide Three r160 at ./three.min.js or set THREE_JS to its path.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));
const baseline = process.argv.includes('--baseline');
const three = process.env.THREE_JS || (process.argv.includes('--three') ? 'three.min.js' : null);
const label = (baseline ? 'before' : 'after') + (three ? '-three' : '');
const origin = 'http://127.0.0.1';
const frames = process.argv.includes('--no-shots') ? [] : [
  ['zmey', 'cast', .59, 70],
  ['ivan', 'attack', .46, 79],
  ['pike', 'cast', .49, 63],
  ['mavka', 'cast', 1.94, 34, true],
  ['fox', 'cast', 1.78, 53, true],
  ['crayfish', 'cast', .77, 77, true],
];
if (frames.length && process.argv.includes('--extra')) {
  for (const [hero, time] of Object.entries({ hare:.55, ivasyk:1.51, kolobok:1.66, masha:1.34, magpie:1.42, ryaba:1.71, ivan:.83 })) {
    frames.push([hero, 'cast', time, 65, true]);
  }
}
await fs.mkdir('qa-screenshots', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const mobile = width < 800;
    const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
    const errors = [];
    page.on('pageerror', err => errors.push(err.stack || err.message));
    await page.route('**/*', route => {
      const { origin: site, pathname } = new URL(route.request().url());
      if (site === origin && /^\/[\w.-]+\.(?:html|css|js)$/.test(pathname)) {
        if (baseline && process.env.BASELINE_JS && pathname === '/studio-ui.js') {
          return route.fulfill({ path: process.env.BASELINE_JS, contentType: 'application/javascript' });
        }
        return route.fulfill({ path: path.join(docs, pathname.slice(1)) });
      }
      if (three && route.request().url() === 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js') {
        return route.fulfill({ path: three });
      }
      return route.abort();
    });
    await page.goto(origin + '/index.html?hero=zmey');
    assert.deepEqual(errors, []);
    console.log(width, await page.evaluate(() => {
      cancelAnimationFrame(raf);
      return [backend, Object.keys(info).length];
    }));
    if (three) {
      assert.equal(await page.evaluate(() => backend), 'three');
      const called = await page.evaluate(() => {
        const draw = window.magpieNativeDraw;
        let calls = 0;
        window.magpieNativeDraw = (...args) => { calls++; return draw(...args); };
        try {
          paused = true;
          frame(performance.now());
        } finally {
          cancelAnimationFrame(raf);
          window.magpieNativeDraw = draw;
        }
        return calls;
      });
      assert.equal(called, 1, 'Missing Three VFX hook. Run node scripts/install-studio-ui.mjs');
    }
    for (const shot of mobile ? frames.slice(1, 3) : frames) {
      const [hero, action] = shot;
      const data = await page.evaluate(([hero, action, time, yaw, seconds]) => {
        load(hero);
        document.querySelector('#stars [data-star="3"]').click();
        training.enabled = true;
        training.preset = 'near';
        setClip(action);
        attackIndex = 0;
        state.yaw = yaw;
        auto = false;
        viewer._forgeCamera = null;
        seekTo(seconds ? time : clipDuration() * time);
        frame(performance.now());
        cancelAnimationFrame(raf);
        return { time: clock, rank: star, added: window.forgeVfxV2?.commands().length };
      }, shot);
      assert.equal(data.rank, 3);
      console.log(hero, action, data);
      const clip = await page.locator('#viewport').boundingBox();
      await page.screenshot({clip, path: `qa-screenshots/${label}-${width}-${hero}-${action}.png` });
    }
    if (!baseline && !process.argv.includes('--shots-only')) await checkRoster(page, mobile);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}

async function checkRoster(page, mobile) {
  const { roster, profiles } = await page.evaluate(() => ({
    roster: Object.keys(info).sort(),
    profiles: window.forgeVfxV2.ids().sort(),
  }));
  assert.deepEqual(profiles, roster, 'Every live hero needs its own VFX profile');
  const report = await page.evaluate(({ roster, mobile }) => {
    const api = window.forgeVfxV2, limit = mobile ? 26 : 48;
    let frames = 0, peak = 0, dropped = 0;
    const failures = [];
    function check(time) {
      seekTo(time);
      sceneParticles();
      const cmds = api.commands(), a = api.audit();
      const expect = (ok, reason) => {
        if (!ok) throw Error([id,star,clip,time,reason,JSON.stringify(a)].join(' '));
      };
      expect(a.hero === id && a.clip === clip && a.star === star && a.count === cmds.length, 'stale frame');
      expect(a.small === mobile && a.budget === limit && cmds.length <= limit, 'invalid budget');
      expect(a.rejected === 0, 'malformed detail');
      dropped += a.dropped;
      if (clip === 'idle' || clip === 'death' || !time || time === clipDuration()) {
        expect(!cmds.length, 'lingering detail');
      }
      for (const fx of cmds) {
        const sizes = { glow:[fx.r], ground:[fx.rx,fx.rz], ribbon:[fx.w] }[fx.kind];
        expect(sizes?.every(x => Number.isFinite(x) && x > 0), 'invalid size or kind');
        expect(Number.isFinite(fx.a) && fx.a > 0 && fx.a <= 1, 'invalid opacity');
        const points = fx.kind === 'ribbon' ? fx.pts : [fx.p];
        expect(points.length >= (fx.kind === 'ribbon' ? 2 : 1) &&
          points.every(p => p.length === 3 && p.every(Number.isFinite) && p[1] >= 0), 'invalid position');
      }
      frames++;
      peak = Math.max(peak, cmds.length);
      return cmds;
    }
    training.enabled = true;
    for (const hero of roster) {
      load(hero);
      for (const rank of [1,2,3]) {
        document.querySelector(`#stars [data-star="${rank}"]`).click();
        if (star !== rank || id !== hero) throw Error('Wrong hero or rank: ' + hero + ' ' + rank);
        for (const action of ['attack','cast','idle','death']) {
          training.preset = 'near';
          training.cache = '';
          setClip(action);
          attackIndex = 0;
          if (action === 'idle' || action === 'death') {
            check(clipDuration() * .45);
            continue;
          }
          const d = clipDuration();
          let reference;
          for (let i = 0; i <= 20; i++) {
            const time = i === 20 ? d : d * i / 20;
            const commands = check(time);
            if (commands.length && !reference) reference = { time, json: JSON.stringify(commands) };
          }
          if (!reference) failures.push([hero,rank,action,'empty']);
          else if (JSON.stringify(check(reference.time)) !== reference.json) {
            failures.push([hero,rank,action,'non-deterministic seek']);
          }
        }
      }
    }
    return { heroes: roster.length, frames, peak, dropped, failures };
  }, { roster, mobile });
  console.log(report);
  assert.deepEqual(report.failures, []);
}
