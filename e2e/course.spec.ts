import { expect, test } from '@playwright/test';

for (const width of [390, 1280]) {
  test('catalog, language, history and local progress at ' + width, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/#/bg');
    await expect(page.locator('.lesson-list a')).toHaveCount(189);
    await expect(page.locator('.cards').first()).toHaveCSS('display', 'grid');
    await expect(page.locator('#topic-cpu')).toHaveCSS('display', 'flex');
    await expect(page.locator('#topic-cpu')).toHaveCSS('gap', '6px');
    await expect(page.locator('.topic-card').first()).toHaveCSS('border-radius', '13px');
    await page.evaluate(() => {
      document.documentElement.dataset.corners = 'square';
      document.documentElement.dataset.theme = 'ocean';
    });
    await expect(page.locator('.topic-card').first()).toHaveCSS('border-radius', '0px');
    await expect(page.locator('.hero .primary')).toHaveCSS('background-color', 'rgb(28, 84, 159)');
    await page.locator('#topic-arithmetic + details summary').click();
    await page.locator('a[href="#/bg/arithmetic/half-adder"]').click();
    await expect(page.locator('.adder-map')).toBeVisible();
    await page.locator('[data-k="a"][data-v="0"]').click();
    await expect(page.locator('.wire-value').first()).toContainText('01');
    await page.locator('[data-answer="2"]').click();
    await page.locator('[data-act="lang"]').click();
    await expect(page).toHaveURL(/#\/en\/arithmetic\/half-adder$/);
    await expect(page.locator('#score')).toHaveText('1 / 15');
    await page.reload();
    await expect(page.locator('#score')).toHaveText('1 / 15');
    await page.locator(width < 900 ? '#mobile .all-topics' : 'aside .all-topics').click();
    await expect(page.locator('#topic-arithmetic')).toBeFocused();
    await page.goBack();
    await expect(page.locator('.adder-map')).toBeVisible();
    await page.goto('/#/en/cpu/cache-organization');
    await page.locator('#study summary').first().click();
    await page.locator('#study [name=count]').selectOption('8');
    await expect(page.locator('.study-trace output')).toContainText('8 / 16');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.goto('/#/bg/systems/virtual-memory');
    await expect(page.locator('#intro h1')).toBeVisible();
    if (width < 900) await page.locator('#mobile [data-act="menu"]').click();
    await page.locator('#nav [data-go="2"]').click();
    await expect(page).toHaveURL(/#\/bg\/systems\/scheduling$/);
    await expect(page.locator('#nav [aria-current]')).toHaveAttribute('data-go', '2');
    await page.goBack();
    await expect(page.locator('#nav [aria-current]')).toHaveAttribute('data-go', '0');
    expect(errors).toEqual([]);
  });
}
