import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage';

/** Selectors verified against the live site on 2026-12-03; widget address fields re-checked 2026-12-06. */
const S = {
  logo: By.css('header img.brand-logo, img.brand-logo:not(.brand-logo--preloader)'),
  header: By.css('header'),
  navLink: (name: string) =>
    By.xpath(`//header//a[normalize-space(.)=${JSON.stringify(name)}]`),
  hamburger: By.css('button.hamburger, button[aria-label="Menu"]'),
  widget: By.css('form.bsw-card'),
  // Pickup/drop-off became <textarea> on 2026-12-06 (were <input>); match either.
  widgetPickup: By.css('form.bsw-card textarea[placeholder^="Address"], form.bsw-card input[placeholder^="Address"]'),
  widgetDate: By.css('form.bsw-card input[placeholder="Select a date"]'),
  widgetTime: By.css('form.bsw-card .js-time-picker, form.bsw-card .bsw-input--time'),
  widgetTab: (name: string) =>
    // Tabs moved out of form.bsw-card into .bsw-toggle-dock on 2026-12-06; search the whole widget.
    By.xpath(`//div[contains(@class,"booking-search-widget")]//button[normalize-space(.)=${JSON.stringify(name)}]`),
  viewOptions: By.css('form.bsw-card button[type="submit"]'),
  widgetErrorField: By.css('form.bsw-card .bsw-field.has-error'),
  mobileMenuLink: (name: string) => By.xpath(`//*[@id="mobileOverlay"]//a[normalize-space(.)=${JSON.stringify(name)}]`),
  whatsApp: By.css('a[href^="https://wa.me/"]'),
};

export const MAIN_MENU = ['Home', 'Our Fleet', 'Services', 'Gallery', 'About', 'Contact', 'Reserve Now', 'Sign in'] as const;

export class HomePage extends BasePage {
  protected readonly path = '/';

  async isLogoVisible(): Promise<boolean> {
    return this.isVisible(S.logo);
  }

  async logoAlt(): Promise<string> {
    return (await (await this.findVisible(S.logo)).getAttribute('alt')) ?? '';
  }

  /** Names of main-menu items that are present and visible in the header. */
  async visibleMenuItems(): Promise<string[]> {
    const found: string[] = [];
    for (const name of MAIN_MENU) {
      if ((await this.visibleCount(S.navLink(name))) > 0) found.push(name);
    }
    return found;
  }

  async menuHref(name: (typeof MAIN_MENU)[number]): Promise<string> {
    const links = await this.findAll(S.navLink(name));
    for (const l of links) if (await l.isDisplayed()) return (await l.getAttribute('href')) ?? '';
    return '';
  }

  async clickMenu(name: (typeof MAIN_MENU)[number]): Promise<void> {
    const links = await this.findAll(S.navLink(name));
    const visible = [];
    for (const l of links) if (await l.isDisplayed()) visible.push(l);
    if (!visible.length) throw new Error(`Menu item "${name}" is not visible`);
    await this.click(visible[0]);
    await this.waitForPageReady();
  }

  async isBookingWidgetVisible(): Promise<boolean> {
    return this.isVisible(S.widget);
  }

  async bookingWidgetFieldCount(): Promise<{ addresses: number; date: number; time: number; tabs: string[]; submit: string }> {
    // The widget's fields are drawn after load (later on mobile), so wait for them before counting.
    const addresses = await this.waitForVisibleCount(S.widgetPickup, 2);
    const tabs: string[] = [];
    for (const t of ['One way', 'By the hour']) if ((await this.waitForVisibleCount(S.widgetTab(t), 1, 3000)) > 0) tabs.push(t);
    return {
      addresses,
      date: await this.waitForVisibleCount(S.widgetDate, 1, 3000),
      time: await this.waitForVisibleCount(S.widgetTime, 1, 3000),
      tabs,
      submit: await this.text(S.viewOptions),
    };
  }

  /** Opens the mobile hamburger menu and waits for the overlay. */
  async openMobileMenu(): Promise<void> {
    await this.click(S.hamburger);
    await this.d.wait(async () => /\bmenu-open\b/.test((await this.d.executeScript<string>('return document.body.className')) ?? ''),
      5000, 'mobile menu did not open');
  }

  /** Clicks an item inside the open mobile menu overlay. */
  async clickMobileMenu(name: (typeof MAIN_MENU)[number]): Promise<void> {
    await this.click(S.mobileMenuLink(name));
    await this.waitForPageReady();
  }

  /** Clicks "View options" on the booking widget. */
  async submitWidget(): Promise<void> {
    await this.waitForVisibleCount(S.widgetPickup, 2);
    await this.click(S.viewOptions);
  }

  /** data-field names of widget fields currently flagged with an error (e.g. ["pickup","dropoff"]). */
  async widgetErrorFields(timeout = 5000): Promise<string[]> {
    const fields: string[] = [];
    await this.d.wait(async () => {
      fields.length = 0;
      for (const f of await this.findAll(S.widgetErrorField)) fields.push((await f.getAttribute('data-field')) ?? '?');
      return fields.length > 0;
    }, timeout).catch(() => undefined);
    return fields;
  }

  async hasWhatsAppButton(): Promise<boolean> {
    return (await this.findAll(S.whatsApp)).length > 0;
  }
}
