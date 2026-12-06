import { WebDriver } from 'selenium-webdriver';

/**
 * Holds the WebDriver for the test that is currently running.
 * hooks.ts opens a fresh browser before each test and closes it after,
 * so tests never share cookies, drafts or login state.
 */
let current: WebDriver | null = null;

export function setDriver(d: WebDriver | null): void {
  current = d;
}

export function driver(): WebDriver {
  if (!current) throw new Error('No WebDriver session. Is src/core/hooks.ts loaded (see .mocharc.cjs)?');
  return current;
}
