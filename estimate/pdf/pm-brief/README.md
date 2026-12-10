# PM BRIEF (internal only)

Internal version of the client PROJECT BRIEF, on the same engine (`../survey-pdf.js`, `makeBrief` with `internal: true`).
Never sent to clients or installers. Saved as `AGC #### - PM BRIEF.pdf` at the top of the project's Drive folder,
plus an Alfred note in the project's Missive thread tagging the PM with the link.

Data keys on top of the client brief: `internal: true`, `title`, `notes` (section notes by title), `kv` (snapshot rows),
`assist` (## sections, ### sub titles, bullets / numbers, **bold**).

Links are standard in every PM BRIEF (Chris, Dec 10 2026):
- `links`: `{ "18910": "<Airtable record URL>", ... }`. Every bare mention of one of these AGC numbers in a body line becomes a clickable link to its record.
- Under each past job's ### heading, a `- **Links:** [Airtable record](url) · [Drive folder](url)` line (Drive folder from GOOGLE DRIVE (INTERNAL); a Missive thread link can be added the same way).
- `[label](https://...)` anywhere in body text becomes an underlined green link.

First one: AGC 19238, approved by Chris Dec 10 2026.
Project data (prices, contacts) is never committed here: this repo is public.

## Automatic (Dec 10 2026)
Airtable automation '🧑‍💼 PM BRIEF' (every 15 min): a brief for every new PARSE / MULTI PARSE project (rollouts: one on the master),
never on hands-off projects. Reference copies of its scripts (no keys in them; the Drive script address and key live only in Airtable):
- `pm-brief-step1.airtable.js`: picks the project and gathers the facts (project, client emails, similar past jobs, installers, rate card)
- the AI step writes the sections from those facts only
- `pm-brief-step3-main.airtable.js` + `engine.min.js` (the brief part of `../survey-pdf.js`, minified): builds the PDF, saves it at the
  top of the project's Drive folder (AGC Drive Folders script, action pmBrief), queues the Alfred note tagging the PM.
