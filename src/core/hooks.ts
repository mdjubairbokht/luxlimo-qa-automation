import * as fs from 'fs';
import * as path from 'path';
import { Context } from 'mocha';
import { createDriver } from './DriverFactory';
import { setDriver, driver } from './session';
import { config } from '../config/env';
import { log } from '../utils/logger';

// mochawesome's helper for attaching screenshots/notes to a test in the HTML report
// eslint-disable-next-line @typescript-eslint/no-var-requires
const addContext: (ctx: Context, value: unknown) => void = require('mochawesome/addContext');

const SHOTS_DIR = path.join(config.reportsDir, 'screenshots');

/** Mocha root hooks — loaded for every spec via .mocharc.cjs `require`. */
export const mochaHooks = {
  beforeAll(): void {
    fs.mkdirSync(SHOTS_DIR, { recursive: true });
    log.info(`Run: ${config.baseUrl} | ${config.browser} | headless=${config.headless} | device=${config.device}` +
      (config.remoteUrl ? ` | grid=${config.remoteUrl}` : ''));
  },

  async beforeEach(this: Context): Promise<void> {
    setDriver(await createDriver());
  },

  async afterEach(this: Context): Promise<void> {
    const test = this.currentTest;
    let d;
    try { d = driver(); } catch { return; }
    try {
      if (test && test.state === 'failed') {
        const png = await d.takeScreenshot();
        const safe = test.fullTitle().replace(/[^a-z0-9]+/gi, '_').slice(0, 120);
        const file = path.join(SHOTS_DIR, `${safe}_${Date.now()}.png`);
        fs.writeFileSync(file, png, 'base64');
        addContext(this, { title: 'Screenshot at failure', value: `data:image/png;base64,${png}` });
        addContext(this, { title: 'URL at failure', value: await d.getCurrentUrl() });
        log.error(`FAILED: ${test.fullTitle()} → ${file}`);
      }
    } catch (e) {
      log.warn(`Could not capture failure evidence: ${(e as Error).message}`);
    } finally {
      await d.quit().catch(() => undefined);
      setDriver(null);
    }
  },
};
