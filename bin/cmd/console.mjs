#!/usr/bin/env node
// `ds7 console`: opens every generated page in a browser and fails on anything the browser complains about: console errors and
// warnings (hydration mismatches included), uncaught exceptions, failed requests and responses with status 400 or more.
// It also lists what a phone cannot show: a page wider than the window, and a link, button or field past its edge. A section
// that clips its content hides that from the page width, so each control is measured.
// Each page is loaded, scrolled to the end (so lazy parts run) and given a moment to settle, at each width.
//   ds7 console [--out .output/public] [--widths 1440,390] [--routes /,/about/] [--json]
// Settings: "console" in ds7.config.json: widths, warnings (true: warnings fail too, the default; false: errors only),
// allow (regular expressions of known, explained messages), offscreen ("warn", "require", false), offscreenSkip (selectors),
// and opt-in consent selectors and withdrawal storage under console.consent. Developer pages (seo.internal) are left out.
// `--consent` enables the consent flow in required mode for one run. Needs Playwright.
import fs from 'node:fs';
import path from 'node:path';
import { serve, routesOf } from '../lib/static-server.mjs';
import { loadConfig, internalRoutes } from '../lib/config.mjs';
import { conclude } from '../lib/report.mjs';
import { launchBrowser, requireOptional } from '../lib/optional.mjs';
import { arg, buildDir } from '../lib/cli.mjs';

const all = loadConfig();
const cfg = all.console;
const OUT = buildDir();
const WIDTHS = arg('widths') ? arg('widths').split(',').map(Number) : cfg.widths;
const playwright = requireOptional('playwright', 'ds7 console');
const ALLOWED = cfg.allow.map((s) => new RegExp(s));
const consentEnabled = process.argv.includes('--consent') || !cfg.consent.off;
const consentMode = process.argv.includes('--consent') ? 'require' : cfg.consent.mode;

const { base, close } = await serve(OUT);
const routes = arg('routes') ? arg('routes').split(',') : routesOf(OUT, internalRoutes(all));
const findings = [];
const advice = [];
// runs in the page
function outside(skip) {
  const root = document.documentElement;
  const view = root.clientWidth;
  const rtl = getComputedStyle(root).direction === 'rtl';
  const past = (x) => (rtl ? x < 0 : x > view);
  const name = (el) => {
    const text = (el.getAttribute('aria-label') ?? el.textContent).replace(/\s+/g, ' ').trim();
    const classes = [...el.classList].slice(0, 3).map((c) => `.${c}`);
    return el.tagName.toLowerCase() + classes.join('') + (text ? ` "${text.slice(0, 40)}"` : '');
  };
  // a row that scrolls sideways and text that runs across the screen bring their parts into view themselves
  const moves = (el) => {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true;
      if (p.getAnimations().some((a) => a.effect?.getComputedTiming().iterations === Infinity))
        return true;
    }
    return false;
  };
  const skipped = ['[aria-hidden="true"]', '[inert]', '[aria-roledescription]', ...skip].join();
  const lost = [...document.querySelectorAll('a[href], button, input, select, textarea, summary')]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || !past((r.left + r.right) / 2)) return false;
      if (getComputedStyle(el).visibility !== 'visible' || el.closest(skipped)) return false;
      return !moves(el);
    })
    .map(name);
  // only a page that can really be dragged sideways; the innermost parts name the cause
  let wide = [];
  if (root.scrollWidth > view + 1 && !/hidden|clip/.test(getComputedStyle(root).overflowX)) {
    const over = [...document.body.querySelectorAll('*')].filter((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.width && (rtl ? r.left < -1 : r.right > view + 1) && !el.closest(skipped) && !moves(el)
      );
    });
    wide = over.filter((el) => !over.some((o) => o !== el && el.contains(o))).map(name);
    if (!wide.length) wide = ['the page'];
  }
  return { lost: [...new Set(lost)].slice(0, 5), wide: [...new Set(wide)].slice(0, 3) };
}

