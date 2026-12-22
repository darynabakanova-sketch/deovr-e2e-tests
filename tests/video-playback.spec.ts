import { test, expect } from '@playwright/test';

const video = {
  query: 'Wonders of Evolution',
  title: 'Wonders of Evolution | Galapagos VR Documentary 2024',
  channel: 'DeoVR Originals',
  path: '/ds75yg',
  url: 'https://deovr.com/ds75yg',
};

test('Guest can find, play and pause the selected DeoVR Originals video', async ({ page }) => {
  test.setTimeout(90_000);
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
    await expect(page.getByRole('link', { name: 'User avatar DeoVR Originals', exact: true })).toBeVisible();
  });

  const firstPlay = page.getByTestId('first-play-btn');
  const playPause = page.getByTestId('play-pause-btn');
  // The local DOM inspection showed these test ID prefixes.
  // Keep the locators unique; do not silently choose an arbitrary match.
  const timeDisplay = page.getByTestId(/^time-displ/);
  const playerOverlay = page.getByTestId(/^player-ove/);

  // The UI displays elapsed / total time, e.g. 01:05/10:48.
  const elapsedSeconds = async (): Promise<number> => {
    const text = (await timeDisplay.textContent())?.trim() ?? '';
    const match = text.match(/^((?:\d+:)?\d{1,2}:\d{2})\s*\//);
    if (!match) throw new Error(`Unexpected playback time format: "${text}"`);
    return match[1].split(':').reduce((seconds, part) => seconds * 60 + Number(part), 0);
  };

  await test.step('Start video playback through the player UI', async () => {
    await expect(firstPlay).toBeVisible({ timeout: 30_000 });
    await firstPlay.click();
    await expect(timeDisplay).toHaveCount(1, { timeout: 30_000 });
    await expect(playPause).toHaveAttribute('title', 'Pause', { timeout: 30_000 });
    await expect(timeDisplay).toHaveText(/\d+:\d{2}\s*\//, { timeout: 30_000 });
  });

  await test.step('Verify that the elapsed playback time increases', async () => {
    const start = await elapsedSeconds();
    await expect.poll(elapsedSeconds, {
      message: 'Video playback should advance by at least two seconds',
      timeout: 30_000,
    }).toBeGreaterThanOrEqual(start + 2);
  });

  await test.step('Pause playback and verify that elapsed time stops advancing', async () => {
    // Hover over the player to reveal the auto-hidden controls.
    await playerOverlay.hover();
    await expect(playPause).toHaveAttribute('title', 'Pause');
    await playPause.click();
    await expect(playPause).toHaveAttribute('title', 'Play');
    const pausedAt = await elapsedSeconds();

    // This is a deliberate observation window, not a synchronization delay:
    // it checks that elapsed time remains unchanged after pausing.
    await new Promise<void>(resolve => setTimeout(resolve, 2_500));
    expect(await elapsedSeconds(), 'Playback time should remain unchanged while paused').toBe(pausedAt);
  });
});
