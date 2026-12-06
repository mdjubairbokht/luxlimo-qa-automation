import 'dotenv/config';

export type BrowserName = 'chrome' | 'firefox' | 'edge';
export type DeviceProfile = 'desktop' | 'mobile';

const str = (key: string, fallback: string): string => (process.env[key] ?? '').trim() || fallback;
const num = (key: string, fallback: number): number => {
  const v = Number(process.env[key]);
  return Number.isFinite(v) && process.env[key] !== '' ? v : fallback;
};
const bool = (key: string, fallback: boolean): boolean => {
  const v = (process.env[key] ?? '').trim().toLowerCase();
  return v === '' ? fallback : v === 'true' || v === '1' || v === 'yes';
};

/** Single source of truth for run configuration. Values come from .env or CI variables. */
export const config = Object.freeze({
  baseUrl: str('BASE_URL', 'https://luxlimotrans.com').replace(/\/+$/, ''),
  browser: str('BROWSER', 'chrome').toLowerCase() as BrowserName,
  headless: bool('HEADLESS', true),
  device: str('DEVICE', 'desktop').toLowerCase() as DeviceProfile,
  windowWidth: num('WINDOW_WIDTH', 1440),
  windowHeight: num('WINDOW_HEIGHT', 900),
  remoteUrl: str('SELENIUM_REMOTE_URL', ''),
  implicitWaitMs: num('IMPLICIT_WAIT_MS', 0),
  explicitWaitMs: num('EXPLICIT_WAIT_MS', 15000),
  pageLoadTimeoutMs: num('PAGE_LOAD_TIMEOUT_MS', 45000),
  allowSubmit: bool('ALLOW_SUBMIT', false),
  testUserEmail: str('TEST_USER_EMAIL', ''),
  testUserPassword: str('TEST_USER_PASSWORD', ''),
  reportsDir: 'reports',
});

export const url = (path = '/'): string => `${config.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
