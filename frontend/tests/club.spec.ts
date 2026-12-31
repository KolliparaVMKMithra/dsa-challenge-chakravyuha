import { randomBytes } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

const failures = new WeakMap<Page, string[]>();

test('SIH downloads match the files served at the original URLs', async ({ request }) => {
  for (const file of [
    'SIH%202026%20Guidelines.pdf',
    'SIH2026_Internal_Hackathon_Instructions.pdf',
    'SIH2026-IDEA-Presentation-Format.pptx',
  ]) {
    const canonical = await request.get('/events/sih-2026/' + file);
    const original = await request.get('/' + file);
    expect(canonical.status()).toBe(200);
    expect(original.status()).toBe(200);
    const data = await canonical.body();
    expect(data.subarray(0, 2).toString()).toBe(file.endsWith('.pdf') ? '%P' : 'PK');
    expect(data.equals(await original.body())).toBe(true);
  }
});
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  failures.set(page, errors);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname);
  });
  page.on('requestfailed', request => {
    if (!request.failure()?.errorText.includes('ABORTED')) errors.push(new URL(request.url()).pathname);
  });
  await page.route('**/*', route => ['localhost', '127.0.0.1'].includes(new URL(route.request().url()).hostname)
    ? route.continue() : route.abort());
});

test.afterEach(async ({ page }) => {
  expect(failures.get(page)).toEqual([]);
});

test('mobile menu and dialogs close with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const toggle = page.locator('.club-menu');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.getByText('Watch intro').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByText('Enter Club Portal').click();
  await expect(page.locator('#portal')).toBeFocused();
  await page.getByText('Forgot Password?').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('signup opens an accessible registration form', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/signup');
  await expect(page.locator('#full-name')).toBeInViewport();
  await expect(page.locator('.club-auth').locator('..')).toHaveCSS('filter', 'none');
  await expect(page.locator('#branch')).toHaveAccessibleName(/Branch/);
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const issues = await page.evaluate(async () => {
    const engine = (window as Window & { axe?: typeof import('axe-core') }).axe!;
    return (await engine.run()).violations.map(v => v.id);
  });
  expect(issues).toEqual([]);
});

async function session(page: Page, route: string, role = 'student') {
  const token = process.env['TEST_' + role.toUpperCase()];
  test.skip(!token, 'Requires a disposable local API session');
  await page.addInitScript(({ token, role }) => {
    localStorage.setItem('token', token!);
    localStorage.setItem('user_type', role);
  }, { token, role });
  await page.goto(route);
}

test('DSA search, empty state and solution dialog', async ({ page }) => {
  await session(page, '/dsa');
  const search = page.getByRole('searchbox');
  await search.fill('no-such-problem-test');
  await expect(page.getByRole('status')).toContainText('No matching');
  await search.clear();
  await page.getByLabel('Unsolved only').check();
  await page.locator('.sheet button').first().click();
  await expect(page.getByLabel(/Solution Link .*LeetCode/)).toHaveAttribute('placeholder', /\/problems\/.+\/submissions\//);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('attendance QR renders and downloads locally', async ({ page }) => {
  await session(page, '/dashboard');
  await expect(page.getByAltText('Student QR Code')).toHaveAttribute('src', /^data:image\/png/);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /download qr/i }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
});

test('profile fits a small screen and editor closes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await session(page, '/profile');
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('super admin can switch workspaces', async ({ page }) => {
  await session(page, '/admin/super', 'super_admin');
  const tabs = page.locator('button[aria-pressed]');
  await expect(tabs).toHaveCount(9);
  const paths = [
    'admin/students', 'admin/problems', 'admin/scan-admins', 'admin/super-admins',
    'admin/events', 'dsa/leaderboard', 'admin/students', 'admin/feedback', 'admin/reports/dashboard',
  ];
  for (let index = 0; index < paths.length; index++) {
    const path = paths[index];
    const tab = tabs.nth((index + 1) % paths.length);
    const response = page.waitForResponse(r => new URL(r.url()).pathname === '/api/' + path, { timeout: 5000 });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
    expect((await response).status(), path).toBe(200);
  }
});

test('the emblem stays still with reduced motion and the archive and team remain accessible', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 160));
  await expect(page.locator('.hero-emblem')).toHaveCSS('transform', 'none');
  const photo = page.locator('.gallery-spread button').last();
  await photo.click();
  await expect(photo).toHaveAttribute('aria-pressed', 'true');
  const department = page.locator('.departments button').nth(1);
  await department.click();
  await expect(department).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.portraits button').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('member navigation fits desktop and provides mobile attendance access', async ({ page }) => {
  await session(page, '/dashboard');
  await expect(page.locator('.qr-pass')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.setViewportSize({ width: 375, height: 812 });
  const dial = await page.locator('.progress-dial').boundingBox();
  const bars = await page.locator('.distribution h3 + div').boundingBox();
  expect(dial && bars && dial.y + dial.height <= bars.y).toBe(true);
  await page.getByRole('link', { name: 'Attendance QR' }).click();
  await expect(page.locator('#attendance-pass')).toBeInViewport();
  const toggle = page.locator('.workspace-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('topic navigation moves to the selected group', async ({ page }) => {
  await session(page, '/dsa');
  const topic = page.locator('.topic-index a').last();
  await topic.click();
  await expect(page.locator('.topic-block').last()).toBeInViewport();
});

