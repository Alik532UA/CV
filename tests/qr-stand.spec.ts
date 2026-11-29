import { expect, SITE_BASE, test } from './fixtures';

test.describe('QR handoff and stand mode', () => {
	test('sidebar QR button opens modal with QR code and closes on Escape', async ({ page }) => {
		await page.goto(`${SITE_BASE}/`);
		await page.waitForFunction(() => '__svelte' in window);

		const qrBtn = page.getByTestId('sidebar-qr-btn');
		await expect(qrBtn).toBeVisible();
		await qrBtn.click();

		const overlay = page.getByTestId('qr-modal-overlay');
		await expect(overlay).toBeVisible();
		await expect(page.getByTestId('qr-code-container').locator('img')).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(overlay).toBeHidden();
	});

	test('desktop adaptive mode intercepts email click into QR, while ?stand=messengers disables interception', async ({
		page
	}) => {
		await page.goto(`${SITE_BASE}/`);
		await page.waitForFunction(() => '__svelte' in window);

		await page.getByTestId('sidebar-email-link').click();
		await expect(page.getByTestId('qr-modal-overlay')).toBeVisible();
		await page.getByTestId('qr-modal-close-btn').click();
		await expect(page.getByTestId('qr-modal-overlay')).toBeHidden();

		await page.goto(`${SITE_BASE}/?stand=messengers`);
		await page.waitForFunction(() => '__svelte' in window);
		await page.getByTestId('sidebar-qr-btn').click();
		await expect(page.getByTestId('qr-modal-overlay')).toBeVisible();
	});
});
