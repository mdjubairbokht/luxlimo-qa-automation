import { By, WebElement } from 'selenium-webdriver';
import { BasePage } from './BasePage';
import { log } from '../utils/logger';

/**
 * The 4-step booking wizard on /booking (Service → Vehicle → Trip → Passenger).
 * Selectors verified against the live site on 2026-12-03; trip/date/time/draft controls mapped 2026-12-06.
 */
const S = {
  form: By.css('#reservationForm'),
  panel: (step: number) => By.css(`.booking-panel[data-wizard-step="${step}"]`),
  serviceCards: By.css('.booking-panel[data-wizard-step="1"] button'),
  serviceCard: (name: string) =>
    By.xpath(`//*[contains(@class,"booking-panel") and @data-wizard-step="1"]//button[starts-with(normalize-space(.),${JSON.stringify(name)})]`),
  continueBtn: By.xpath('//button[normalize-space(.)="Continue" or normalize-space(.)="CONTINUE"]'),
  backBtn: By.xpath('//button[normalize-space(.)="Back" or normalize-space(.)="BACK"]'),
  serviceSelect: By.css('#serviceTypeSelect'),
  vehicleSlug: By.css('#vehicleSlug'),
  vehicleCards: By.css('button.booking-vehicle-card'),
  vehicleCard: (name: string) =>
    By.xpath(`//button[contains(@class,"booking-vehicle-card") and starts-with(normalize-space(.),${JSON.stringify(name)})]`),
  vehicleMessage: By.xpath('//*[contains(@class,"booking-panel") and @data-wizard-step="2"]//*[contains(normalize-space(.),"Please choose a vehicle")]'),
  pickup: By.css('#bookingPickup'),
  pickupLat: By.css('#bookingPickupLat'),
  dropoff: By.css('#bookingDropoff'),
  dropoffLat: By.css('#bookingDropoffLat'),
  suggestion: By.css('li.place-suggest__item'),
  date: By.css('#bookingDate'),
  datePicker: By.css('.schedule-popover .date-picker'),
  dateTitle: By.css('.schedule-popover .date-picker__title'),
  dateNext: By.css('.schedule-popover .date-picker__nav[aria-label="Next month"]'),
  dateDays: By.css('.schedule-popover .date-picker__day:not(.is-muted)'),
  time: By.css('#bookingTime'),
  timeOption: (label: string) => By.xpath(`//*[contains(@class,"time-picker__option") and normalize-space(.)=${JSON.stringify(label)}]`),
  hours: By.css('#bookingHours'),
  passengers: By.css('#passengerCount'),
  luggage: By.css('#luggageCount'),
  stepBtn: (count: string, dir: 1 | -1) => By.css(`[data-count="${count}"] [data-step="${dir}"]`),
  passengerHint: By.css('[data-passenger-hint]'),
  stepErrors: (step: number) => By.css(`.booking-panel[data-wizard-step="${step}"] .form-error`),
  total: By.css('#summaryTotal'),
  firstName: By.css('#reservationForm [name="first_name"]'),
  lastName: By.css('#reservationForm [name="last_name"]'),
  phone: By.css('#reservationForm [name="phone"]'),
  email: By.css('#reservationForm [name="email"]'),
  puzzle: By.css('.booking-panel[data-wizard-step="4"] .puzzle-captcha'),
  confirm: By.xpath('//*[@id="reservationForm"]//button[@type="submit" and contains(translate(normalize-space(.),"abcdefghijklmnopqrstuvwxyz","ABCDEFGHIJKLMNOPQRSTUVWXYZ"),"CONFIRM RESERVATION")]'),
  clearForm: By.css('[data-wizard-clear]'),
  clearConfirm: By.css('#clearDraftModal [data-clear-draft-confirm]'),
};

export const SERVICE_TYPES = [
  'One-Way Transfer',
  'Corporate Transportation',
  'Diplomatic, VIP & High-Profile Transportation',
  'Event Transportation & Logistics',
  'Group Transportation & Shuttle Services',
  'Hourly & As-Directed Chauffeur Services',
  'Personal Point-to-Point Transportation',
  'Airport Transfers',
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];
export type Counter = 'passengers' | 'luggage' | 'hours' | 'extra-option';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const money = (raw: string): number => Number(raw.replace(/[^0-9.]/g, '')) || 0;

export class BookingPage extends BasePage {
  protected readonly path = '/booking';

  async isLoaded(): Promise<boolean> {
    return this.isVisible(S.form, 10000);
  }

  // ---------- wizard navigation ----------