test('only the official emblem responds to scroll, with no rotation controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const emblem = page.getByAltText('Chakravyuha Club emblem');
  const brand = page.locator('.club-mark img');
  await expect(emblem).toBeVisible();
  await expect(emblem).toHaveAttribute('src', /emblem\.webp/);
  await expect(brand).toHaveAttribute('src', '/brand/horizontal.webp');
  await expect(page.locator('.club-intro canvas')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /rotate|show emblem/i })).toHaveCount(0);

  const move = (top: number) => page.evaluate(y => {
    window.scrollTo({ top: y, behavior: 'instant' });
  }, top);
  const angle = () => emblem.evaluate(node => {
    const matrix = new DOMMatrix(getComputedStyle(node).transform);
    return Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
  });
  await move(150);
  await expect.poll(angle).toBeCloseTo(48, 2);
  await expect(brand).toHaveCSS('transform', 'none');
  await move(50);
  await expect.poll(angle).toBeCloseTo(16, 2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(emblem).toHaveCSS('transform', 'none');
});

test('theme survives mobile navigation, reload and browser storage restoration', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const toggle = page.locator('.theme-toggle');
  await expect(toggle).toHaveAccessibleName('Light theme');
  await toggle.press('Enter');
  await expect(toggle).toHaveAccessibleName('Dark theme');
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/light/);
  await page.goto('/campus-guide');
  await expect(toggle).toHaveAccessibleName('Dark theme');
  await toggle.press('Space');
  await page.reload();
  await expect(toggle).toHaveAccessibleName('Light theme');
});

test('theme remains available between the public and protected workspaces', async ({ page }) => {
  await session(page, '/admin/super', 'super_admin');
  await expect(page.locator('.control-tabs')).toBeVisible();
  await page.locator('.theme-toggle').click();
  for (const path of ['/events', '/campus-guide', '/admin/super']) {
    await page.goto(path);
    await expect(page.locator('.theme-toggle')).toHaveAccessibleName('Dark theme');
    await expect(page.locator('html')).toHaveClass(/light/);
  }
});


test('isolated signup, submission, profile and login persist across refresh', async ({ page }) => {
  test.skip(process.env.TEST_ISOLATED !== '1', 'Only run against the disposable audit API');
  const email = 'browser' + Date.now() + '@example.com';
  const password = randomBytes(16).toString('hex');
  await page.goto('/signup');
  await page.locator('#full-name').fill('Browser Student');
  await page.locator('#register-email').fill(email);
  await page.locator('#phone').fill('9876543210');
  await page.locator('#register-password').fill(password);
  await page.locator('[name=confirm_password]').fill(password);
  await page.locator('#register-password').press('Enter');
  const solved = page.getByText('Total Solved', { exact: true }).locator('..').locator('p');
  await expect(solved).toHaveText('0', { timeout: 10000 });
  await page.goto('/dsa');
  await page.locator('.sheet button').first().click();
  const input = page.locator('#submission-url');
  const link = await input.getAttribute('placeholder');
  await input.fill(link!);
  const submitted = page.waitForResponse(r => r.url().endsWith('/api/dsa/submit'));
  await input.press('Enter');
  expect((await submitted).status()).toBe(200);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/dashboard');
  await expect(solved).toHaveText('1');
  await page.reload();
  await expect(solved).toHaveText('1');
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.locator('#profile-name').fill('Updated Student');
  const saved = page.waitForResponse(r => r.request().method() === 'PUT' && r.url().endsWith('/api/dsa/profile'));
  await page.getByRole('button', {name:'Save Changes'}).click();
  expect((await saved).status()).toBe(200);
  await page.reload();
  await expect(page.getByText('Updated Student', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', {name:'Logout'}).click();
  await expect(page.locator('#login-name')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
  await page.locator('#login-name').fill(email);
  await page.locator('#login-password').fill(password);
  await page.locator('#login-password').press('Enter');
  await expect(solved).toHaveText('1');
});
