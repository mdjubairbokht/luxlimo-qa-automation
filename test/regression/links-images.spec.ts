import { expect } from 'chai';
import { SiteAudit, phoneDigits } from '../../src/pages/SiteAudit';
import { PUBLIC_PAGES } from '../../src/data/testData';

describe('Links & images @regression', function () {
  this.timeout(180000); // crawls every public page

  it('TC-LNK-01 every internal link on the public pages works (no 4xx/5xx) @bug', async () => {
    const audit = await new SiteAudit().open();
    const links = await audit.internalLinks(PUBLIC_PAGES);
    const broken = links.filter((l) => l.status >= 400 || l.status === 0).map((l) => `${l.href} → ${l.status} (linked from ${l.from})`);

    expect(links.length, 'links found').to.be.greaterThan(20);
    expect(broken, 'broken links').to.deep.equal([]);
  });

  it('TC-LNK-02 no broken images on the public pages', async () => {
    const audit = await new SiteAudit().open();
    const bad = await audit.brokenImages(PUBLIC_PAGES);
    expect(bad.map((b) => `${b.href} → ${b.status} (on ${b.from})`), 'broken images').to.deep.equal([]);
  });

  it('TC-LNK-03 WhatsApp button uses the business phone number shown on Contact', async () => {
    const audit = await new SiteAudit().open();
    const info = await audit.contactInfo();

    expect(info.phones, 'phone shown on Contact').to.not.be.empty;
    expect(info.whatsapp, 'WhatsApp links').to.not.be.empty;
    const phone = phoneDigits(info.phones[0]);
    for (const wa of info.whatsapp) expect(phoneDigits(wa.split('wa.me/')[1].split('?')[0]), wa).to.equal(phone);
  });

  it('TC-LNK-04 Contact phone and email are tappable (tel: / mailto: links) @bug', async () => {
    const audit = await new SiteAudit().open();
    const info = await audit.contactInfo();

    expect(info.phones, 'phone shown').to.not.be.empty;
    expect(info.emails, 'email shown').to.not.be.empty;
    expect(info.telLinks, 'tel: link for the phone number').to.not.be.empty;
    expect(info.mailtoLinks, 'mailto: link for the email').to.not.be.empty;
  });
});
