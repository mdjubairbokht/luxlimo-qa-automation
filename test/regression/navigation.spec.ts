import { expect } from 'chai';
import { GenericPage } from '../../src/pages/GenericPage';
import { PUBLIC_PAGES } from '../../src/data/testData';

describe('Navigation & pages @regression', () => {
  PUBLIC_PAGES.forEach((path, i) => {
    const id = `TC-NAV-${String(i + 1).padStart(2, '0')}`;
    it(`${id} ${path} loads with a Lux Limo title (not a 404/500 page)`, async () => {
      const page = await new GenericPage(path).open();

      const title = await page.title();
      expect(title, 'page title').to.match(/Lux Limo/i);
      expect(title, 'page title').to.not.match(/not found|error|404|500/i);
      expect(await page.currentPath(), 'no unexpected redirect').to.equal(path);
    });
  });

  it('TC-NAV-20 an unknown URL shows the branded "Page not found" page', async () => {
    const page = await new GenericPage('/this-page-does-not-exist-qa').open();
    expect(await page.title()).to.match(/page not found/i);
  });

  it('TC-NAV-21 /dashboard redirects to sign-in when logged out', async () => {
    const page = await new GenericPage('/dashboard').open();
    expect(await page.currentPath()).to.equal('/login');
  });
});
