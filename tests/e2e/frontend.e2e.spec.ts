import { expect, test } from '@playwright/test'

// Runs against `pnpm dev` with a seeded database (`pnpm db:up && pnpm seed`).

test.describe('Public site', () => {
  test('home page renders the hero and latest posts', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Mr\. Gyarmati/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Legutóbbi írások' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'hu')
  })

  test('the English version lives under /en and the switch keeps the page', async ({ page }) => {
    await page.goto('/en')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB')
    await expect(page.getByRole('heading', { name: 'Latest writing' })).toBeVisible()
    await page.goto('/en/blog')
    await page.getByRole('link', { name: 'Váltás magyar nyelvre' }).click()
    await expect(page).toHaveURL(new RegExp('/blog$'))
    await expect(page.locator('html')).toHaveAttribute('lang', 'hu')
  })

  test('the internal /hu prefix redirects to the clean address', async ({ request }) => {
    const response = await request.get('/hu/blog', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toMatch(new RegExp('/blog$'))
  })

  test('a post can be opened from the blog index', async ({ page }) => {
    await page.goto('/blog')
    await page.getByRole('article').first().getByRole('link').first().click()
    await expect(page).toHaveURL(/\/blog\/.+/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('theme toggle switches and persists', async ({ page }) => {
    await page.goto('/')
    const html = page.locator('html')
    const before = await html.getAttribute('data-theme')
    await page.getByRole('button', { name: /téma|theme/i }).click()
    await expect(html).not.toHaveAttribute('data-theme', before ?? '')
    const after = await html.getAttribute('data-theme')
    await page.reload()
    await expect(html).toHaveAttribute('data-theme', after ?? '')
  })

  test('feeds and crawler files are served', async ({ request }) => {
    for (const path of ['/rss.xml', '/en/rss.xml', '/sitemap.xml', '/robots.txt']) {
      expect((await request.get(path)).status(), path).toBe(200)
    }
  })

  test('unknown pages return 404', async ({ request }) => {
    expect((await request.get('/blog/this-post-does-not-exist')).status()).toBe(404)
  })
})
