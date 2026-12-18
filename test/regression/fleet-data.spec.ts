import { expect } from 'chai';
import { SiteAudit, FleetVehicle, BookingVehicle } from '../../src/pages/SiteAudit';
import { VEHICLES } from '../../src/data/testData';

/**
 * The same vehicle is described in three places: the /fleet list, its /fleet/<slug> detail page,
 * and the booking wizard. A customer should see the same name and capacity everywhere.
 * Vehicles are matched by the booking slug (data-category on the fleet card = data-slug in the wizard).
 */
describe('Fleet data consistency @regression', function () {
  this.timeout(120000);

  // Collected once (in the first test's browser) and reused — it's read-only reference data.
  let cache: { fleet: FleetVehicle[]; booking: BookingVehicle[] } | undefined;
  const load = async () => {
    if (!cache) {
      const audit = await new SiteAudit().open();
      cache = { fleet: await audit.fleetVehicles(), booking: await audit.bookingVehicles() };
    }
    return cache;
  };

  it('TC-FLT-01 /fleet and the booking wizard list the same 10 vehicles', async () => {
    const { fleet, booking } = await load();
    const expected = VEHICLES.map((v) => v.slug).sort();
    expect(fleet.map((v) => v.category).sort(), 'on /fleet').to.deep.equal(expected);
    expect(booking.map((v) => v.slug).sort(), 'in booking wizard').to.deep.equal(expected);
  });

  it('TC-FLT-02 vehicle names match between /fleet and the booking wizard @bug', async () => {
    const { fleet, booking } = await load();
    const mismatched = fleet
      .map((f) => ({ fleet: f.name, booking: booking.find((b) => b.slug === f.category)?.name }))
      .filter((m) => m.fleet !== m.booking)
      .map((m) => `fleet "${m.fleet}" ≠ booking "${m.booking}"`);
    expect(mismatched).to.deep.equal([]);
  });

  VEHICLES.forEach((v, i) => {
    it(`TC-FLT-${String(i + 3).padStart(2, '0')} ${v.name}: same passenger capacity on the fleet pages and in booking @bug`, async () => {
      const { fleet, booking } = await load();
      const f = fleet.find((x) => x.category === v.slug);
      const b = booking.find((x) => x.slug === v.slug);
      if (!f || !b) throw new Error(`${v.name} missing (fleet: ${!!f}, booking: ${!!b})`);

      const seen: Record<string, number | null> = {
        'booking wizard': b.passengers,
        'fleet detail page': f.detailCapacity,
        'fleet list': f.listGuests,
      };
      const values = Object.values(seen).filter((n): n is number => n !== null);
      expect(values.length, 'capacity found somewhere').to.be.greaterThan(0);
      expect(new Set(values).size, `capacities differ: ${JSON.stringify(seen)} — see /fleet/${f.detailSlug}`).to.equal(1);
    });
  });
});
