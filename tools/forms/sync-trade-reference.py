#!/usr/bin/env python3
"""TRADE REFERENCE = CREDIT APPLICATION, same shell (Chris, Dec 31 2026: 'it has to be identical in experience').
Copies the shared parts of credit-application/index.html word for word into trade-reference/index.html, between the CREDIT:<name> marks:
  style (the whole look), shell (stars, light, header, menu, container, robot check), words (menu words), robot (Google check),
  light (flashlight + pixels engine), menu (menu + stars code).
Run it after every change to the credit application page:  python3 tools/forms/sync-trade-reference.py
Only look, change nothing (exit code 1 = the pages have drifted apart):  python3 tools/forms/sync-trade-reference.py --check
"""
import pathlib, re, sys
R = pathlib.Path(__file__).resolve().parents[2]
C = (R / 'credit-application/index.html').read_text(); P = R / 'trade-reference/index.html'; t = P.read_text()

def cut(a, b, inc=False):
    assert C.count(a) == 1, ('not found once in the credit application', a)
    i = C.index(a); j = C.index(b, i + len(a)); return C[i:j + (len(b) if inc else 0)].rstrip('\n')

PARTS = {
    'style': cut('<style>\n:root{--i-', '</style>')[len('<style>\n'):],
    'shell': cut('<canvas class="stars"', '\n<script>\n(function () {'),
    'words': cut("  Object.assign(W.en, { m_home:", '\n'),
    'robot': cut('  /* AGC FORM SHARED: robot (start).', '/* AGC FORM SHARED: robot (end) */', True),
    'light': cut('  function surface(host, pixels, SPEC, root) {', '\n  // the menu: website links'),
    'menu': cut('  // the menu: website links', "\n  if (document.getElementById('in-client-flow'))"),
}
MARK = {'shell': ('<!-- CREDIT:%s start -->', '<!-- CREDIT:%s end -->')}
drift = []
for name, body in PARTS.items():
    a, b = (m % name for m in MARK.get(name, ('/* CREDIT:%s start */', '/* CREDIT:%s end */')))
    assert t.count(a) == 1 and t.count(b) == 1, ('mark missing in the trade reference page', name)
    i, j = t.index(a) + len(a), t.index(b)
    if t[i:j].strip('\n') != body: drift.append(name); t = t[:i] + '\n' + body + '\n' + t[j:]
if '--check' in sys.argv:
    print('drifted: ' + ', '.join(drift) if drift else 'same as the credit application'); sys.exit(1 if drift else 0)
if drift: P.write_text(t)
print('updated: ' + ', '.join(drift) if drift else 'nothing to do, already the same')
