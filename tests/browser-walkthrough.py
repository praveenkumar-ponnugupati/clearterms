# Walks through ClearTerms in a headless browser the way a visitor would, and saves screenshots.
# Opens the homepage, pastes tests/samples/en.txt, runs the AI review, asks a question,
# switches the language, and checks the phone layout. Uses one AI review and one AI question.
#
# Needs Python Playwright (pip install playwright && playwright install chromium).
#   python3 tests/browser-walkthrough.py                         the live site
#   python3 tests/browser-walkthrough.py http://localhost:3210/  a local server (npm start)
# Screenshots go to tests/results/screenshots/.
import os, sys, time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'https://clearterms-brown.vercel.app/'
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, 'results', 'screenshots')
os.makedirs(SHOTS, exist_ok=True)
AGREEMENT = open(os.path.join(HERE, 'samples', 'en.txt'), encoding='utf-8').read()
log = []

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1280, 'height': 900})
    page.on('console', lambda m: m.type in ('error', 'warning') and log.append(f'console {m.type}: {m.text[:200]}'))
    page.on('pageerror', lambda e: log.append(f'page error: {e}'))

    start = time.time(); page.goto(URL, wait_until='networkidle'); log.append(f'homepage loaded in {time.time() - start:.1f}s')
    page.screenshot(path=os.path.join(SHOTS, '1-home.png'), full_page=True)

    if not page.locator('#agreement').is_visible():
        page.get_by_text('Review an agreement', exact=False).first.click()
    page.wait_for_selector('#agreement', state='visible', timeout=10000)
    page.fill('#agreement', AGREEMENT)
    if page.locator('#modeAi').count() and not page.locator('#modeAi').is_checked():
        page.check('#modeAi')

    start = time.time(); page.click('#reviewBtn')
    page.wait_for_selector('#tab-summary', state='visible', timeout=120000)
    page.wait_for_function("() => !document.querySelector('#reviewBtn') || !document.querySelector('#reviewBtn').disabled", timeout=120000)
    log.append(f'review shown after {time.time() - start:.1f}s')
    page.screenshot(path=os.path.join(SHOTS, '2-review.png'), full_page=True)

    page.click('#tab-ask'); page.fill('#chatInput', 'Can I cancel by email?'); page.click('#chatSend')
    page.wait_for_function("() => !document.querySelector('#chatSend').disabled", timeout=90000); time.sleep(2)
    page.screenshot(path=os.path.join(SHOTS, '3-chat.png'))

    languages = page.locator('#langSelect option').all_inner_texts()
    log.append(f'languages in the menu: {languages}')
    if len(languages) > 1:
        page.select_option('#langSelect', index=1); time.sleep(1)
        page.screenshot(path=os.path.join(SHOTS, '4-other-language.png'))

    phone = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True)
    phone.goto(URL, wait_until='networkidle')
    phone.screenshot(path=os.path.join(SHOTS, '5-phone.png'), full_page=True)
    log.append('phone page scrolls sideways: ' + str(phone.evaluate('document.documentElement.scrollWidth > window.innerWidth')))
    browser.close()

print('\n'.join(log))
print(f'Screenshots: {SHOTS}')
