import asyncio
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context

async def main():
 async with async_playwright() as p:
  browser = await p.chromium.launch(headless=True)
  anon = await browser.new_context(viewport={'width':1280,'height':1800})
  page = await anon.new_page()
  try:
   await page.goto('http://localhost:8080/',wait_until='domcontentloaded')
   await expect(page.get_by_role('button',name='Continue with Google',exact=True)).to_be_visible()
   print('check 1 ok: signed-out visitors still require sign-in')
   await anon.close()
   context=await signed_in_context(browser,viewport={'width':1280,'height':1800})
   page=await context.new_page()
   page.on('pageerror',lambda e: print('PAGEERROR',str(e)))
   await page.goto('http://localhost:8080/login?next=%2Fpresentation',wait_until='domcontentloaded')
   await expect(page.get_by_role('button',name='Save as PDF',exact=True)).to_be_visible()
   await expect(page).to_have_url('http://localhost:8080/presentation')
   print('check 2 ok: signed-in example admin skips Google sign-in')
   storage=await page.evaluate('Object.entries(localStorage)')
   other=await context.new_page()
   await other.goto('http://localhost:8080/presentation',wait_until='domcontentloaded')
   await expect(other.get_by_role('button',name='Save as PDF',exact=True)).to_be_visible()
   await other.evaluate('localStorage.clear()')
   await page.goto('http://localhost:8080/login?next=%2F',wait_until='domcontentloaded')
   await expect(page.get_by_role('button',name='Continue with Google',exact=True)).to_be_visible()
   await other.evaluate('''(entries) => { for (const [k,v] of entries) { localStorage.setItem(k,v); if(k.startsWith('sb-') && k.endsWith('-auth-token')) { const channel=new BroadcastChannel(k); channel.postMessage({event:'SIGNED_IN',session:JSON.parse(v)}); channel.close(); } } }''',storage)
   await expect(page.get_by_role('button',name='Save as PDF',exact=True)).to_be_visible()
   await expect(page).to_have_url('http://localhost:8080/')
   print('check 3 ok: restoring a session returns the open sign-in page to presentation')
   await page.screenshot(path='/tmp/browser/draft-presentation-access/presentation.png')
  except Exception:
   print('FAILED',page.url)
   print(await page.locator('body').aria_snapshot())
   raise
  finally: await browser.close()
asyncio.run(main())
