#!/usr/bin/env python3
"""Client portal 0.16.0: the Credit Application card (Dec 9, 2026, desk Alfred 4.3).

    python3 -I client-portal/build_credit.py

Reads   client-portal/index.html            (0.15.0, the build that goes into the Wix HTML embed)
        client-portal/creditapp.client.js   (the Credit Application card + form)
        estimate/pdf/survey-pdf.js          (the AGC PDF engine; the preview only, to show the signed PDF)
Writes  client-portal/staged/index-0.16.0.html          (for the Wix embed AFTER Chris approves; launch freeze)
        client-portal/staged/credit-preview-0.16.0.html  (demo-mode preview on the test client, nothing is sent)
The live Wix embed is NOT touched by this script.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'client-portal' / 'index.html'
MOD = ROOT / 'client-portal' / 'creditapp.client.js'
ENGINE = ROOT / 'estimate' / 'pdf' / 'survey-pdf.js'
OUT = ROOT / 'client-portal' / 'staged'
OUT.mkdir(exist_ok=True)


def once(s, old, new):
    n = s.count(old)
    assert n == 1, (n, old[:90])
    return s.replace(old, new)


s = SRC.read_text(encoding='utf-8')
mod = MOD.read_text(encoding='utf-8')
s = once(s, 'title="Client portal version 0.15.0 · updated 2026-11-21">v0.15.0</span>',
         'title="Client portal version 0.16.0 · updated 2026-12-09">v0.16.0</span>')
boot = "if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();"
s = once(s, boot, mod + '\n' + boot)
(OUT / 'index-0.16.0.html').write_text(s, encoding='utf-8')

# ---- preview: demo data on the test client (Test Testerson, AGC's own test account), nothing leaves the page ----
p = s
p = once(p, "user: { firstName: 'Jordan', company: 'Northwind Retail Co.', logoUrl: '' },",
         "user: { firstName: 'Test', company: \"Test Testerson's Signs & Graphics\", logoUrl: '' },\n"
         "    credit: " + json.dumps({
             'email': 'misterdecals@gmail.com',
             'prefill': {'legal': "Test Testerson's Signs & Graphics", 'address': '12345 The Moon, Crater, Universe',
                         'phone': '(123) 456-7890', 'apName': 'Test Testerson', 'apEmail': 'misterdecals@gmail.com',
                         'apPhone': '(123) 456-7890', 'invEmail': 'misterdecals@gmail.com', 'signer': 'Test Testerson'}}) + ",")
p = once(p, "account: { steps: { account: true, payment: false, credit: false }, warnings: {} },",
         "account: { steps: { account: true, payment: false, credit: false }, warnings: {}, credit: { status: 'Not started' } },")
p = p.replace("firstName: 'Jordan',", "firstName: 'Test',")
engine = ENGINE.read_text(encoding='utf-8')
banner = ('<div style="position:fixed;left:0;right:0;bottom:0;z-index:40000;background:#f59e0b;color:#111;font:700 12px/1.4 Arial;'
          'text-align:center;padding:6px 10px">PREVIEW ONLY · client portal 0.16.0 on the test client (Test Testerson) · '
          'nothing is sent or saved · open My Account → Credit Application</div>')
i = p.rindex('</body>')
p = p[:i] + '<script>\n' + engine + '\n</script>\n' + banner + '\n' + p[i:]   # the engine is only used when Send is pressed
(OUT / 'credit-preview-0.16.0.html').write_text(p, encoding='utf-8')
print('ok', len(s), len(p))
