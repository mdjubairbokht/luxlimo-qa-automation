import { WebDriver } from 'selenium-webdriver';

export interface Viewport { name: string; width: number; height: number; mobile: boolean }

export const VIEWPORTS: Viewport[] = [
  { name: 'phone', width: 375, height: 812, mobile: true },
  { name: 'tablet', width: 768, height: 1024, mobile: true },
  { name: 'laptop', width: 1366, height: 768, mobile: false },
];

type DevTools = WebDriver & { sendDevToolsCommand?: (cmd: string, params: object) => Promise<void> };

/** True when the browser can emulate exact device sizes (Chrome/Edge via DevTools). */
export const canEmulate = (d: WebDriver): boolean => typeof (d as DevTools).sendDevToolsCommand === 'function';

/**
 * Emulates an exact viewport (works below the ~500px minimum window width on Windows).
 * Chrome/Edge only — call canEmulate() first.
 */
export async function emulateViewport(d: WebDriver, v: Viewport): Promise<void> {
  await (d as DevTools).sendDevToolsCommand!('Emulation.setDeviceMetricsOverride', {
    width: v.width, height: v.height, deviceScaleFactor: 1, mobile: v.mobile,
  });
}

/** Page width beyond the viewport, in px (0 = no sideways scrolling). */
export async function horizontalOverflow(d: WebDriver): Promise<number> {
  return d.executeScript<number>('return Math.max(0, document.documentElement.scrollWidth - window.innerWidth);');
}
