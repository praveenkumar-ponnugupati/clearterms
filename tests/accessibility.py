# Accessibility check of every screen with axe-core (free, open source), against WCAG 2.2 AA.
# Also checks keyboard basics axe cannot: a skip link, visible focus, and touch target sizes.
# Uses the quick scan only (the AI call is blocked), so it spends no AI quota.
# Run with the local server started (npm start):
#   python3 tests/accessibility.py [url] [screenshot folder]
import json, sys, pathlib
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3210'
SHOTS = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else 'tests/results/screenshots'); SHOTS.mkdir(parents=True, exist_ok=True)
ROOT = pathlib.Path(__file__).resolve().parent.parent
AXE = (ROOT / 'node_modules/axe-core/axe.min.js').read_text()
SAMPLE = (ROOT / 'tests/samples/en.txt').read_text()
TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

def axe(pg, name, results):
    pg.add_script_tag(content=AXE) if not pg.evaluate('!!window.axe') else None
    r = pg.evaluate('async t => (await axe.run(document, {runOnly: {type: "tag", values: t}})).violations.map(v => ({id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 6).map(n => ({target: n.target.join(" "), summary: n.failureSummary.split("\\n").slice(1, 3).join(" ")})) , count: v.nodes.length}))', TAGS)
    small = pg.evaluate('''() => [...document.querySelectorAll('a[href],button,select,input:not([type=hidden]),summary,[role=tab],label.btn')].filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && (r.width < 24 || r.height < 24) && !e.closest('p,li:not(.section-item),.legal-note,.helper') && !(e.matches('input[type=radio],input[type=checkbox]') && e.closest('label')) }).map(e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + [...e.classList].join('.')) + ` ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`).slice(0, 12)''')
    results[name] = {'violations': r, 'smallTargets': small}
    pg.screenshot(path=str(SHOTS / f'{name}.png'), full_page=False)

def run(width, height, tag):
    results = {}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': width, 'height': height})
        # No AI quota: the AI request fails, so the page shows its basic check (same layout, every card).
        pg.route('**/api/analyze', lambda r: r.abort())
        errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.route('**/api/analyze', lambda r: r.abort())
        pg.goto(URL + '/#/'); pg.wait_for_timeout(800)
        # Keyboard: the first Tab should reach a skip link, and focus must be visible.
        pg.keyboard.press('Tab')
        first = pg.evaluate('() => { const e = document.activeElement; const s = getComputedStyle(e); return {text: e.textContent.trim().slice(0, 40), href: e.getAttribute("href"), outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== "none"} }')
        results['keyboard'] = {'firstTab': first}
        pg.evaluate('document.activeElement.blur()')
        axe(pg, f'{tag}-home', results)
        pg.goto(URL + '/#/app'); pg.wait_for_timeout(600); axe(pg, f'{tag}-input', results)
        pg.fill('#agreement', SAMPLE); pg.click('#reviewBtn'); pg.wait_for_selector('#lawBox:not([hidden])', timeout=20000); pg.wait_for_timeout(500)
        axe(pg, f'{tag}-summary', results)
        for tab in ['points', 'ask', 'text']:
            if pg.is_visible(f'#tab-{tab}'): pg.click(f'#tab-{tab}'); pg.wait_for_timeout(300); axe(pg, f'{tag}-{tab}', results)
        pg.click('#tab-summary'); pg.click('#lawBox [data-place-open]'); pg.wait_for_timeout(300); axe(pg, f'{tag}-place-dialog', results); pg.keyboard.press('Escape')
        pg.goto(URL + '/#/library'); pg.wait_for_timeout(600); axe(pg, f'{tag}-library', results)
        results['pageErrors'] = errors
        b.close()
    return results

out = {'desktop': run(1280, 900, 'desktop'), 'phone': run(390, 844, 'phone')}
(ROOT / 'tests/results/accessibility.json').write_text(json.dumps(out, indent=1))
total = 0
for size, screens in out.items():
    print(f'== {size}: first Tab reaches', screens['keyboard']['firstTab'], '| page errors:', screens['pageErrors'])
    for name, r in screens.items():
        if not isinstance(r, dict) or 'violations' not in r: continue
        total += sum(v['count'] for v in r['violations'])
        print(f'  {name}: ' + (', '.join(f"{v['id']}({v['impact']},{v['count']})" for v in r['violations']) or 'no axe issues') + (f" | small targets: {r['smallTargets']}" if r['smallTargets'] else ''))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 320, 'height': 700}); pg.route('**/api/analyze', lambda r: r.abort())
    reflow = {}
    for path in ['/#/', '/#/app', '/#/library']:
        pg.goto(URL + path); pg.wait_for_timeout(500)
        reflow[path] = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
    pg.goto(URL + '/#/app'); pg.fill('#agreement', SAMPLE); pg.click('#reviewBtn'); pg.wait_for_selector('#lawBox:not([hidden])'); pg.wait_for_timeout(400)
    reflow['results'] = pg.evaluate('document.documentElement.scrollWidth - innerWidth'); pg.screenshot(path=str(SHOTS / 'reflow-320.png'))
    b.close()
print('sideways scroll at 320px wide, like 400% zoom (0 is good):', reflow)
total += sum(1 for v in reflow.values() if v > 0)
print('total axe issues:', total)
sys.exit(1 if total else 0)
