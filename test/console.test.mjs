// `ds7 console`: browser complaints on every page of the build. Without Playwright it says how to install it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { site, put, bin, tmp } from './helpers.mjs';
import { noBrowser } from './browser.mjs';

// Found without loading it: on Node 18 loading Playwright exits the process
const req = createRequire(import.meta.url);
let found = false;
try {
  req.resolve('playwright');
  found = true;
} catch {
  /* not installed: only the message is tested */
}
const run = (dir, env = {}, extra = []) => {
  const r = spawnSync(process.execPath, [bin, 'console', '--widths', '390', ...extra], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, CI: '', ...env },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

test(
  'console says how to install Playwright when it is missing, and fails only on CI',
  { skip: found },
  (t) => {
    const dir = site(t);
    const r = run(dir);
    assert.equal(r.status, 0);
    assert.match(r.out, /npm install --save-dev playwright/);
    assert.equal(run(dir, { CI: 'true' }).status, 1);
  },
);

test(
  'console reports a console error and passes a message listed in console.allow',
  { skip: noBrowser },
  (t) => {
    const dir = site(t);
    put(
      dir,
      '.output/public/about/index.html',
      '<!doctype html><body><script>console.error("boom")</script></body>',
    );
    const r = run(dir);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /console-error: boom/);
    put(dir, 'ds7.config.json', JSON.stringify({ console: { allow: ['boom'], warnings: false } }));
    assert.doesNotMatch(run(dir).out, /boom/);
  },
);

test(
  'console consent flow reports missing and blocked consent choices',
  { skip: noBrowser },
  (t) => {
    const dir = site(t);
    put(
      dir,
      '.output/public/index.html',
      '<!doctype html><html><body><main>Home</main></body></html>',
    );
    const missing = run(dir, {}, ['--consent']);
    assert.equal(missing.status, 1, missing.out);
    assert.match(missing.out, /consent-banner-missing/);
    assert.match(missing.out, /consent-choice-missing/);

    put(
      dir,
      '.output/public/index.html',
      `<!doctype html><html><body>
        <aside data-ds7-consent="banner">
          <button data-ds7-consent="accept" onclick="localStorage.setItem('consent','accepted')">Accept</button>
          <button data-ds7-consent="reject" onclick="localStorage.setItem('consent','rejected')">Reject</button>
        </aside>
        <button data-ds7-consent="withdraw" onclick="localStorage.removeItem('consent')">Withdraw</button>
        <main>Home</main>
      </body></html>`,
    );
    put(
      dir,
      'ds7.config.json',
      JSON.stringify({
        console: {
          consent: {
            mode: 'require',
            withdrawal: true,
            storage: ['consent'],
          },
        },
      }),
    );
    const accepted = run(dir);
    assert.equal(accepted.status, 0, accepted.out);

    put(
      dir,
      '.output/public/index.html',
      `<!doctype html><html><body>
        <aside data-ds7-consent="banner">
          <button data-ds7-consent="accept" onclick="localStorage.setItem('consent','accepted')">Accept</button>
          <button data-ds7-consent="reject" onclick="localStorage.setItem('consent','rejected')">Reject</button>
        </aside>
        <button data-ds7-consent="withdraw">Withdraw without clearing consent</button>
        <main>Home</main>
      </body></html>`,
    );
    const withdrawn = run(dir);
    assert.equal(withdrawn.status, 1, withdrawn.out);
    assert.match(withdrawn.out, /consent-withdrawal-not-cleared/);
    assert.match(withdrawn.out, /consent/);

    put(
      dir,
      '.output/public/index.html',
      `<!doctype html><html><body>
        <aside data-ds7-consent="banner">
          <button data-ds7-consent="accept">Accept</button>
          <button data-ds7-consent="reject" onclick="const s=document.createElement('script');s.src='https://analytics.example.test/app.js';document.head.append(s)">Reject</button>
        </aside>
        <main>Home</main>
      </body></html>`,
    );
    const rejected = run(dir);
    assert.equal(rejected.status, 1, rejected.out);
    assert.match(rejected.out, /consent-third-party-after-reject/);
  },
);

