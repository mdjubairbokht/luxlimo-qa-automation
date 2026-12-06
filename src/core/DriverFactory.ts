import { Builder, WebDriver } from 'selenium-webdriver';
import * as chrome from 'selenium-webdriver/chrome';
import * as firefox from 'selenium-webdriver/firefox';
import * as edge from 'selenium-webdriver/edge';
import { config, BrowserName } from '../config/env';

/** Chrome DevTools device profile used when DEVICE=mobile (390×844, touch, iOS user agent). */
const MOBILE = { deviceName: 'iPhone 12 Pro' };

const COMMON_ARGS = ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--lang=en-US'];

/**
 * Builds a WebDriver for the configured browser.
 * Drivers (chromedriver, geckodriver, msedgedriver) are resolved automatically by
 * Selenium Manager, which ships with selenium-webdriver 4.6+. No manual driver install.
 */
export async function createDriver(browser: BrowserName = config.browser): Promise<WebDriver> {
  const builder = new Builder().forBrowser(browser === 'edge' ? 'MicrosoftEdge' : browser);

  if (browser === 'chrome') {
    const opts = new chrome.Options();
    opts.addArguments(...COMMON_ARGS, '--log-level=3');
    opts.excludeSwitches('enable-logging'); // hides Chrome's GPU / "DevTools listening" noise on Windows
    if (config.headless) opts.addArguments('--headless=new');
    if (config.device === 'mobile') opts.setMobileEmulation(MOBILE);
    else opts.addArguments(`--window-size=${config.windowWidth},${config.windowHeight}`);
    builder.setChromeOptions(opts);
  } else if (browser === 'edge') {
    const opts = new edge.Options();
    opts.addArguments(...COMMON_ARGS, '--log-level=3');
    opts.excludeSwitches('enable-logging');
    if (config.headless) opts.addArguments('--headless=new');
    opts.addArguments(`--window-size=${config.windowWidth},${config.windowHeight}`);
    builder.setEdgeOptions(opts);
  } else if (browser === 'firefox') {
    const opts = new firefox.Options();
    if (config.headless) opts.addArguments('-headless');
    opts.windowSize({ width: config.windowWidth, height: config.windowHeight });
    builder.setFirefoxOptions(opts);
  } else {
    throw new Error(`Unsupported BROWSER "${browser}". Use chrome, firefox or edge.`);
  }

  if (config.remoteUrl) builder.usingServer(config.remoteUrl); // Selenium Grid / cloud

  const driver = await builder.build();
  await driver.manage().setTimeouts({
    implicit: config.implicitWaitMs,
    pageLoad: config.pageLoadTimeoutMs,
    script: 30000,
  });
  if (browser !== 'chrome' || config.device !== 'mobile') {
    await driver.manage().window().setRect({ width: config.windowWidth, height: config.windowHeight });
  }
  return driver;
}
