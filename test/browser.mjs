// Whether a browser really starts here. `npm ci` installs Playwright without one, so the package alone proves nothing.
// The CI job that installs a browser sets DS7_TEST_BROWSER=required: there a missing browser fails instead of skipping.
import { createRequire } from 'node:module';

const start = async () => {
  // Playwright needs Node 20, and on Node 18 loading it exits the process
  if (Number(process.versions.node.split('.')[0]) < 20) return 'Playwright needs Node.js 20';
  try {
    const { chromium } = createRequire(import.meta.url)('playwright');
    await (await chromium.launch()).close();
    return false;
  } catch (e) {
    return `no browser: ${e.message.split('\n')[0]}`;
  }
};

// false when a browser starts, else the reason, as the `skip` option of a test takes it
export const noBrowser = await start();
if (noBrowser && process.env.DS7_TEST_BROWSER === 'required') throw new Error(noBrowser);
