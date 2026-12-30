# "On ... wrote:" line inside a branded email

Seen in the sent AGC 19145 email of Dec 30, 2026, 8:45 AM (Payload in transit).

Cause: `pParas` in the brand kit (`tools/p1brand/p1kit.js`) cuts the body at the signature or the quoted email. The quote header sits just above the quoted email, so with no signature in the draft it stays in our own text. The cut also leaves a broken `<div class="` behind.

Edit: find `FIND.txt` (once in Smart reply, wfl10OYVWJLYZZxkx, draft step) and replace it with `REPLACE.txt`. Same edit in `p1kit.js` and in every live automation that carries `pParas`.

Tested against the live function: no signature, address as a link, with signature, no quote, and a normal sentence starting "On Wed, Dec 30 we ship" (stays).
