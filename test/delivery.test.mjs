// `ds7 delivery`: checks a live server over HTTP. The tests run a local server, so they need no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { bare, bin, put, strip } from './helpers.mjs';

const HTML = '<!doctype html><link rel="stylesheet" href="/_nuxt/app.css"><p>x</p>';

// encoding: what the server answers to a client that accepts br; cache: whether it sends the DS7 cache headers
function serve(t, { encoding = 'br', cache = true, notFound = 404 } = {}) {
  const server = http.createServer((req, res) => {
    const known = req.url === '/' || req.url === '/_nuxt/app.css';
    if (!known) {
      res.writeHead(notFound);
      return res.end('missing');
    }
    const headers = {};
    if (cache)
      headers['cache-control'] =
        req.url === '/'
          ? 'public, max-age=0, must-revalidate'
          : 'public, max-age=31536000, immutable';
    const accepts = String(req.headers['accept-encoding'] ?? '');
    if (encoding && accepts.includes(encoding)) {
      headers['content-encoding'] = encoding;
      headers.vary = 'Accept-Encoding';
    }
    res.writeHead(200, headers);
    res.end(req.url === '/' ? HTML : 'body{}');
  });
  return new Promise((resolve) =>
    server.listen(0, '127.0.0.1', () => {
      t.after(() => server.close());
      resolve(`http://127.0.0.1:${server.address().port}`);
    }),
  );
}

// spawnSync would block the server above, so the CLI runs asynchronously
function run(cwd, args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [bin, 'delivery', ...args], { cwd });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('close', (status) => resolve({ status, out: strip(out) }));
  });
}

test('delivery passes a server with Brotli, DS7 cache headers and a 404', async (t) => {
  const url = await serve(t);
  const r = await run(bare(t), [url]);
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /compression br: \/_nuxt\/app\.css/);
});

test('delivery accepts Zstandard as modern compression', async (t) => {
  const r = await run(bare(t), [await serve(t, { encoding: 'zstd' })]);
  assert.equal(r.status, 0, r.out);
});

test('delivery fails a gzip-only server unless delivery.compression is "gzip"', async (t) => {
  const url = await serve(t, { encoding: 'gzip' });
  const dir = bare(t);
  const r = await run(dir, [url]);
  assert.equal(r.status, 1);
  assert.match(r.out, /served with gzip; Brotli \(br\) or Zstandard \(zstd\) expected/);
  put(dir, 'ds7.config.json', JSON.stringify({ delivery: { compression: 'gzip' } }));
  assert.equal((await run(dir, [url])).status, 0);
});

test('delivery fails an uncompressed answer, and compression "off" skips the check', async (t) => {
  const url = await serve(t, { encoding: null });
  const dir = bare(t);
  assert.match((await run(dir, [url])).out, /served without compression/);
  put(dir, 'ds7.config.json', JSON.stringify({ delivery: { compression: 'off' } }));
  assert.equal((await run(dir, [url])).status, 0);
});

test('delivery reports missing cache headers and a soft 404', async (t) => {
  const r = await run(bare(t), [await serve(t, { cache: false, notFound: 200 })]);
  assert.equal(r.status, 1);
  assert.match(r.out, /cache-html/);
  assert.match(r.out, /cache-hashed/);
  assert.match(r.out, /answered 200, expected 404/);
});

test('delivery: false in ds7.config.json turns the command off', async (t) => {
  const dir = bare(t);
  put(dir, 'ds7.config.json', JSON.stringify({ delivery: false }));
  const r = await run(dir, ['http://127.0.0.1:9/']);
  assert.equal(r.status, 0);
  assert.match(r.out, /off/);
});

test('delivery without a URL or seo.site prints the usage and fails', async (t) => {
  const r = await run(bare(t), []);
  assert.equal(r.status, 1);
  assert.match(r.out, /Usage: ds7 delivery/);
});

test('delivery says in one line that a server cannot be reached', async (t) => {
  const r = await run(bare(t), ['http://127.0.0.1:9/']);
  assert.equal(r.status, 1);
  assert.match(r.out, /^Cannot reach http:\/\/127\.0\.0\.1:9\//);
});