  /** The wizard step shown right now (1–4), or 0 if none is visible yet. */
  private async visibleStep(): Promise<number> {
    for (const step of [1, 2, 3, 4]) {
      const panels = await this.findAll(S.panel(step));
      for (const p of panels) if (await p.isDisplayed().catch(() => false)) return step;
    }
    return 0;
  }

  /** The wizard step currently shown (1–4). Waits for the wizard to draw a step first; 0 if it never does. */
  async currentStep(timeout = 10000): Promise<number> {
    let step = 0;
    await this.d.wait(async () => (step = await this.visibleStep()) > 0, timeout).catch(() => undefined);
    return step;
  }

  /** Waits until the wizard shows the given step; returns the step finally shown. */
  async waitForStep(expected: number, timeout = 10000): Promise<number> {
    let step = 0;
    await this.d.wait(async () => (step = await this.visibleStep()) === expected, timeout).catch(() => undefined);
    return step;
  }

  async continue(): Promise<void> {
    await this.click(S.continueBtn);
  }

  async back(): Promise<void> {
    await this.click(S.backBtn);
  }

  // ---------- step 1: service ----------

  async visibleServiceNames(): Promise<string[]> {
    const names: string[] = [];
    for (const btn of await this.findAll(S.serviceCards)) {
      if (!(await btn.isDisplayed())) continue;
      const first = (await btn.getText()).split('\n')[0].trim();
      if (first && (SERVICE_TYPES as readonly string[]).includes(first)) names.push(first);
    }
    return names;
  }

  async chooseService(name: ServiceType): Promise<void> {
    await this.click(S.serviceCard(name));
  }

  async selectedService(): Promise<string> {
    return this.value(S.serviceSelect);
  }

  // ---------- step 2: vehicle ----------

  async chooseVehicle(name: string): Promise<void> {
    await this.click(S.vehicleCard(name));
    await this.d.wait(async () => (await (await this.find(S.vehicleCard(name))).getAttribute('aria-pressed')) === 'true',
      5000, `vehicle card "${name}" never became selected`);
  }

  async selectedVehicleSlug(): Promise<string> {
    return this.value(S.vehicleSlug);
  }

