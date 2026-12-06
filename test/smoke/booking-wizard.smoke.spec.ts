import { expect } from 'chai';
import { BookingPage } from '../../src/pages/BookingPage';

describe('Booking wizard @smoke', () => {
  it('TC-SMK-05 choosing One-Way Transfer moves to the Vehicle step', async () => {
    const booking = await new BookingPage().open();
    expect(await booking.currentStep()).to.equal(1);

    await booking.chooseService('One-Way Transfer');
    await booking.continue();

    expect(await booking.waitForStep(2)).to.equal(2);
    expect(await booking.selectedService()).to.equal('oneway');
  });

  it('TC-SMK-06 Vehicle step blocks Continue until a vehicle is chosen', async () => {
    const booking = await new BookingPage().open();
    await booking.chooseService('One-Way Transfer');
    await booking.continue();
    expect(await booking.waitForStep(2)).to.equal(2);
    await booking.continue(); // no vehicle selected

    expect(await booking.currentStep(), 'still on Vehicle step').to.equal(2);
    expect(await booking.isVehicleRequiredMessageShown(), '"Please choose a vehicle" shown').to.equal(true);
  });
});
