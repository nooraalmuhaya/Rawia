#!/usr/bin/env python3
"""timeline.json -> choreo.js (top document) [+ choreo_frame.js (an iframe app, record with --frame <url-substring>)].
Steps are keyed to spoken words: at('t2_0@formula') is that word's start; at('t2_0', -1.5) is 1.5 s before the line.
Rules (live-demo.md): page changes (tab, nav, row) go in the gap BEFORE the line; inside a line only move/click what
the voice names, on its word. Helpers (choreo_lib.js): move, click(el, {then, dwell, scroll}), btn, roleTab, leaf, row,
navItem, typeInto, clickWhen/moveWhen (wait up to 6 s for the target: lists that filter after typing, tabs that load),
scrollSmooth, scrollToText, selectText, hideCur/placeCur/show, settled. Run: python3 choreo.py"""
import json, os, re
t = json.load(open('timeline.json')); L = {l['id']: l for l in t['lines']}
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
def at(ref, d=0.0, nth=0):
    i, _, w = ref.partition('@'); l = L[i]
    if not w: return l['start'] + d
    hits = [x for x in l['words'] if norm(x['w']).startswith(norm(w))]
    assert hits, f'no word {ref}'
    return hits[nth]['s'] + d
def end(i, d=0.0): return L[i]['start'] + L[i]['dur'] + d
# never redact or hide unless the user asked (a blurred screen reads as broken): then add "user_asked_redaction": true and
# say what is hidden. Record synthetic data instead of hiding real data (G6).
CFG = {'mainSelector': '#ui', 'prewarm': [],
       'accent': json.load(open('engine/brand.json'))['colors']['secondary'] if os.path.exists('engine/brand.json') else None}
