/**
 * Reference data captured from the live site on 2026-12-03.
 * Update here (not in specs) when the business changes rates or the fleet.
 */
export const VEHICLES = [
  { name: 'Executive Sedan', slug: 'precision-in-every-mile-comfort-in-every-moment', ratePerHour: 85, passengers: 3, luggage: 3 },
  { name: 'First Class Luxury Sedan', slug: 'where-exceptional-comfort-meets-distinguished-travel', ratePerHour: 150, passengers: 3, luggage: 3 },
  { name: 'Executive SUV', slug: 'more-room-to-travel-more-reasons-to-enjoy-the-journey', ratePerHour: 100, passengers: 5, luggage: 5 },
  { name: 'First Class Luxury SUV', slug: 'commanding-presence-uncompromising-luxury', ratePerHour: 130, passengers: 5, luggage: 6 },
  { name: 'Mercedes-Benz Executive Sprinter Van', slug: 'travel-together-arrive-exceptionally', ratePerHour: 220, passengers: 13, luggage: 12 },
  { name: 'Mercedes-Benz Jet Sprinter Van', slug: 'an-exclusive-space-an-extraordinary-journey', ratePerHour: 350, passengers: 8, luggage: null },
  { name: 'Stretch Limousines', slug: 'timeless-elegance-for-lifes-most-memorable-moments', ratePerHour: 320, passengers: 10, luggage: null },
  { name: 'Luxury SUV Stretch Limousine', slug: 'a-grand-entrance-an-unforgettable-experience', ratePerHour: 365, passengers: 18, luggage: null },
  { name: 'Luxury Mini Coach', slug: 'seamless-group-travel-elevated-comfort', ratePerHour: 400, passengers: 32, luggage: null },
  { name: 'Luxury Motor Coach', slug: 'moving-large-groups-with-confidence-and-comfort', ratePerHour: 460, passengers: 55, luggage: 70 },
] as const;

export const ROUTES = {
  jfkToTimesSquare: {
    pickup: 'Terminal 4, TWA Road, Jamaica, NY 11430',
    pickupLat: 40.643233, pickupLng: -73.781443,
    dropoff: 'Times Square, West 42Nd Street & Broadway, New York, NY 10036',
    dropoffLat: 40.755909, dropoffLng: -73.986258,
    miles: 17.86,
  },
};

/** Expected public pages; every one must load with HTTP 200 and a title. */
export const PUBLIC_PAGES = ['/', '/fleet', '/services', '/gallery', '/about', '/contact', '/faq', '/blog', '/booking', '/login', '/signup'];
