import { expect, test } from '@playwright/test';

test('glossary search and navigation from the modal', async ({ page }) => {
  await page.goto('/#/en/systems/virtual-memory');
  await page.locator('#guideBtn').click();
  await page.locator('#search').fill('zzzz-no-match');
  await expect(page.locator('#results details')).toHaveCount(0);
  await expect(page.locator('#results p')).not.toBeEmpty();
  await page.locator('#search').fill('scheduling');
  const topic = page.locator('#results details').filter({ has: page.locator('[data-go="2"]') });
  await topic.locator('summary').click();
  await topic.locator('[data-go="2"]').click();
  await expect(page.locator('#guide')).not.toBeVisible();
  await expect(page).toHaveURL(/#\/en\/systems\/scheduling$/);
});

test('SVG definitions and branch penalty survive React updates', async ({ page }) => {
  await page.goto('/#/bg/display/vsync-vrr');
  await expect(page.locator('#lab svg clipPath').first()).toBeAttached();
  await expect(page.locator('#lab svg linearGradient').first()).toBeAttached();
  await page.goto('/#/en/cpu/branch-prediction');
  const penalty = page.locator('#lab [data-range=penalty]');
  await penalty.press('End');
  await expect(penalty).toHaveValue('20');
  await penalty.press('Home');
  await expect(penalty).toHaveValue('1');
  await page.locator('#lab [data-act=next]').click();
  await expect(page.locator('#lab [data-act=prev]')).toBeEnabled();
  await page.locator('#lab [data-act=rewind]').click();
  await expect(page.locator('#lab [data-act=prev]')).toBeDisabled();
  await expect(penalty).toHaveValue('1');
});

test('CPU program keeps the last valid run after an assembly error', async ({ page }) => {
  await page.goto('/#/en/computer/program-the-cpu');
  const code = 'LOAD R1,17\nLOAD R2,25\nADD R3,R1,R2\nSTORE R3,255\nHALT';
  await page.locator('#asm').fill(code);
  await page.locator('[data-act=verify]').click();
  await page.locator('#watch').fill('255');
  await expect(page.locator('#watched')).toHaveText('42');
  await page.locator('#asm').fill('BAD R1');
  await page.locator('[data-act=compile]').click();
  await expect(page.locator('#asmError')).not.toBeEmpty();
  await expect(page.locator('#watched')).toHaveText('42');
  await page.locator('#feedback summary').click();
  await page.locator('#thought').fill('RAM[255] = 42');
  await page.reload();
  await expect(page.locator('#asm')).toHaveValue(code);
  await expect(page.locator('#thought')).toHaveValue('RAM[255] = 42');
});

test('RAM project changes the plotted variable and the trace', async ({ page }) => {
  await page.goto('/#/bg/ram/memory-project');
  await page.locator('#lab [data-k=axis][data-v="1"]').click();
  await expect(page.locator('#lab .scene-label').first()).toContainText('B =');
  const table = page.locator('#lab table').first();
  const initial = await table.innerText();
  await page.locator('#lab [data-k=mode][aria-pressed=false]').first().click();
  await expect(table).not.toHaveText(initial);
});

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
    await page.locator('#bottom .forward').click();
    await expect(page).toHaveURL(/#\/en\/arithmetic\/full-adder$/);
    await page.locator('[data-k="cin"][data-v="0"]').click();
    await expect(page.locator('.wire-value')).toContainText('10₂');
    await page.locator('#lab [data-act="end"]').click();
    await expect(page.locator('.wires [aria-current] b')).toHaveText('OR');
    await page.goto('/#/bg/arithmetic/threshold');
    const voltage = page.locator('[data-range="voltage"]');
    await voltage.press('End');
    await expect(page.locator('.wire-value')).toHaveText('1');
    await voltage.press('Home');
    await expect(page.locator('.wire-value')).toHaveText('0');
    await page.goto('/#/bg/arithmetic/review');
    await expect(page.locator('#lab')).toBeEmpty();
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
