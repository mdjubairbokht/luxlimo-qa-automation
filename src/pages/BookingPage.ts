import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage';

/**
 * The 4-step booking wizard on /booking (Service → Vehicle → Trip → Passenger).
 * Selectors verified against the live site on 2026-12-03.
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
  vehicleSelect: By.css('#vehicleSelect'),
  vehicleMessage: By.xpath('//*[contains(@class,"booking-panel") and @data-wizard-step="2"]//*[contains(normalize-space(.),"Please choose a vehicle")]'),
  pickup: By.css('#bookingPickup'),
  dropoff: By.css('#bookingDropoff'),
  date: By.css('#bookingDate'),
  time: By.css('#bookingTime'),
  hours: By.css('#bookingHours'),
  passengers: By.css('#passengerCount'),
  luggage: By.css('#luggageCount'),
  plus: (count: string) => By.css(`[data-count="${count}"] [data-step="1"]`),
  passengerHint: By.css('[data-passenger-hint]'),
  luggageHint: By.css('[data-luggage-hint]'),
  rideTotal: By.css('#summaryRideTotal'),
  total: By.css('#summaryTotal'),
  firstName: By.css('#reservationForm [name="first_name"]'),
  lastName: By.css('#reservationForm [name="last_name"]'),
  phone: By.css('#reservationForm [name="phone"]'),
  email: By.css('#reservationForm [name="email"]'),
  confirm: By.xpath('//button[contains(translate(normalize-space(.),"abcdefghijklmnopqrstuvwxyz","ABCDEFGHIJKLMNOPQRSTUVWXYZ"),"CONFIRM RESERVATION")]'),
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

export class BookingPage extends BasePage {
  protected readonly path = '/booking';

  async isLoaded(): Promise<boolean> {
    return this.isVisible(S.form, 10000);
  }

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

  async visibleServiceNames(): Promise<string[]> {
    const names: string[] = [];
    for (const btn of await this.findAll(S.serviceCards)) {
      if (!(await btn.isDisplayed())) continue;
      const first = (await btn.getText()).split('\n')[0].trim();
      if (first && (SERVICE_TYPES as readonly string[]).includes(first)) names.push(first);
    }
    return names;
  }

  async chooseService(name: (typeof SERVICE_TYPES)[number]): Promise<void> {
    await this.click(S.serviceCard(name));
  }

  async continue(): Promise<void> {
    await this.click(S.continueBtn);
  }

  async back(): Promise<void> {
    await this.click(S.backBtn);
  }

  async selectedService(): Promise<string> {
    return this.value(S.serviceSelect);
  }

  async isVehicleRequiredMessageShown(): Promise<boolean> {
    return this.isVisible(S.vehicleMessage);
  }

  async summaryTotal(): Promise<number> {
    const raw = await this.text(S.total);
    return Number(raw.replace(/[^0-9.]/g, ''));
  }
}
