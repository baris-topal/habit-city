import { expect, test as base, type Page } from '@playwright/test';
import { expectGoodLayout } from './layout';

/** Fails a test when the page throws, whatever it was checking. */
const test = base.extend<{ page: Page }>({
  page: async ({ page, browserName, isMobile, viewport }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    if (browserName === 'chromium' && isMobile && viewport && viewport.width > viewport.height) {
      // Leaves room for a camera notch on the left and right.
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 47, right: 47, bottom: 21 } });
    }
    await use(page);
    expect(errors).toEqual([]);
  },
});

const save = {
  version: 1,
  habits: [
    { id: 'a', name: 'Read', crew: 0, perWeek: 7 },
    { id: 'b', name: 'Run', crew: 2, perWeek: 7 },
  ],
  log: {},
  paid: {},
  jobs: 9,
  progress: { 'Sumela Monastery': 12 },
  timesBuilt: {},
  current: 'Sumela Monastery',
  homeCountry: 'Turkey',
  firstLandmark: 'Sumela Monastery',
  unlockedCountries: ['Italy'],
  onboarded: true,
  sound: false,
  season: 'summer',
};

test('a new player can pick the last landmark and start', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
  await expectGoodLayout(page, 'introduction');

  await page.getByRole('button', { name: 'Skip' }).click();
  const picker = page.getByRole('dialog', { name: 'Choose where to start' });
  await picker.getByRole('button', { name: /Türkiye/ }).click();
  await expectGoodLayout(page, 'country picker');

  await picker.getByRole('button', { name: 'Next' }).click();
  await picker.getByRole('button', { name: /Sümela Monastery/ }).click();
  await expectGoodLayout(page, 'landmark picker');

  await picker.getByRole('button', { name: 'Start here' }).click();
  await expect(page.getByRole('heading', { name: 'Sümela Monastery' })).toBeVisible();
  await expectGoodLayout(page, 'new site');

  await page.getByRole('button', { name: 'Habits' }).click();
  await page.getByPlaceholder(/write a new habit/).fill('Read');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('.habit-name')).toHaveText('Read');
  await expectGoodLayout(page, 'notebook');
});

test('a returning player can get from the globe to a site', async ({ page }) => {
  await page.addInitScript((value) => localStorage.setItem('CapacitorStorage.save', value), JSON.stringify(save));
  await page.goto('/');
  const country = page.locator('.country-list').getByRole('button', { name: /Türkiye/ });
  await expect(country).toBeAttached();
  await expectGoodLayout(page, 'globe');

  // The list next to the globe only shows up for the keyboard.
  await country.press('Enter');
  await expect(page.locator('.card')).toHaveCount(10);
  await expectGoodLayout(page, 'country map');

  await page.locator('.card', { hasText: 'Sümela Monastery' }).click();
  await expect(page.getByText('9 jobs ready')).toBeVisible();
  await expectGoodLayout(page, 'site with jobs');

  await page.getByRole('button', { name: 'Rebuild' }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expectGoodLayout(page, 'rebuild question');
});
