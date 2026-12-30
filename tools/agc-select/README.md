AGC SELECT: every dropdown on every AGC page uses this list (Chris, Dec 30 2026: no Windows style box, AGC green #92C64B, no blue).
Rule: a new page with a <select> gets `<script id="agc-select">` with the content of agc-select.js before </body>. `python3 tools/agc-select/apply.py` puts the current version in every page of its list.
