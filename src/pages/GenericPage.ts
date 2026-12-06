import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage';

/** Any site page addressed by path, for checks that apply to every page (load, title, 404s, redirects). */
export class GenericPage extends BasePage {
  constructor(protected readonly path: string) {
    super();
  }

  async heading(): Promise<string> {
    return this.isVisible(By.css('h1'), 5000).then((shown) => (shown ? this.text(By.css('h1')) : ''));
  }
}
