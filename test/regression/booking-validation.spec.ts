import { expect } from 'chai';
import { HomePage } from '../../src/pages/HomePage';
import { BookingPage } from '../../src/pages/BookingPage';
import { VEHICLES } from '../../src/data/testData';

describe('Booking validation @regression', () => {
  it('TC-VAL-01 homepage widget: "View options" with empty fields flags pickup and drop-off and stays on the page', async () => {
    const home = await new HomePage().open();
    await home.submitWidget();

    expect(await home.widgetErrorFields()).to.have.members(['pickup', 'dropoff']);
    expect(await home.currentPath(), 'did not navigate away').to.equal('/');
  });

  it('TC-VAL-02 Trip step: Continue with empty fields stays on step 3 and shows "This field is required."', async () => {
    const booking = await new BookingPage().open();
    await booking.startBooking('One-Way Transfer', 'Executive Sedan');
    await booking.continue();

    expect(await booking.currentStep(), 'still on Trip step').to.equal(3);
    expect(await booking.visibleStepErrors(3)).to.include('This field is required.');
  });

  it('TC-VAL-03 calendar disables every past day and allows today onward', async function () {
    const booking = await new BookingPage().open();
    await booking.startBooking('One-Way Transfer', 'Executive Sedan');
    const today = new Date().getDate();
    const days = await booking.currentMonthDays();

    const past = days.filter((d) => d.day < today);
    const future = days.filter((d) => d.day >= today);
    if (!past.length) this.skip(); // 1st of the month: no past days to check
    expect(past.filter((d) => !d.disabled).map((d) => d.day), 'past days still clickable').to.deep.equal([]);
    expect(future.filter((d) => d.disabled).map((d) => d.day), 'today/future days disabled').to.deep.equal([]);
  });

  it('TC-VAL-04 passengers cannot exceed the vehicle capacity (Executive Sedan: 3)', async () => {
    const sedan = VEHICLES.find((v) => v.name === 'Executive Sedan')!;
    const booking = await new BookingPage().open();
    await booking.startBooking('One-Way Transfer', sedan.name);

    for (let i = 0; i < sedan.passengers + 2; i++) {
      if (await booking.isStepDisabled('passengers', 1)) break;
      await booking.step('passengers', 1);
    }
    expect(await booking.countValue('passengers')).to.equal(sedan.passengers);
    expect(await booking.isStepDisabled('passengers', 1), '+ disabled at capacity').to.equal(true);
    expect(await booking.passengerHint()).to.contain(`up to ${sedan.passengers} passengers`);
  });
});
