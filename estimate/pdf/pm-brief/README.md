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