test('console consent flow opens settings before withdrawal', { skip: noBrowser }, (t) => {
  const dir = site(t);
  put(
    dir,
    '.output/public/index.html',
    `<!doctype html><html><body>
        <aside data-ds7-consent="banner">
          <button data-ds7-consent="accept">Accept</button>
          <button data-ds7-consent="reject">Reject</button>
          <button data-ds7-consent="settings" onclick="document.querySelector('[data-ds7-consent=withdraw]').hidden=false">Settings</button>
          <button data-ds7-consent="withdraw" hidden onclick="localStorage.removeItem('consent')">Withdraw</button>
        </aside>
        <main>Home</main>
      </body></html>`,
  );
  put(
    dir,
    'ds7.config.json',
    JSON.stringify({
      console: {
        consent: {
          mode: 'require',
          withdrawal: true,
          storage: ['consent'],
        },
      },
    }),
  );
  const r = run(dir);
  assert.equal(r.status, 0, r.out);
});

for (const args of [['console'], ['lab'], ['pwa', '--verify'], ['svg', '--write', '--verify']]) {
  test(
    `${args.join(' ')} says how to install the browser when only Playwright is there`,
    { skip: !found || Number(process.versions.node.split('.')[0]) < 20 },
    (t) => {
      const dir = site(t);
      put(
        dir,
        'public/icon.svg',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><!-- c --><rect width="10" height="10"/></svg>',
      );
      const go = (CI) =>
        spawnSync(process.execPath, [bin, ...args], {
          cwd: dir,
          encoding: 'utf8',
          env: { ...process.env, CI, PLAYWRIGHT_BROWSERS_PATH: tmp(t) },
        });
      const local = go('');
      assert.equal(local.status, 0, local.stdout + local.stderr);
      assert.match(local.stdout, /Run: npx playwright install chromium/);
      assert.doesNotMatch(local.stderr, /Error/);
      assert.equal(go('true').status, 1);
    },
  );
}

test(
  'console lists controls past the edge of the screen, also in a section that clips them',
  { skip: noBrowser },
  (t) => {
    const dir = site(t);
    const page = (body) =>
      put(
        dir,
        '.output/public/about/index.html',
        `<!doctype html><html><head><link rel="icon" href="data:,"><style>body{margin:0} .row{display:flex} .row>*{flex:0 0 300px} @keyframes m{to{transform:translateX(-50%)}} .run{animation:m 9s linear infinite}</style></head><body>${body}</body></html>`,
      );
    page(`<section style="overflow:clip"><div class="row"><b>x</b><b>y</b><a class="lost" href="/">Call us</a></div></section>
<div class="row" style="overflow-x:auto"><b>x</b><b>y</b><a class="scrolls" href="/">s</a></div>
<div style="overflow:clip"><div class="row run"><b>x</b><b>y</b><a class="runs" href="/">r</a></div></div>
<div style="overflow:clip"><div class="row" inert><b>x</b><b>y</b><a class="closed" href="/">c</a></div></div>
<div style="overflow:clip"><div class="row slider"><b>x</b><b>y</b><a class="slide" href="/">c</a></div></div>`);
    const set = (console) => put(dir, 'ds7.config.json', JSON.stringify({ console }));
    set({ offscreenSkip: ['.slider'] });
    const r = run(dir);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /outside-screen: a\.lost "Call us"\n {2}\/about\/@390/);
    assert.doesNotMatch(r.out, /a\.(?:scrolls|runs|closed|slide)|wider-than-screen/);
    set({ offscreen: 'require', offscreenSkip: ['.slider'] });
    assert.equal(run(dir).status, 1);
    set({ offscreen: false });
    assert.doesNotMatch(run(dir).out, /outside-screen/);
    page('<main><div class="box" style="width:600px">wide</div></main>');
    set({});
    assert.match(run(dir).out, /wider-than-screen: div\.box "wide"/);
  },
);
