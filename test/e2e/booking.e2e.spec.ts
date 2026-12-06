import { expect } from 'chai';
import { BookingPage } from '../../src/pages/BookingPage';
import { VEHICLES } from '../../src/data/testData';

/**
 * Full booking journeys. They walk the real wizard up to the Passenger step and STOP there:
 * Confirm is never clicked (it would create a live reservation, and it sits behind a slider puzzle).
 */
describe('Booking journeys @e2e', () => {
  it('TC-E2E-01 one-way JFK → Times Square in an Executive Sedan reaches the Passenger step with a fare', async () => {
    const booking = await new BookingPage().open();
    await booking.chooseService('One-Way Transfer');
    await booking.continue();
    await booking.waitForStep(2);
    const fromPrices = await booking.vehicleFromPrices();
    await booking.chooseVehicle('Executive Sedan');
    expect(await booking.selectedVehicleSlug()).to.equal(VEHICLES[0].slug);
    await booking.continue();
    expect(await booking.waitForStep(3)).to.equal(3);

    expect(await booking.setAddress('pickup', 'JFK Terminal 4', 'TWA Road')).to.contain('Jamaica, NY');
    expect(await booking.setAddress('dropoff', 'Times Square', 'New York, NY 10036')).to.contain('Times Square');
    expect(await booking.pickDate(10)).to.match(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/);
    await booking.pickTime('10:00 AM');

    const total = await booking.waitForTotal((t) => t > 0);
    expect(total, 'fare calculated').to.be.greaterThan(0);
    expect(total, 'fare ≥ the "From" price on the card').to.be.at.least(fromPrices['Executive Sedan'] ?? 0);

    await booking.continue();
    expect(await booking.waitForStep(4)).to.equal(4);
    const form = await booking.passengerFormState();
    expect(form.requiredFields).to.have.members(['first_name', 'last_name', 'phone', 'email']);
    expect(form.emailType).to.equal('email');
    expect(form.puzzle, 'anti-bot puzzle shown').to.equal(true);
    expect(form.confirm, 'Confirm reservation button shown').to.equal(true);
  });

  it('TC-E2E-02 hourly service: no drop-off, 2-hour minimum, total = hourly rate × hours', async () => {
    const sedan = VEHICLES.find((v) => v.name === 'Executive Sedan')!;
    const booking = await new BookingPage().open();
    await booking.startBooking('Hourly & As-Directed Chauffeur Services', sedan.name);
    expect(await booking.selectedService()).to.equal('hourly-as-directed-chauffeur-services');

    expect(await booking.isDropoffVisible(), 'drop-off hidden for hourly').to.equal(false);
    await booking.setAddress('pickup', 'JFK Terminal 4', 'TWA Road');

    expect(await booking.countValue('hours'), 'minimum hours').to.equal(2);
    expect(await booking.isStepDisabled('hours', -1), 'cannot go below minimum').to.equal(true);

    for (const hours of [2, 3, 4]) {
      if (hours > 2) await booking.step('hours', 1);
      const expected = sedan.ratePerHour * hours;
      expect(await booking.waitForTotal((t) => t === expected), `${hours} h total`).to.equal(expected);
    }
  });

  it('TC-E2E-03 adding an extra (Baby Seat, $30) raises the total and removing it restores it', async () => {
    const booking = await new BookingPage().open();
    await booking.startBooking('Hourly & As-Directed Chauffeur Services', 'Executive Sedan');
    await booking.setAddress('pickup', 'JFK Terminal 4', 'TWA Road');
    const base = await booking.waitForTotal((t) => t > 0);

    await booking.step('extra-option', 1);
    expect(await booking.waitForTotal((t) => t !== base), 'with Baby Seat').to.equal(base + 30);
    await booking.step('extra-option', -1);
    expect(await booking.waitForTotal((t) => t === base), 'after removing').to.equal(base);
  });

  it('TC-E2E-04 an unfinished booking survives a reload, and "Clear form" resets it', async () => {
    const booking = await new BookingPage().open();
    await booking.startBooking('One-Way Transfer', 'Executive Sedan');
    const pickup = await booking.setAddress('pickup', 'JFK Terminal 4', 'TWA Road');
    await booking.setAddress('dropoff', 'Times Square', 'New York, NY 10036');
    await booking.pickDate(10);
    await booking.pickTime('10:00 AM');
    await booking.continue();
    expect(await booking.waitForStep(4)).to.equal(4);

    await booking.open(); // reload
    expect(await booking.currentStep(), 'draft reopens on Passenger step').to.equal(4);
    expect(await booking.pickupValue()).to.equal(pickup);

    await booking.clearForm();
    expect(await booking.waitForStep(1), 'back to step 1').to.equal(1);
    expect(await booking.pickupValue()).to.equal('');
  });
});
