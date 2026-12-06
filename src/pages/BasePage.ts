import { By, Locator, WebDriver, WebElement, until } from 'selenium-webdriver';
import { driver } from '../core/session';
import { config, url } from '../config/env';
import { log } from '../utils/logger';

/**
 * Shared behaviour for every page object: navigation, explicit waits and
 * resilient interactions. Page objects only describe *what* is on a page.
 */
export abstract class BasePage {
  /** Path relative to BASE_URL, e.g. "/booking". */
  protected abstract readonly path: string;

  protected get d(): WebDriver {
    return driver();
  }

  async open(query = ''): Promise<this> {
    const target = url(this.path) + query;
    log.step(`open ${target}`);
    await this.d.get(target);
    await this.waitForPageReady();
    return this;
  }

  /** Waits for document ready and for the site's full-screen limo preloader to finish. */
  async waitForPageReady(): Promise<void> {
    await this.d.wait(async () => (await this.d.executeScript('return document.readyState')) === 'complete',
      config.pageLoadTimeoutMs, 'document never reached readyState=complete');
    // The site adds class "done" when the loader STARTS fading, so don't trust it: wait until
    // nothing loader-like is covering the middle of the screen and every .preloader is fully hidden.
    await this.d.wait(async () => this.d.executeScript<boolean>(`
      const hidden = (el) => { const s = getComputedStyle(el);
        return s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.05; };
      if ([...document.querySelectorAll('.preloader')].some((p) => !hidden(p))) return false;
      const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      const cover = el && el.closest('[class*="preload" i],[id*="preload" i],[class*="loader" i],[id*="loader" i]');
      return !cover || hidden(cover);
    `), config.explicitWaitMs, 'loading screen did not finish').catch(() => log.warn('loading screen still visible; continuing'));
  }

  async title(): Promise<string> {
    return this.d.getTitle();
  }

  async currentPath(): Promise<string> {
    return new URL(await this.d.getCurrentUrl()).pathname;
  }

  protected async find(locator: Locator, timeout = config.explicitWaitMs): Promise<WebElement> {
    return this.d.wait(until.elementLocated(locator), timeout, `element not found: ${locator}`);
  }

  protected async findVisible(locator: Locator, timeout = config.explicitWaitMs): Promise<WebElement> {
    const el = await this.find(locator, timeout);
    await this.d.wait(until.elementIsVisible(el), timeout, `element not visible: ${locator}`);
    return el;
  }

  protected async findAll(locator: Locator): Promise<WebElement[]> {
    return this.d.findElements(locator);
  }

  protected async visibleCount(locator: Locator): Promise<number> {
    const els = await this.findAll(locator);
    const shown = await Promise.all(els.map((e) => e.isDisplayed().catch(() => false)));
    return shown.filter(Boolean).length;
  }

  /**
   * Waits until at least `min` elements matching the locator are visible, then returns how many are.
   * Use for content the page draws after load (wizard panels, mobile widgets). Returns the count
   * found when the timeout expires instead of throwing, so assertions report the real number.
   */
  protected async waitForVisibleCount(locator: Locator, min = 1, timeout = config.explicitWaitMs): Promise<number> {
    let count = 0;
    try {
      await this.d.wait(async () => {
        count = await this.visibleCount(locator);
        return count >= min;
      }, timeout);
    } catch {
      /* fall through with the last count */
    }
    return count;
  }

  protected async scrollIntoView(el: WebElement): Promise<void> {
    await this.d.executeScript('arguments[0].scrollIntoView({block:"center",inline:"nearest"})', el);
  }

  /** Click with scroll + wait; falls back to a JS click if an overlay intercepts it. */
  protected async click(locator: Locator | WebElement): Promise<void> {
    const el = locator instanceof WebElement ? locator : await this.findVisible(locator);
    await this.scrollIntoView(el);
    try {
      await this.d.wait(until.elementIsEnabled(el), config.explicitWaitMs);
      await el.click();
    } catch (e) {
      log.warn(`native click failed (${(e as Error).name}); using JS click`);
      await this.d.executeScript('arguments[0].click()', el);
    }
  }

  protected async type(locator: Locator, text: string, clear = true): Promise<void> {
    const el = await this.findVisible(locator);
    await this.scrollIntoView(el);
    if (clear) await el.clear();
    await el.sendKeys(text);
  }

  protected async text(locator: Locator): Promise<string> {
    return (await (await this.findVisible(locator)).getText()).trim();
  }

  protected async value(locator: Locator): Promise<string> {
    return (await (await this.find(locator)).getAttribute('value')) ?? '';
  }

  protected async isVisible(locator: Locator, timeout = 3000): Promise<boolean> {
    try {
      await this.findVisible(locator, timeout);
      return true;
    } catch {
      return false;
    }
  }

  /** Locator helpers */
  protected static css = (s: string): Locator => By.css(s);
  protected static xpathText = (tag: string, text: string): Locator =>
    By.xpath(`//${tag}[normalize-space(.)=${JSON.stringify(text)}]`);
}
