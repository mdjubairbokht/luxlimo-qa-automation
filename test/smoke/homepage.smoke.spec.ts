import { expect } from 'chai';
import { HomePage, MAIN_MENU } from '../../src/pages/HomePage';
import { BookingPage, SERVICE_TYPES } from '../../src/pages/BookingPage';
import { config } from '../../src/config/env';

/**
 * FIRST WORKING TEST — homepage smoke.
 * Proves the framework end to end: browser launch, navigation, waits,
 * page objects, assertions, screenshots on failure and reporting.
 */
describe('Homepage @smoke', () => {
  it('TC-SMK-01 loads with the Lux Limo title and logo', async () => {
    const home = await new HomePage().open();

    expect(await home.title()).to.match(/Lux Limo/i);
    expect(await home.isLogoVisible(), 'logo visible').to.equal(true);
    expect(await home.logoAlt()).to.match(/Lux Limo/i);
  });

  it('TC-SMK-02 shows all 8 main menu items', async function () {
    if (config.device === 'mobile') this.skip(); // mobile uses the hamburger menu (covered separately)
    const home = await new HomePage().open();

    expect(await home.visibleMenuItems()).to.have.members([...MAIN_MENU]);
    expect(await home.menuHref('Reserve Now')).to.match(/\/booking$/);
    expect(await home.menuHref('Sign in')).to.match(/\/login$/);
  });

  it('TC-SMK-03 shows the booking widget with all fields', async () => {
    const home = await new HomePage().open();

    expect(await home.isBookingWidgetVisible(), 'booking widget visible').to.equal(true);
    const w = await home.bookingWidgetFieldCount();
    expect(w.addresses, 'pickup + drop-off fields').to.equal(2);
    expect(w.date, 'date field').to.equal(1);
    expect(w.time, 'time field').to.equal(1);
    expect(w.tabs).to.have.members(['One way', 'By the hour']);
    expect(w.submit).to.match(/view options/i);
  });

  it('TC-SMK-04 "Reserve Now" opens the booking wizard at step 1 with 8 services', async function () {
    if (config.device === 'mobile') this.skip();
    const home = await new HomePage().open();
    await home.clickMenu('Reserve Now');

    const booking = new BookingPage();
    expect(await booking.currentPath()).to.equal('/booking');
    expect(await booking.isLoaded(), 'reservation form present').to.equal(true);
    expect(await booking.currentStep()).to.equal(1);
    expect(await booking.visibleServiceNames()).to.have.members([...SERVICE_TYPES]);
  });
});
