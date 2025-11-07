import { test, expect } from '@playwright/test';

test('loads home and ingest pages', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Ask about the story')).toBeVisible();
  await page.goto('/ingest');
  await expect(page.getByText('Ingest Story')).toBeVisible();
});

test('voice page renders controls', async ({ page }) => {
  await page.goto('/voice');
  await expect(page.getByText('Voice')).toBeVisible();
});


