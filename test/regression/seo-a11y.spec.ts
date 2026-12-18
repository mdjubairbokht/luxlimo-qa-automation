import { expect } from 'chai';
import { SiteAudit, SeoResult } from '../../src/pages/SiteAudit';
import { PUBLIC_PAGES } from '../../src/data/testData';

/** On-page SEO and accessibility basics for every public page. */
describe('SEO & accessibility basics @regression', function () {
  this.timeout(120000);

  let results: SeoResult[] = [];
  const load = async () => {
    if (results.length) return;
    const audit = await new SiteAudit().open();
    for (const p of PUBLIC_PAGES) results.push(await audit.seo(p));
  };
  const failing = (ok: (r: SeoResult) => boolean, show: (r: SeoResult) => string = (r) => r.page) =>
    results.filter((r) => !ok(r)).map(show);

  it('TC-SEO-01 every page declares lang="en" and a mobile viewport', async () => {
    await load();
    expect(failing((r) => r.lang.startsWith('en')), 'missing lang').to.deep.equal([]);
    expect(failing((r) => r.viewport), 'missing viewport').to.deep.equal([]);
  });

  it('TC-SEO-02 every page has a title (≤ 65 chars) and a meta description', async () => {
    await load();
    expect(failing((r) => r.titleLength > 0 && r.titleLength <= 65, (r) => `${r.page} (${r.titleLength})`), 'title').to.deep.equal([]);
    expect(failing((r) => r.descriptionLength > 0), 'no meta description').to.deep.equal([]);
  });

  it('TC-SEO-03 every page has exactly one <h1>', async () => {
    await load();
    expect(failing((r) => r.h1Count === 1, (r) => `${r.page} (${r.h1Count})`)).to.deep.equal([]);
  });

  it('TC-SEO-04 every image has alt text', async () => {
    await load();
    expect(failing((r) => r.imagesWithoutAlt === 0, (r) => `${r.page} (${r.imagesWithoutAlt})`)).to.deep.equal([]);
  });

  it('TC-SEO-05 every page has a canonical URL and Open Graph title (link previews) @bug', async () => {
    await load();
    expect(failing((r) => r.canonical), 'no <link rel="canonical">').to.deep.equal([]);
    expect(failing((r) => r.ogTitle), 'no og:title').to.deep.equal([]);
  });

  it('TC-A11Y-01 every form field has a label screen readers can announce @bug', async () => {
    await load();
    expect(failing((r) => r.unlabeledFields.length === 0, (r) => `${r.page}: ${r.unlabeledFields.join(', ')}`)).to.deep.equal([]);
  });
});
