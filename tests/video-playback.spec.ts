import { test, expect } from '@playwright/test';

const video = {
  query: 'Wonders of Evolution',
  title: 'Wonders of Evolution | Galapagos VR Documentary 2024',
  channel: 'DeoVR Originals',
  path: '/ds75yg',
  url: 'https://deovr.com/ds75yg',
};

test('Guest can search for and open the expected DeoVR Originals video', async ({ page }) => {
  const search = page.getByPlaceholder("I'm looking for...", { exact: true });

  await test.step('Open the homepage as a guest', async () => {
    await page.goto('https://deovr.com/');
    await expect(page.getByRole('heading', { name: 'VR Videos', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In', exact: true })).toBeVisible();
    await expect(search).toBeVisible();
  });

  await test.step('Search for the selected documentary', async () => {
    await search.fill(video.query);
    await expect(search).toHaveValue(video.query);
    await search.press('Enter');
    await expect(page.getByRole('heading', { name: 'Search results', level: 1 })).toBeVisible();
  });

  const result = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: video.title, level: 3, exact: true }),
  });
  const resultLink = result.getByRole('heading', { name: video.title, level: 3, exact: true })
    .getByRole('link');

  await test.step('Verify the matching search result', async () => {
    await expect(resultLink).toBeVisible();
    await expect(resultLink).toHaveAttribute('href', video.path);
    await expect(result.getByRole('link', { name: video.channel, exact: true }).filter({
      hasText: video.channel,
    })).toBeVisible();
  });

  await test.step('Open the video and verify its identity', async () => {
    await resultLink.click();
    await expect(page).toHaveURL(video.url);
    await expect(page.getByRole('heading', { name: video.title, level: 1, exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /DeoVR Originals/ }).filter({
      hasText: video.channel,
    }).and(page.locator('a[href="/channel/deovr-originals"]'))).toBeVisible();
  });

  // Next iteration: verify real playback progress and pause behavior.
  // Player controls must be inspected on a WebGL-capable local browser.
});