# page helpers for this game (its step buttons read "2Apply" as text; the scroller is #ui)
EXTRA = r"""
window.fin = (sel, t) => [...document.querySelectorAll(sel)].filter(e => e.offsetParent && (e.textContent || '').replace(/\s+/g, ' ').includes(t)).sort((a, b) => a.textContent.length - b.textContent.length)[0];
window.B = (n) => [...document.querySelectorAll('[aria-label]')].find(e => e.offsetParent && e.getAttribute('aria-label') === n) || btn(n);
window.step = (t) => [...document.querySelectorAll('[aria-label="Five steps to documented impact"] button')].find(b => b.textContent.includes(t));
window.field = (label) => { const l = [...document.querySelectorAll('label')].find(x => x.offsetParent && x.textContent.trim().startsWith(label)); if (!l) return null;
  return (l.htmlFor && document.getElementById(l.htmlFor)) || l.querySelector('input,textarea,select') || l.parentElement.querySelector('input,textarea,select'); };
"""
TOP = [
 # pre-roll (before the flash): the set-up script left Amal signed in on the main menu; open her journal
 (-6.0, "click(B('My journal'))"),
 (-3.0, "placeCur(900, 420)"),
 (0.0, "show()"),
 # d1: Amal's journal
 (at('d1_0@theme', -0.3), "move(fin('button', 'This week'), 0.32, 0.25)"),
 (at('d1_0@simulated', -0.4), "move(fin('span,div', 'Simulated, no real money'), 1.04, 0.5)"),
 (at('d2_0', -1.5), "click(B('Open Weekly Impact'))"),
 # d2: the five steps
 (at('d2_0@Five', -0.2), "moveWhen(() => step('Learn'), 0.5, 0.75)"),
 (at('d2_0@impact', -0.3), "move(step('Documented impact'), 0.5, 0.75)"),
 (at('d2_1@story', -0.4), "move(fin('h3', 'The quiet door'), 1.04, 0.5)"),
 (at('d3_0', -1.3), "click(B('Answer the challenge'))"),
 # d3: the challenge
 (at('d3_0@helps', -0.3), "moveWhen(() => fin('p', 'What helps him most'), 0.9, 0.5)"),
 (at('d3_1@ask', -0.2), "click(B('Ask what he needs today and come back tomorrow'))"),
 (at('d3_1@tomorrow', 0.3), "click(B('Check'))"),
 (at('d3_2@Learn', -0.2), "moveWhen(() => step('Learn'), 0.5, 0.75)"),
 (at('d3_2@pledge', -0.3), "moveWhen(() => fin('p', 'is waiting for an organiser to confirm your activity'), 0.6, 0.5)"),
 # d4: Apply
 (at('d4_0', -1.1), "click(step('Apply'))"),
 (at('d4_0@idea', -0.3), "clickWhen(() => document.querySelector('#ui textarea'))"),
 (at('d4_0@idea', 0.5), "typeInto(() => document.querySelector('#ui textarea'), 'Check on Uncle Salim every evening.', 45)"),
 (at('d5_0', -0.2), "click(B('Share my idea'))"),
 # d5: Share and vote
 (at('d5_0@Badr', -0.2), "clickWhen(() => fin('button', 'Cook one extra pot'))"),
 (at('d5_0@street', 0.2), "moveWhen(() => B('Start the top idea'), 1.04, 0.5)"),
 (at('d6_0', -1.2), "click(B('Start the top idea'))"),
 # d6: Collaborate with evidence
 (at('d6_0@report', -0.3), "clickWhen(() => field('What did you do'))"),
 (at('d6_0@report', 0.3), "typeInto(() => field('What did you do'), 'Cooked one pot for our street. Uncle Salim got the first bowl.', 20)"),
 (at('d6_0@helped', -0.1), "click(field('How many people helped'))"),
 (at('d6_0@helped', 0.3), "typeInto(() => field('How many people helped'), '4', 60)"),
 (at('d6_0@benefited', -0.1), "click(field('How many people benefited'))"),
 (at('d6_0@benefited', 0.4), "typeInto(() => field('How many people benefited'), '12', 60)"),
 (at('d6_0@photo', -0.3), "click(B('Use a sample picture'))"),
 (at('d6_0@photo', 0.4), "typeInto(() => field('Short note'), 'Uncle Salim got the first bowl.', 14)"),
 (end('d6_0', 0.3), "click(B('Mark as done and send'))"),
 (at('d6_1@hundred', -0.2), "moveWhen(() => fin('p', 'is waiting for an organiser to confirm your activity'), 0.3, 0.5)"),
 (at('d6_1@locked', -0.2), "moveWhen(() => fin('p', 'Your report is with the organiser'), 0.8, 0.5)"),
 # d7: an independent organiser confirms
 (at('d7_0', -1.5), "click(B('Switch user'))"),
 (at('d7_0', -0.5), "clickWhen(() => fin('button', 'Faris'))"),
 (at('d7_0@Faris', -0.2), "moveWhen(() => fin('strong', 'Faris · Organiser'), 1.04, 0.5)"),
 (at('d7_0@organiser', 0.1), "moveWhen(() => fin('h3', 'NUR CIRCLE'), 1.02, 0.5)"),
 (at('d7_1@click', -0.3), "clickWhen(() => B('Confirm activity'))"),
 # d8: the sponsor's report
 (at('d8_0', -1.5), "click(B('Switch user'))"),
 (at('d8_0', -0.5), "clickWhen(() => fin('button', 'Daniel'))"),
 (at('d8_0@Daniel', -0.2), "moveWhen(() => fin('strong', 'Daniel · Sponsor'), 1.04, 0.5)"),
 (at('d8_0@questions', -0.3), "moveWhen(() => fin('span', 'WHAT PROBLEM ARE WE HELPING'), 1.04, 0.5)"),
 (at('d8_1', -0.6), "scrollToText('3 · Did the money make an impact?', 90)"),
 (at('d8_1@part', -0.2), "moveWhen(() => fin('span,div,p', 'Active participants'), 0.9, 0.5)"),
 (at('d8_1@going', -0.2), "moveWhen(() => fin('span,div,p', 'Retention rate'), 0.9, 0.5)"),
 (at('d8_1@helped', -0.2), "moveWhen(() => fin('span,div,p', 'People who benefited'), 0.9, 0.5)"),
 (at('d8_2@ledger', -0.5), "scrollToText('Pledge ledger', 90)"),
 (at('d8_2@receipt', -0.1), "moveWhen(() => fin('th,span,div', 'Receipt'), 0.5, 1.2)"),
 (at('d8_2@evidence', -0.6), "scrollToText('What the Circles did', 90)"),
 (at('d8_2@names', -0.4), "moveWhen(() => fin('#ui *', 'Uncle Salim got the first bowl'), 0.9, 0.5)"),
 # d9: run it again next season
 (at('d9_0', -1.1), "click(B('New campaign'))"),
 (at('d9_0@budget', -0.6), "scrollToText('Target number of people', 120)"),
 (at('d9_0@budget', 0.0), "moveWhen(() => field('Total cap'), 0.3, 0.5)"),
 (at('d9_0@rules', -0.2), "moveWhen(() => fin('h3', 'Funding rules'), 1.04, 0.5)"),
 (at('d9_0@cap', -0.2), "moveWhen(() => field('Total cap'), 0.15, 0.5)"),
]
FRAME = []   # steps inside an embedded app (an iframe, e.g. a dashboard inside a portal): e.g. (at('t3_0', -1.5), "click(roleTab('Settings'))")
# choreo_lib.js: $VIDEO_CREATION_SKILLS_SCRIPTS, then $SK (the plugin's engine/scripts), then this demo's engine/ copy, then the scaffold-time path
_libp = next(p for p in [os.path.join(d, 'choreo_lib.js') for d in (os.environ.get('VIDEO_CREATION_SKILLS_SCRIPTS'), os.environ.get('SK')) if d]
             + ['engine/choreo_lib.js', os.path.join('/root/.claude/plugins/synced/7eda8b51-6507-413c-9f7d-21a9b0bff200_d71ff49b-b28c-42b3-9631-cf79681636be/b4385972-9ed3-422a-ba14-1c63d6303791/engine/scripts', 'choreo_lib.js')] if os.path.isfile(p))
lib = open(_libp).read()
def emit(S, go):
    steps = ',\n'.join(f'  [{int(round(s * 1000))}, () => {{ {js}; }}]' for s, js in sorted(S))
    return 'window.__demoCfg = ' + json.dumps(CFG) + ';\n' + lib + EXTRA + f"\nwindow.__choreo = [\n{steps}\n];\n" + ('window.__go();' if go else '')
open('choreo.js', 'w').write(emit(TOP, True))
if FRAME: open('choreo_frame.js', 'w').write(emit(FRAME, False))
print('top', len(TOP), 'steps' + (f', frame {len(FRAME)}' if FRAME else ''))
