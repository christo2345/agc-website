# Onboarding email ("Pre-flight check") with Mission Rank

Design approved by Chris, Jan 1 2027. Not live: it waits until Mission Rank is open to partners.

- The three pictures `onboarding_email_by_rank_*.png` are what he approved: six versions, Cadet (new), Cadet (banking first), Pilot, Navigator, Captain, Commander.
- `build.py` makes the HTML from `base.html`, `badges2.js` and `over.js` make the pictures. The paths inside still point to the sandbox they were made in.
- Shows the badge and the rank only. No score, no points.
- Finished steps come first on the roadmap, then the open ones in order: basic info, agreement, tax form, banking, insurance.
- Two buttons side by side, centred: the next step, and "How Mission Rank works".
- Two bullets: "The higher your rank, the higher you are on our list for new missions." and "Log into AGC Flow to see all the details of your rank."
- Names and ranks in the previews are examples.

## In the agent (Archibald, Jan 1 2027, relay rec3BCyE4xqPm2Tlc). Not live, switch off
- `rank-panel.js` = the rank part for PARTNER ONBOARDING (wflRdqoVcQcbcEReA). `RANK_EMAIL` is 'off'; 'test' = Test Testerson only; 'on' only when Mission Rank is open to all partners and Chris says go.
- `patch.py` puts it into the agent's script. With the switch off the agent does exactly what it does today.
- Tests: `node rank-panel.test.mjs`, `node email.test.mjs patched-script.js out_dir` (the agent's real branding code, made-up partners).
- The rank comes from the MISSION RANK table, the line AGC Flow's server writes. Nothing is worked out a second time.
- Roadmap pictures: `email/rank/road-<order>-<done>-desktop.gif` and `-phone.gif`. Order = basic info 1, agreement 2, tax form 3, banking 4, insurance 5, finished steps first. 31 orders, 62 files. MISSING: `road.js` and `versions.json`, which make them, are not on this branch.
