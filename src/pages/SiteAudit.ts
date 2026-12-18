import { WebDriver } from 'selenium-webdriver';
import { BasePage } from './BasePage';

/**
 * Site-wide checks that read many pages quickly. Runs fetch + DOMParser *inside the browser*
 * (same cookies, same origin), so dozens of pages are checked without navigating to each one.
 * Selectors mapped against the live site on 2026-12-06.
 */

export interface LinkResult { from: string; href: string; status: number }
export interface SeoResult {
  page: string; lang: string; titleLength: number; descriptionLength: number; h1Count: number;
  imagesWithoutAlt: number; viewport: boolean; canonical: boolean; ogTitle: boolean; unlabeledFields: string[];
}
export interface FleetVehicle {
  category: string; name: string; detailSlug: string; listGuests: number | null;
  detailCapacity: number | null; detailLuggage: number | null; detailRate: number | null;
}
export interface BookingVehicle { slug: string; name: string; passengers: number | null; luggage: number | null }
export interface ContactInfo { phones: string[]; emails: string[]; telLinks: string[]; mailtoLinks: string[]; whatsapp: string[] }

/** Runs an async browser-side function body; `args` is available inside as `args`. */
async function inBrowser<T>(d: WebDriver, body: string, args: unknown = null): Promise<T> {
  return d.executeScript<T>(`const args = arguments[0]; return (async () => { ${body} })();`, args);
}

const PARSE = `const parse = async (p) => new DOMParser().parseFromString(await (await fetch(p)).text(), 'text/html');`;

export class SiteAudit extends BasePage {
  protected readonly path = '/';

  /** Status of every internal link found on the given pages (deduplicated). */
  async internalLinks(pages: readonly string[]): Promise<LinkResult[]> {
    return inBrowser<LinkResult[]>(this.d, `${PARSE}
      const seen = new Map();
      for (const page of args) {
        const doc = await parse(page);
        for (const a of doc.querySelectorAll('a[href]')) {
          let href = a.getAttribute('href').trim();
          if (href.startsWith(location.origin)) href = href.slice(location.origin.length) || '/';
          if (!href.startsWith('/') || href.startsWith('//')) continue;
          href = href.split('#')[0] || '/';
          if (!seen.has(href)) seen.set(href, page);
        }
      }
      const out = [];
      for (const [href, from] of seen) {
        try { const r = await fetch(href, { redirect: 'follow' }); out.push({ from, href, status: r.status }); }
        catch { out.push({ from, href, status: 0 }); }
      }
      return out;`, pages);
  }

  /** Every <img> source on the given pages that does not load (non-2xx). */
  async brokenImages(pages: readonly string[]): Promise<LinkResult[]> {
    return inBrowser<LinkResult[]>(this.d, `${PARSE}
      const seen = new Map();
      for (const page of args) {
        const doc = await parse(page);
        for (const img of doc.querySelectorAll('img')) {
          const src = img.getAttribute('src') || img.getAttribute('data-src');
          if (!src || src.startsWith('data:')) continue;
          const abs = new URL(src, location.origin).href;
          if (!seen.has(abs)) seen.set(abs, page);
        }
      }
      const bad = [];
      for (const [href, from] of seen) {
        try { const r = await fetch(href, { mode: new URL(href).origin === location.origin ? 'same-origin' : 'no-cors' });
              if (r.type !== 'opaque' && !r.ok) bad.push({ from, href, status: r.status }); }
        catch { bad.push({ from, href, status: 0 }); }
      }
      return bad;`, pages);
  }

  async seo(page: string): Promise<SeoResult> {
    return inBrowser<SeoResult>(this.d, `${PARSE}
      const doc = await parse(args);
      const fields = [...doc.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, select')];
      const labelled = (i) => (i.id && doc.querySelector('label[for="' + i.id + '"]')) || i.closest('label')
        || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby') || i.getAttribute('title');
      return {
        page: args,
        lang: doc.documentElement.lang || '',
        titleLength: doc.title.trim().length,
        descriptionLength: (doc.querySelector('meta[name="description"]')?.content || '').trim().length,
        h1Count: doc.querySelectorAll('h1').length,
        imagesWithoutAlt: [...doc.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
        viewport: !!doc.querySelector('meta[name="viewport"]'),
        canonical: !!doc.querySelector('link[rel="canonical"]'),
        ogTitle: !!doc.querySelector('meta[property="og:title"]'),
        unlabeledFields: fields.filter((i) => !labelled(i)).map((i) => i.name || i.id || i.tagName.toLowerCase()),
      };`, page);
  }

  /** Vehicles on /fleet plus the numbers printed on each vehicle's detail page. */
  async fleetVehicles(): Promise<FleetVehicle[]> {
    return inBrowser<FleetVehicle[]>(this.d, `${PARSE}
      const num = (t, re) => { const m = t.match(re); return m ? Number(m[1].replace(/,/g, '')) : null; };
      const list = await parse('/fleet');
      const out = [];
      for (const card of list.querySelectorAll('.fleet-pro-card')) {
        const text = card.textContent.replace(/\\s+/g, ' ');
        const link = card.querySelector('a[href*="/fleet/"]')?.getAttribute('href') || '';
        const detailSlug = link.split('/fleet/')[1] || '';
        const detail = (await parse('/fleet/' + detailSlug)).body.textContent.replace(/\\s+/g, ' ');
        out.push({
          category: card.dataset.category || '',
          name: card.querySelector('h2,h3,h4')?.textContent.trim() || '',
          detailSlug,
          listGuests: num(text, /(\\d+)\\s*Guests/i),
          detailCapacity: num(detail, /Capacity\\s+(\\d+)/),
          detailLuggage: num(detail, /Luggage\\s+(\\d+)/),
          detailRate: num(detail, /Hourly Rate\\s+\\$([\\d,]+)/),
        });
      }
      return out;`);
  }

  /** Vehicle cards in the booking wizard: "Name From $X <passengers> [<luggage>]". */
  async bookingVehicles(): Promise<BookingVehicle[]> {
    return inBrowser<BookingVehicle[]>(this.d, `${PARSE}
      const doc = await parse('/booking');
      return [...doc.querySelectorAll('button.booking-vehicle-card')].map((c) => {
        const t = c.textContent.replace(/\\s+/g, ' ').trim();
        const m = t.match(/^(.*?) From \\$[\\d,]+\\s*(\\d+)?\\s*(\\d+)?$/);
        return { slug: c.dataset.slug, name: m ? m[1] : t,
          passengers: m && m[2] ? Number(m[2]) : null, luggage: m && m[3] ? Number(m[3]) : null };
      });`);
  }

  async contactInfo(): Promise<ContactInfo> {
    return inBrowser<ContactInfo>(this.d, `${PARSE}
      const doc = await parse('/contact');
      const text = doc.body.textContent.replace(/\\s+/g, ' ');
      const hrefs = [...doc.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
      return {
        phones: [...new Set(text.match(/\\+?1?\\s*\\(?\\d{3}\\)?[\\s.-]\\d{3}[\\s.-]\\d{4}/g) || [])].map((p) => p.trim()),
        emails: [...new Set(text.match(/[\\w.+-]+@[\\w-]+\\.[\\w.]+/g) || [])],
        telLinks: hrefs.filter((h) => h.startsWith('tel:')),
        mailtoLinks: hrefs.filter((h) => h.startsWith('mailto:')),
        whatsapp: [...new Set(hrefs.filter((h) => h.includes('wa.me/')))],
      };`);
  }
}

/** Digits only, without a leading US country code: "+1 (917) 818-6190" → "9178186190". */
export const phoneDigits = (s: string): string => s.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