  /** "From $X" price printed on each vehicle card, keyed by vehicle name. */
  async vehicleFromPrices(): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    for (const card of await this.findAll(S.vehicleCards)) {
      const text = ((await card.getAttribute('textContent')) ?? '').replace(/\s+/g, ' ').trim();
      const m = text.match(/^(.*?)\s+From\s+\$([\d,]+)/i);
      if (m) out[m[1].trim()] = money(m[2]);
    }
    return out;
  }

  async isVehicleRequiredMessageShown(): Promise<boolean> {
    return this.isVisible(S.vehicleMessage);
  }

  // ---------- step 3: trip ----------

  /**
   * Types into the pickup or drop-off box and picks the first suggestion whose text contains
   * `pick` (or simply the first one). Waits until the hidden latitude field is filled.
   */
  async setAddress(field: 'pickup' | 'dropoff', query: string, pick?: string): Promise<string> {
    const input = field === 'pickup' ? S.pickup : S.dropoff;
    const lat = field === 'pickup' ? S.pickupLat : S.dropoffLat;
    log.step(`${field}: "${query}"`);
    await this.type(input, query);

    let target: WebElement | undefined;
    await this.d.wait(async () => {
      for (const li of await this.findAll(S.suggestion)) {
        if (!(await li.isDisplayed().catch(() => false))) continue;
        if (!pick || (await li.getText()).replace(/\s+/g, ' ').includes(pick)) {
          target = li;
          return true;
        }
      }
      return false;
    }, 15000, `no address suggestion for "${query}"${pick ? ` containing "${pick}"` : ''}`);

    // The widget selects on mousedown, so fire it explicitly rather than risk an intercepted native click.
    await this.d.executeScript(
      'arguments[0].dispatchEvent(new MouseEvent("mousedown",{bubbles:true})); arguments[0].click();', target);
    await this.d.wait(async () => (await this.value(lat)) !== '', 10000, `${field} coordinates were never set`);
    return this.value(input);
  }

  async isDropoffVisible(): Promise<boolean> {
    return this.isVisible(S.dropoff, 1500);
  }

  private async openDatePicker(): Promise<void> {
    await this.click(S.date);
    if (!(await this.isVisible(S.datePicker, 2000))) {
      await this.d.executeScript('arguments[0].focus(); arguments[0].click();', await this.find(S.date));
    }
    await this.findVisible(S.datePicker, 5000);
  }

  /** Picks the date `daysAhead` from today in the calendar popup. Returns the field's text, e.g. "Dec 16, 2026". */
  async pickDate(daysAhead: number): Promise<string> {
    const target = new Date();
    target.setDate(target.getDate() + daysAhead);
    const wanted = `${MONTHS[target.getMonth()]} ${target.getFullYear()}`;
    await this.openDatePicker();
    for (let i = 0; i < 24 && (await this.text(S.dateTitle)) !== wanted; i++) await this.click(S.dateNext);
    for (const day of await this.findAll(S.dateDays)) {
      if ((await day.getText()).trim() === String(target.getDate())) {
        await this.click(day);
        break;
      }
    }
    await this.d.wait(async () => (await this.value(S.date)) !== '', 5000, 'date was not filled');
    return this.value(S.date);
  }

  /** Opens the calendar on the current month and reports which day numbers are enabled or disabled. */
  async currentMonthDays(): Promise<{ day: number; disabled: boolean }[]> {
    await this.openDatePicker();
    const out: { day: number; disabled: boolean }[] = [];
    for (const btn of await this.findAll(S.dateDays)) {
      out.push({ day: Number((await btn.getText()).trim()), disabled: (await btn.getAttribute('disabled')) !== null });
    }
    return out;
  }

  /** Picks a time such as "10:00 AM" (10-minute slots). */
  async pickTime(label: string): Promise<string> {
    await this.click(S.time);
    const option = await this.find(S.timeOption(label), 5000);
    await this.d.executeScript('arguments[0].scrollIntoView({block:"center"}); arguments[0].click();', option);
    await this.d.wait(async () => (await this.value(S.time)) === label, 5000, `time "${label}" was not set`);
    return label;
  }

  // ---------- counters ----------

  async countValue(count: 'passengers' | 'luggage' | 'hours'): Promise<number> {
    const loc = count === 'passengers' ? S.passengers : count === 'luggage' ? S.luggage : S.hours;
    return Number(await this.value(loc));
  }

  /** Presses + (1) or − (-1) on a counter; "extra-option" is the first extra (Baby Seat). */
  async step(count: Counter, dir: 1 | -1 = 1): Promise<void> {
    await this.click(S.stepBtn(count, dir));
  }

  async isStepDisabled(count: Counter, dir: 1 | -1): Promise<boolean> {
    return (await (await this.find(S.stepBtn(count, dir))).getAttribute('disabled')) !== null;
  }

  async passengerHint(): Promise<string> {
    return this.text(S.passengerHint);
  }

  async visibleStepErrors(step: number): Promise<string[]> {
    const out: string[] = [];
    for (const e of await this.findAll(S.stepErrors(step))) {
      if (await e.isDisplayed().catch(() => false)) out.push((await e.getText()).trim());
    }
    return out;
  }

  // ---------- fare summary ----------

  async summaryTotal(): Promise<number> {
    return money((await (await this.find(S.total)).getAttribute('textContent')) ?? '');
  }

  /** Waits until the total satisfies `ok` (fares are recalculated after route/time lookups). Returns the last total. */
  async waitForTotal(ok: (total: number) => boolean, timeout = 15000): Promise<number> {
    let total = 0;
    await this.d.wait(async () => ok((total = await this.summaryTotal())), timeout).catch(() => undefined);
    return total;
  }

  // ---------- step 4: passenger ----------

  async passengerFormState(): Promise<{ requiredFields: string[]; emailType: string; puzzle: boolean; confirm: boolean }> {
    const fields = [['first_name', S.firstName], ['last_name', S.lastName], ['phone', S.phone], ['email', S.email]] as const;
    const requiredFields: string[] = [];
    for (const [name, loc] of fields) {
      const el = await this.findVisible(loc);
      if ((await el.getAttribute('required')) !== null) requiredFields.push(name);
    }
    return {
      requiredFields,
      emailType: (await (await this.find(S.email)).getAttribute('type')) ?? '',
      puzzle: await this.isVisible(S.puzzle),
      confirm: await this.isVisible(S.confirm),
    };
  }

  // ---------- draft ----------

  async clearForm(): Promise<void> {
    await this.click(S.clearForm);
    await this.click(S.clearConfirm);
  }

  async pickupValue(): Promise<string> {
    return this.value(S.pickup);
  }

  // ---------- composite flows ----------

  /** Steps 1–2: choose a service and a vehicle, ending on the Trip step. */
  async startBooking(service: ServiceType, vehicle: string): Promise<void> {
    await this.chooseService(service);
    await this.continue();
    await this.waitForStep(2);
    await this.chooseVehicle(vehicle);
    await this.continue();
    await this.waitForStep(3);
  }
}
