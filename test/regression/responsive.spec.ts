import { expect } from 'chai';
import { driver } from '../../src/core/session';
import { GenericPage } from '../../src/pages/GenericPage';
import { HomePage } from '../../src/pages/HomePage';
import { VIEWPORTS, canEmulate, emulateViewport, horizontalOverflow } from '../../src/utils/viewport';

const PAGES = ['/', '/fleet', '/services', '/gallery', '/about', '/contact', '/faq', '/booking'];

describe('Responsive layout @regression', () => {
  beforeEach(function () {
    if (!canEmulate(driver())) this.skip(); // exact-size emulation needs Chrome or Edge
  });

  VIEWPORTS.forEach((vp, v) => {
    it(`TC-RSP-0${v + 1} no sideways scrolling on ${PAGES.length} pages at ${vp.name} size (${vp.width}×${vp.height})`, async () => {
      await emulateViewport(driver(), vp);
      const overflowing: string[] = [];
      for (const path of PAGES) {
        await new GenericPage(path).open();
        const extra = await horizontalOverflow(driver());
        if (extra > 1) overflowing.push(`${path} (+${extra}px)`);
      }
      expect(overflowing, 'pages wider than the screen').to.deep.equal([]);
    });
  });

  it('TC-RSP-04 phone: hamburger opens the menu and "Our Fleet" navigates to /fleet', async () => {
    await emulateViewport(driver(), VIEWPORTS[0]);
    const home = await new HomePage().open();

    await home.openMobileMenu();
    await home.clickMobileMenu('Our Fleet');
    expect(await home.currentPath()).to.equal('/fleet');
  });
});
