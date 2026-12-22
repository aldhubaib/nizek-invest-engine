"""Check the owner's previous-cohort status ordering in the running presentation."""
import asyncio
import re
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport={'width': 1280, 'height': 1800}, reduced_motion='reduce')
        page = await context.new_page()
        page.on('pageerror', lambda e: print('PAGEERROR:', e))
        try:
            await page.goto('http://localhost:8080/login?next=%2Fpresentation', wait_until='domcontentloaded')
            await expect(page.get_by_role('button', name='Save as PDF', exact=True)).to_be_visible()
            tags = page.locator('#why').locator('span').filter(has_text=re.compile(r'^(Seed Round|Launched|Launching Soon|In Development)$'))
            await expect(tags).to_have_text(['Seed Round'] * 2 + ['Launched'] * 6 + ['Launching Soon'] + ['In Development'] * 3)
            await tags.first.screenshot(path='/tmp/browser/company-order/first-tag.png')
            print('PASS: 12 company cards ordered Seed Round, Launched, Launching Soon, In Development')
        except Exception:
            print(await page.locator('body').aria_snapshot())
            raise
        await browser.close()

asyncio.run(main())
