import { expect } from 'chai';
import { config } from '../../src/config/env';

/** HTTP-level checks. They use Node's fetch (no browser needed), so they're fast. */
describe('Security basics @regression', () => {
  const base = config.baseUrl.replace(/\/$/, '');

  it('TC-SEC-01 http:// redirects to https://', async () => {
    const res = await fetch(base.replace(/^https:/, 'http:') + '/', { redirect: 'manual' });
    expect(res.status).to.be.oneOf([301, 302, 307, 308]);
    expect(res.headers.get('location') ?? '').to.match(/^https:\/\//);
  });

  it('TC-SEC-02 homepage sends core security headers', async () => {
    const res = await fetch(base + '/');
    const h = (name: string) => res.headers.get(name) ?? '';
    expect(h('strict-transport-security'), 'HSTS').to.match(/max-age=\d{7,}/);
    expect(h('x-frame-options'), 'clickjacking protection').to.match(/sameorigin|deny/i);
    expect(h('x-content-type-options')).to.equal('nosniff');
    expect(h('content-security-policy'), 'CSP present').to.not.equal('');
  });

  it('TC-SEC-03 booking form carries a CSRF token', async () => {
    const html = await (await fetch(base + '/booking')).text();
    expect(html).to.match(/name="_token"\s+value="[^"]{20,}"/);
  });
});
