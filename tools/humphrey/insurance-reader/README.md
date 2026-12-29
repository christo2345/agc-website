# Insurance reader fix, handover (Dec 29 2026)
Not live. Job and rules: DESK RELAY recm1PgtQZaxIowfA, browser steps: recP6z1rCM99dekid.
1. Save get_automation's JSON of the INSURANCE READER as auto.json next to patch.py.
2. python3 patch.py writes new.json, n1.js (step 1), n3.js (step 3). It stops if the live code changed.
3. Step 1, the AI prompt and step 3 change. Holiday auto-reply fix is included (recrTc3Qrpen0YZ5M).
test.js is the offline test. It needs the live steps 1 and 3 saved as wac5Ml5wyt48ZcfPX.js and wacuGbzt1DAINrfm0.js, plus made-up PDFs in t/
(agc.pdf names AGC as additional insured, m1.pdf and m2.pdf name other parties, wcb.pdf a clearance letter, pic.pdf a picture). The PDFs are not in this public repo.
kit-test/headers-test.js: node headers-test.js tools/p1brand/p1kit.js lists the header each email type gets (kit v6.0).
