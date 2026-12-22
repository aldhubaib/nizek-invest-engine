"""Check each previous-cohort card shows the owner's operating markets and upcoming expansion."""
import asyncio
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context

EXPECTED = {
    'Ad Space': ('🇰🇼 Kuwait · 🇶🇦 Qatar', '🇦🇪 UAE'),
    'Hazawy': ('GCC', '—'),
    'Gear': ('🇰🇼 Kuwait · 🇦🇪 UAE', '—'),
    'Gala': ('🇰🇼 Kuwait · 🇶🇦 Qatar', '—'),
    'Sand': ('🇰🇼 Kuwait', '—'),
    'Amad': ('🇰🇼 Kuwait', '🇶🇦 Qatar · 🇦🇪 UAE'),
    'Baqah': ('🇰🇼 Kuwait', '🇶🇦 Qatar'),
    'Tamam': ('🇰🇼 Kuwait', '🇸🇦 Saudi Arabia'),
    'AiHub': ('To confirm', '—'),
    'Hesah': ('🇦🇪 UAE (Dubai)', '—'),
    'Sawa': ('To confirm', '—'),
    'Hopo': ('GCC', '—'),
}

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport={'width': 1280, 'height': 1800}, reduced_motion='reduce')
        page = await context.new_page()
        page.on('pageerror', lambda e: print('PAGEERROR:', e))
        try:
            await page.goto('http://localhost:8080/login?next=%2Fpresentation', wait_until='domcontentloaded')
            await expect(page.get_by_role('button', name='Save as PDF', exact=True)).to_be_visible()
            blocks = page.locator('#why div.grid-cols-2').filter(has_text='Operating markets')
            await expect(blocks).to_have_count(12)
            for i, (name, (markets, expansion)) in enumerate(EXPECTED.items()):
                block = blocks.nth(i)
                card = block.locator('xpath=..')
                await expect(card.get_by_text(name, exact=True)).to_be_visible()
                await expect(block.locator('p')).to_have_text(['Operating markets', markets, 'Upcoming expansion', expansion])
            await blocks.first.locator('xpath=../../..').screenshot(path='/tmp/browser/company-markets/grid.png')
            print('PASS: 12 cards show their own operating markets and upcoming expansion')
        except Exception:
            print(await page.locator('body').aria_snapshot())
            raise
        await browser.close()

asyncio.run(main())