const browser = await launchBrowser(playwright, 'ds7 console', close);
for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  for (const r of routes) {
    const pg = await ctx.newPage();
    const seen = new Set();
    const consentSeen = new Set();
    let thirdPartyRequests = new Set();
    const baseOrigin = new URL(base).origin;
    pg.on('request', (q) => {
      try {
        const external = new URL(q.url()).origin !== baseOrigin;
        if (external && (q.resourceType() === 'script' || q.resourceType() === 'document'))
          thirdPartyRequests.add(q.url());
      } catch {
        // not a URL or not browser network evidence
      }
    });
    const note = (rule, text) => {
      const detail = String(text).replace(/\s+/g, ' ').slice(0, 200);
      if (ALLOWED.some((re) => re.test(detail)) || seen.has(rule + detail)) return;
      seen.add(rule + detail);
      findings.push({ rule, where: `${r}@${w}`, detail });
    };
    const consentNote = (rule, detail) => {
      const key = rule + detail;
      if (consentSeen.has(key)) return;
      consentSeen.add(key);
      const item = { rule, where: `${r}@${w}`, detail };
      if (consentMode === 'warn') advice.push(item);
      else findings.push(item);
    };
    pg.on('pageerror', (e) => note('exception', e.message ?? e));
    pg.on('console', (m) => {
      if (m.type() === 'error') note('console-error', m.text());
      else if (m.type() === 'warning' && cfg.warnings) note('console-warning', m.text());
    });
    pg.on('requestfailed', (q) =>
      note('request-failed', `${q.url().replace(base, '')} ${q.failure()?.errorText ?? ''}`),
    );
    pg.on('response', (res) => {
      if (res.status() >= 400) note(`http-${res.status()}`, res.url().replace(base, ''));
    });
    try {
      await pg.goto(base + r, { waitUntil: 'load', timeout: 30000 });
      await pg.waitForTimeout(1000);
      await pg.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          scrollTo(0, y);
          await new Promise((ok) => setTimeout(ok, 60));
        }
        scrollTo(0, 0);
      });
      await pg.waitForTimeout(500);
      if (consentEnabled && consentMode !== 'off' && r === routes[0]) {
        const banner = pg.locator(cfg.consent.banner).first();
        const accept = pg.locator(cfg.consent.accept).first();
        const reject = pg.locator(cfg.consent.reject).first();
        const withdraw = pg.locator(cfg.consent.withdraw).first();
        const bannerVisible = (await banner.count()) > 0 && (await banner.isVisible());
        const acceptVisible = (await accept.count()) > 0 && (await accept.isVisible());
        const rejectVisible = (await reject.count()) > 0 && (await reject.isVisible());

        if (!bannerVisible)
          consentNote('consent-banner-missing', 'configured consent banner is absent');
        if (!acceptVisible || !rejectVisible)
          consentNote(
            'consent-choice-missing',
            `${acceptVisible ? '' : 'accept '}${rejectVisible ? '' : 'reject '}control is absent`.trim(),
          );
        if (thirdPartyRequests.size)
          consentNote(
            'consent-third-party-before-choice',
            [...thirdPartyRequests].slice(0, 3).join(', '),
          );

        if (acceptVisible) {
          await accept.click();
          await pg.waitForTimeout(300);
          await pg.evaluate((keys) => {
            for (const key of keys) {
              localStorage.removeItem(key);
              sessionStorage.removeItem(key);
              document.cookie = `${key}=; Max-Age=0; Path=/`;
            }
          }, cfg.consent.storage);
        }
        if (rejectVisible) {
          await pg.reload({ waitUntil: 'load', timeout: 30000 });
          thirdPartyRequests = new Set();
          await pg.waitForTimeout(300);
          const rejectAfterReload = pg.locator(cfg.consent.reject).first();
          if ((await rejectAfterReload.count()) > 0 && (await rejectAfterReload.isVisible()))
            await rejectAfterReload.click();
          await pg.waitForTimeout(300);
          const afterRejectRequests = [...thirdPartyRequests];
          if (afterRejectRequests.length)
            consentNote(
              'consent-third-party-after-reject',
              afterRejectRequests.slice(0, 3).join(', '),
            );
        }
        if (cfg.consent.withdrawal) {
          await pg.reload({ waitUntil: 'load', timeout: 30000 });
          await pg.waitForTimeout(300);
          let withdrawVisible = (await withdraw.count()) > 0 && (await withdraw.isVisible());
          if (!withdrawVisible && cfg.consent.settings) {
            const settings = pg.locator(cfg.consent.settings).first();
            if ((await settings.count()) > 0 && (await settings.isVisible())) {
              await settings.click();
              await pg.waitForTimeout(300);
              withdrawVisible = (await withdraw.count()) > 0 && (await withdraw.isVisible());
            }
          }
          if (!withdrawVisible)
            consentNote('consent-withdrawal-missing', 'configured withdrawal control is absent');
          else {
            await withdraw.click();
            await pg.waitForTimeout(300);
            const state = await pg.evaluate(() => ({
              cookies: document.cookie,
              local: Object.keys(localStorage),
              session: Object.keys(sessionStorage),
            }));
            const configuredStorage = cfg.consent.storage;
            const remaining = configuredStorage.filter(
              (key) =>
                state.local.includes(key) ||
                state.session.includes(key) ||
                state.cookies
                  .split(';')
                  .map((part) => part.trim().split('=')[0])
                  .includes(key),
            );
            if (remaining.length)
              consentNote(
                'consent-withdrawal-not-cleared',
                `configured consent storage remains: ${remaining.join(', ')}`,
              );
          }
        }
      }
      if (cfg.offscreen !== 'off') {
        const { lost, wide } = await pg.evaluate(outside, cfg.offscreenSkip);
        const list = cfg.offscreen === 'require' ? findings : advice;
        const where = `${r}@${w}`;
        for (const detail of lost) list.push({ rule: 'outside-screen', where, detail });
        for (const detail of wide) list.push({ rule: 'wider-than-screen', where, detail });
      }
    } catch (e) {
      note('not-loaded', e.message);
    }
    await pg.close();
  }
  await ctx.close();
}
await browser.close();
close();

// one line per message, with the pages where it happens
function list(items) {
  const by = items.reduce((a, f) => ((a[`${f.rule}: ${f.detail}`] ||= []).push(f.where), a), {});
  for (const [line, where] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {
    console.log(`\n${line}`);
    console.log(
      `  ${where.slice(0, 8).join(', ')}${where.length > 8 ? ` +${where.length - 8}` : ''}`,
    );
  }
}

conclude({
  command: 'console',
  summary: (n) =>
    `console: ${routes.length} page(s) × ${WIDTHS.length} width(s), ${n ? `${n} problem(s)` : 'clean'}`,
  findings,
  notes: advice.map((f) => `${f.rule}: ${f.detail} (${f.where})`),
  show: (fresh) => {
    list(fresh);
    if (fresh.length)
      console.log('\nA known, explained message goes into console.allow in ds7.config.json.');
    if (advice.length) {
      console.log(
        '\nAdvice, does not fail: parts a visitor cannot reach at this width. console.offscreen "require" enforces, false silences.',
      );
      list(advice);
    }
  },
});
