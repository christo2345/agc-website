# AGC Partner Portal

The installers' portal (Home, My Projects and My Profile in one self-contained file).

Live: https://christo2345.github.io/agc-website/partner-portal/

- `index.html` is the whole portal. The HTML box on the Wix **Vendor Portal** page loads it by address,
  so every push to `main` updates the live portal within about a minute.
- `version.json` holds the build number (Version 6.135 = 6135). On load the portal asks for it and, if it
  names a newer build, loads the fresh copy once — only while the sign-in screen is up, never while
  someone is signed in and working.
- The version tag in the corner of the sign-in card shows which version is live.
- Opened on its own (outside the Wix page) the portal stays on the sign-in screen: the Wix page is what
  signs the installer in.
- No secret keys or tokens are in this file. The only key is the public Mapbox browser key (`pk.…`).
- Sign-in is checked on the server (since 6.46). The portal never sees a password hash: it passes what
  the installer types to the Wix page, the Wix backend checks it and answers with a session token.
- Home, My Projects and My Profile never call Airtable or ImgBB themselves. The **secure bridge**
  (`#agc-bridge-src`, copied into each page) sends those calls to AGC's Wix backend (`/_functions`)
  with the session token, and the backend answers only with that installer's own record, projects,
  closeouts and uploads. No prices, profit, client details, internal notes or password hash ever come
  back; banking numbers come back masked (`••••1234`) and a masked value is never saved over the real one.
- Testing an unpublished backend: open the portal with `?agcdev=1` and it talks to `/_functions-dev`.
- The portal fits the browser window: the Wix page tells it the window's height, and Home shrinks to
  fit a short window.
- The top bar is the AGC website's own header (since 6.109): the same markup, styles and scripts as
  `index.html` at the root of this repository, lifted out rule for rule, so the bar, the sound button
  with its volume pill and the menu panel look and behave the same in both places. The portal's bar
  carries the AGC mark, the job name and budget, the sound button and the menu button (no cart, no
  person button). Its menu is the portal's own list: Home (the website), My Portal, My Calendar,
  My Projects, My Profile, Upload Invoice, Service Area, Site Monkey and Sign out, then the website's
  own Call us / Email us row (since 6.118; the email is projects@).
- Home has two cards, My Projects and My Profile (since 6.117). My Toolbox is no longer a card: its
  tools (Upload Invoice, Service Area, Site Monkey) open from the menu. The old card is kept in the
  page, never shown, because the menu opens two of those pop-ups by pressing its buttons.
- ALFRED is in the portal (since 6.114), also the website's own: the bubble in the corner, his chat,
  the live 3D ALFRED whose head follows the pointer, his chimes and his voice when sound is on. He
  appears only once sign-in has succeeded. The 3D code is carried as inert text and only run the
  first time the chat is opened.
- In the portal ALFRED answers only from the portal (since 6.119). He answers the installer's
  questions about their own projects (schedule, address, budget, scope, notes, PPE, shipping,
  contacts, files, invoice, close-out, their list, their next job, their total) and their own
  profile (steps done, rates, insurance, contract, banking with account numbers masked, tax forms,
  services, service area), and says where things are in the portal. He reads the data from the same
  backend, with the same sign-in session, as the three pages, so he sees only what they see. Every
  figure, date and name in an answer comes from a field; an empty field is reported as empty, and a
  question the portal's data does not answer gets "I can't find that in your portal" with Call and
  Email. None of the website's written answers (its knowledge base, jokes, welcome-back lines) are
  carried into the portal, and the live answer service is not called from it. He recognizes
  questions by their wording (a list of patterns in `look/alfred.portal.js`), not with an AI model.
  Since 6.121 that list also covers onboarding ("am I fully onboarded", "what's missing"), single
  facts from the installer's record (website, emails, company, country…), and a question he cannot
  place gets an overview of what is on file instead of a dead end.
- The project on screen comes first (since 6.122). While a project is open in My Projects, a question
  that names no project ("what's the address", "budget", "tell me about this job") is about that
  one, his welcome names it, and the first chips are about it. Naming another job by its AGC number
  or name always wins. My Projects tells the portal which project is open (`agc_project_title`
  now carries the record id as well as the name and budget).
- The same holds in every view (since 6.123). On My Profile he answers about the step that is open
  (Basic Info and its part, Contract, Banking, Insurance, US Tax Forms): whether the portal ticks it
  and what is on file for it. In a project, "what's on this page" is answered for the section that
  is showing (Files, Scope, Schedule, Map, Shipping, Closeout). On Home he describes what the cards
  show, or the tool that is open (My Calendar, Upload Invoice, Service Area). The portal reads what
  is on screen from its own pages (`AGC_ALFRED_ONSCREEN` in the router).
- He answers weather questions (since 6.124): the forecast for a job's address on its install day
  (and due date), or for "today", "tomorrow" or a weekday, and says when a day is inside the
  thresholds My Projects warns on (below 5°C, wet, windy). He gets it the way the project's Weather
  view does: that page's own geocoder, then Open-Meteo's 7-day forecast (Celsius, km/h, mm). With no
  job named or on screen he uses the next job. A job with no address has no forecast.
- With sound on he reads his replies aloud (since 6.120), which sends the reply text to the voice
  service, the same one the website uses.
- What he says is made easy to listen to (since 6.125, `forVoice`); the written reply does not change.
  A job is said by its number only ("AGC 19046", never its long name), and "this job" after the first
  mention when the reply is about one job. CAD / USD / MXN are said as Canadian dollars / US dollars /
  Mexican pesos, with ".00" dropped. No symbols are read out (emoji, the dots and bars between facts,
  slashes, hashes, stars, arrows, brackets); a link is "the link", an email "name at domain dot com".
  An AGC number is read one digit at a time ("AGC 1 9 0 4 6"). Abbreviations are said in full: months,
  weekdays, street types and NW / NE / SW / SE, provinces and states after a city, units (km/h, mm, °C,
  ft, sq ft, ", hrs), sizes (34" x 72" = 34 inches by 72 inches) and short forms (PO, COI, TBD, ETA,
  approx, e.g.). A dollar sign is said as dollars ($100 = 100 dollars).
  A store is said short (since 6.126): its chain and store number only ("SDM 2 2 1", "Walmart 3 1 4 8",
  "RBC 6 8 0 0"), without the mall, street or city after it; a store with no number is said by the part
  before its location ("Scotiabank").
  An address is said by its city only (since 6.127): "1079 Douglas St, Victoria, BC V8W 2C5" = "Victoria",
  and "is at" a city becomes "is in". It uses the installer's own store addresses; about 1 in 100 has no
  city that can be read from it and is still said in full.
  Money is said in words (since 6.128): "$170,144.20 CAD" = "one hundred and seventy thousand, one hundred and
  forty four Canadian dollars and twenty cents" (English; in French and Spanish the voice reads the figure).
  Since 6.129: a project's AGC number is said the first time it comes up, then "this project", in that
  reply and the next ones, until the talk turns to another project (its number once, then "this project"
  again). A list of several projects keeps the numbers. "#" is never said: a store or unit number after it
  is read digit by digit. "ft2" and the like are "square foot". Years are left out of dates. Phone numbers
  are read digit by digit in their groups. A tracking number is "number ending in" its last four digits.
- Maps, forecast and drive time (6.131 fix): AGC_BUILD in index.html must equal version.json. It had stayed
  at 6124, so from 6.125 on every new version reloaded the page once after the Wix page had already handed
  over the Mapbox key (it sends it only once): no maps, no forecast. Now the build number matches, and the
  public Mapbox key (pk.) is kept for the browser tab so a reload cannot lose it. ALFRED's forecast and drive
  time start My Projects out of sight when it has not been opened yet.
- ALFRED answers drive time with traffic (since 6.131): "how long is the drive", "traffic", "how far",
  from the installer's own address to the job (Mapbox driving-traffic vs usual), with a Directions button
  that opens Google Maps with live traffic, and the project map button.
- Since 6.132 the voice never says an AGC number: a reply about one project says "this project" (but "your next job
  is ..." names it by its short store name), a reply naming several says each by its short store name ("Winners 2 1 6 0",
  "Lindt Halifax"). The budget answer is one line: the amount and how it is paid. Reopening the chat says
  "Hey <name>, have any questions about this project?" like the first welcome. The address answer starts
  "The address for your project in Calgary is listed below." (the voice says only that line).
  The chat's forecast uses the forecast the job's Weather view already has when that job is open in My Projects;
  otherwise the map's address lookup, or the job's city (Open-Meteo place search, no key) if that fails. The Weather
  view uses that city lookup too before falling back to the browser's location. The words of the question's topic
  (traffic, weather, budget...) no longer pick a job by its name ("traffic bad?" had picked "Install Traffic Signs").
  The scope answer is the scope (and brief) only: no Products / Size / Service type line.
  Dry humour (6.132): the welcome adds one dry line at random; "tell me a joke" (or the A joke chip) gets one of 12
  installer-shop jokes at random, no repeat until all are told; a question he cannot place gets a dry opener.
- Step 1 leak fix (Wix backend published Nov 20 2026, with 6.132): the backend no longer sends PROJECT STATUS / STATUS,
  the other installers (names, phones, ids), VENDOR INVOICES, INSTALLER UPDATES, the partner STATUS or INSURANCE AGENT,
  nor the budget of a job shared by several installers. It sends AGC SHARED JOB and AGC DELAYED (yes / no) instead, and
  hides the hands-off projects 17329, 17334, 19043 and 19072 everywhere. Home's Total AGC Earnings (and ALFRED's answer)
  count only jobs budgeted for this installer alone and approved by the client.
- Since 6.133 ALFRED calls the installer Mr or Miss + first name ("Hey Mr Patrick"), from SALUTATION on AGC INSTALLERS
  (sent by the backend). Blank or CHECK: the first name alone.
- Contacts (since 6.134): "Onsite contact: Store manager." and "Your project manager is Randall Moffatt, (917) 410-0970."
  The phone is said once (the PM field already holds it), no dash, plus a Call your project manager button.
- Temporary password (6.135 + Wix, Nov 20 2026): a first visit asks for the one-time code in PORTAL TEMP PASSWORD
  (AGC INSTALLERS) before the installer can create a password, so the personal link alone is no longer enough.
  The code is not case sensitive and is cleared when they create their password. No code on file = "ask your AGC
  project manager". A profile made in the last 2 hours (brand-new partner signing up) skips it. To reset a
  password: clear PORTAL PASSWORD (ENCRYPTED), put a new PORTAL TEMP PASSWORD and send it with the link.
  Wix: backend/partnerSession.js (IF.tempPassword), backend/partnerPortal.web.js (partnerCheckTemp), Vendor
  Portal page code (agc_partner_check_temp). Go live: portal page first (it still works with the old Wix code).
- ALFRED's welcome (since 6.130) is one line: "Hey <first name>, have any questions about this project?" (the
  project open on screen; otherwise "your projects", or "your profile" while on My Profile).
- Chat answers (since 6.129):
  - Text in the chat, Scope and Important Installer Notes is shown clean: no stray markdown signs or escapes.
  - Dates in the chat have no year.
  - Shipping shows each tracking number with a button that opens that carrier's tracking page.
  - "Where is it?" answers with the address only, a Google Maps button per address, and "See it on the
    project map", which opens the project in My Projects on its Map tab.
  - "Any updates?" says plainly that job updates are not in the portal yet, where the job stands, and who
    the project manager is, with a button to call them. (It used to dump the whole job summary.)
- His total earnings (since 6.128) are exactly the Total AGC Earnings box on Home and its project count, nothing
  more (no breakdown). Before the box has painted he makes the same sum the box makes.
- My Projects shows more of the job (since 6.156, Chris Nov 24 2026):
  - A due date on the same day as the scheduled date is not shown (Schedule, calendar, ALFRED).
  - Scope: "Equipment to bring" (AGC's approved list for the job) takes the place of Reach and PPE Required; a job with
    no approved list still shows Reach and PPE. Crew size. The lift, when the job has one.
  - Schedule: a row of facts under the dates: store hours on the install day (click for the whole week), date status
    and note, why the job is delayed, revisit dates, AGC's office closed on the install day or within 45 days.
  - Shipping: shipping address, number of packages (the field name had never matched), tracking by store, manifest.
  - Closeout: a row with Photo requirements (pop-up: the link, a YouTube video plays in place), Invoicing requirements
    (the PDF in the file pop-up), the installer's own invoice and whether it is paid (no amounts).
  - Weather: AGC's install-day weather note above the forecast. Files: the site survey and linked data sheets.
  - Store hours, equipment, bill status and AGC's closed days come from the call that feeds Field Ops ALFRED
    (`alfredAiContext`, asked once and kept 10 minutes: `AGC_PORTAL_EXTRAS` in the router). Date status and note, revisit
    dates, delay reason, lift, weather note, tracking by store, manifest, survey and data sheets need the backend change
    in [`wix/portal-6.156-fields.md`](wix/portal-6.156-fields.md): published in Wix on Nov 24 2026. The same change also sends the
    installer's onboarding status and what is missing, tax form, WCB, licences, height training and delivery instructions
    (no page shows those yet; Field Ops ALFRED receives them).
- Time off in My Calendar (since 6.157, Chris Nov 24 2026): an installer marks days as "On holiday" or "Not available".
  - Each range is one row in the AGC Holiday Calendar table in Airtable, linked to the installer, so the PMs see it where
    they already look. The portal lists the installer's rows, adds one, and removes only rows the installer added in the
    portal (rows AGC made for them show without a Remove button).
  - The calendar hatches those days in amber, rings a day in red when a job is already booked on it, and tags the days
    AGC's office is closed. A job's Schedule says "You marked this day off" when the install lands on one.
  - Needs three backend endpoints (`timeOff`, `timeOffAdd`, `timeOffDelete`), described in
    [`wix/portal-6.157-time-off.md`](wix/portal-6.157-time-off.md). Published in Wix on Nov 24 2026. The Time off button
    stays hidden whenever those endpoints do not answer.
- My Projects after Chris looked at Patrick's portal (since 6.158, Nov 24 2026):
  - Scope, right column (desktop): every block opens and closes on its title and the column never scrolls. What does not
    fit is closed from the bottom up; opening one closes others; a block too long on its own gets "See all" (pop-up).
    Order: Graphic Location, Qty installers, Equipment to bring (or Reach, PPE), Lift. Important Notes and Scope of Work
    fold on their titles too (a long Scope of Work still scrolls inside its own box).
  - Schedule: nothing sits above the calendar any more. Store hours, date status and note, delay reason and "you marked
    this day off" are one short line each inside the Scheduled box. AGC's closed days show on their own days of the month,
    red, like a holiday. Revisit dates are green dots labelled Trip 2, Trip 3 (the scheduled day is Trip 1), listed in the
    legend with their dates. The installer's time off is hatched amber. A Time off button opens the form in My Calendar.
  - Weather: a bar at the top says where the forecast is for ("Calgary, AB") and that it comes from Open-Meteo.
  - Closeout: asks the backend for this project's closeouts only (it asked for every project the installer has), and the
    store names show while that loads. The archived view's Google Drive link no longer keeps a stray ")".
  - Home: the Time off button in My Calendar is always shown; a failed load says why in the panel.
  - 6.161: Equipment to bring leaves out the rule "no equipment (charges and notes)" (it says there is nothing to bring).
  - 6.162: phone and tablet review. Measured on the live site: Wix shows the Vendor Portal page to every phone at 320 px wide (its mobile viewport) with the portal frame 320 x 760, and to tablets at 980 px or wider. So "phone" in this file means 320 px. My Projects and My Profile had no phone layout before this version.
    - My Projects on a phone (700 px and under): the list fills the screen; tapping a job opens it full screen with a "Projects" back button, the job's name, and the seven sections as a strip of buttons that scrolls sideways. Every section stacks in one column. Closeout shows the store list first, then one store at a time with a "Stores" back button.
    - My Projects on a tablet (701 to 1199 px): the list is a grid of cards; a job opens with the list hidden and a "Projects" button on top of the section buttons. From 1200 px up nothing changed.
    - My Profile on a phone: welcome and the five steps on one screen; a step opens full screen with a "Steps" back button; every form is one column with 16 px inputs.
    - Home on a phone: the Time off button no longer sits under the close button, the time off form is one column, menu labels wrap.
  - 6.163 (Chris, Nov 29): Home on a phone has no picture buttons and no slide-in panels any more. The My Projects and My Profile cards sit on Home with their back side showing, like desktop: earnings, View Projects and View Calendar side by side, and the profile steps two to a row. Block "PORTAL 6.163: PHONE HOME CARDS" in the Home page; delete it to bring the picture buttons back.
  - 6.164 (Chris, Nov 29): Home on a phone is one screen with no scrolling. One main card holds the earnings and the profile progress on top, then all 8 mini cards two to a row (View Projects, View Calendar, Update My Profile, the 5 steps); the tiles share the height that is left, so it fits from a small phone (568 px) to a tall one. Block "PORTAL 6.164: PHONE HOME, ONE CARD" in the Home page replaces the 6.163 block; delete it to bring the picture buttons back. Desktop unchanged.
  - 6.165 (Chris, Nov 29): phone Home mini cards are words only: no icons, no step numbers 01 to 05, no green check circles, and Update My Profile is a grey tile like the others (no green, no pulse). In the same 6.164 block. Desktop unchanged.
  - 6.166 (Chris, Nov 29): phone Home is the earnings + progress row, then three full-width tiles stacked: My Projects, My Calendar, My Profile (same buttons as View Projects, View Calendar, Update My Profile, renamed on phones only). The five profile steps are left off the phone Home. Still one screen, no scrolling. Desktop unchanged.
  - 6.167 (Chris, Nov 29): the three phone Home tiles get the desktop's angled embossed icons (large, tilted -24deg, top-left corner, off the edge, pressed in with #agc-deboss). My Profile has no icon on desktop, so its tile uses the My Profile card's person symbol. Desktop unchanged.
  - 6.168 (Chris, Nov 29): phone Home order is My Profile, My Projects, My Calendar, and My Profile has the same edges, shadows and bevel as the other two. The welcome line under "Hey <name>" is smaller (10.5 px) and "Add Photo" is smaller (6 px) so it no longer touches the dotted ring. Desktop unchanged.
  - 6.169 (Chris, Nov 29): My Profile stays grey in every state (6.165 only won while the profile steps were locked; a partner with steps done still saw it green). The earnings box takes the full width of the card: label and project count on the left, the total on the right; the profile progress is a full-width row under it. Desktop unchanged.
  - 6.170 (Chris, Nov 29): phone Home has no progress bar and more room between the earnings label and the total. On the My Profile first screen the progress bar and percent sit on top (Steps and Save stay for an open step), and the welcome words are no longer on the page: they show in a pop-up when My Profile opens (once per visit, after the portal's agc_show_welcome) and the "i" next to the progress bar brings it back. Dashes in the welcome words show as commas in the pop-up. Desktop unchanged.
  - 6.171 (Chris, Nov 29): the phone Home earnings total has no currency code after it (desktop still shows it).
  - 6.172 (Chris, Nov 29): the phone My Profile first screen has no welcome buttons (Let's Get Started / Make Changes, Go To My Projects): progress bar, then the five steps. Phone only.
  - 6.173 (Chris, Nov 29): on a phone the top bar names the view on screen, in the middle: MY PORTAL (Home), MY PROJECTS, MY PROFILE, and MY CALENDAR while the calendar is open. The router writes it (#agc-nav-view, checked every 0.4 s and on every view change), only while someone is signed in; the job name that desktop shows there stays off on phones. Phone only.
  - 6.174 (Chris, Nov 29): the five step cards on the phone My Profile screen look like the Home cards: brushed dark grey with the same edges, shadows and bevel, the title in white capitals in the middle, the step's icon large, tilted and pressed into the top-left corner (the Home page's #agc-deboss filter is copied into My Profile for this). No number strip, coloured tag or status dot; the five share the screen's height (an empty footer row that made it scroll is hidden). Phone only.
  - 6.175 (Chris, Nov 29): a white "open me" chevron on the right of every card on the phone Home and the phone My Profile screen. Phone only.
  - 6.176 (Chris, Nov 29): Field Ops ALFRED's jokes: a new set of 68 installer-shop jokes (clean, never about a client or a person) dealt like a shuffled deck remembered in the browser (localStorage agc_fo_jokes_v2), so none repeats until all have been told, across visits too. On a phone, more space between the My Profile cards (18 px).
  - 6.177 (Chris, Nov 29): nothing on a phone sits under ALFRED's chat button (62 px, 22 px from the right, 14 px from the bottom). Home keeps its bottom 86 px for it (the version tag sits there, to its left), the calendar keeps the same space under its last row, and the My Profile cards end above it (their gap and height shrink on a short phone). My Projects already left 84 px under its list (6.162). Checked at 568, 700 and 844 px high.
- 6.178 (Nov 29): stays signed in through a reload of the same tab (sessionStorage, 5 minute idle limit kept; sign out and a 401 still forget it). Sound is on by default in the portal and starts on the first tap; turning it off with the switch keeps it off for the visit. Every tap wakes the audio back up on phones. ALFRED says a short spoken welcome once per visit, pointing to his chat at the bottom right.
- 6.179 (Nov 29): the line under "Hey <name>" on Home is new on every visit (phone and desktop): weather where the installer is (Open-Meteo, place looked up from their address once), next install and its forecast, installs this week, jobs waiting on a quote, profile steps left, day and time. Never repeats the last 6 lines; standard welcome if nothing loads in 4 seconds.
- 6.180 (Nov 29): phone Home, the version tag starts at the My Calendar card's left edge and its middle lines up with ALFRED's button (measured live).
- 6.181 (Nov 29): the sound switch shows ON as soon as the portal opens (no pulse); the sound itself starts on the first real tap (pointerup / touchend / click, which iPhone accepts), or at once when the browser already allows it. Tapping the switch before that turns it off.
- 6.182 (Nov 29): phone chat slides up from the bottom as one quick sheet (0.45 s) instead of zooming out of the bubble; the flat ALFRED picture is never shown, the live 3D ALFRED fades into his spot (spot removed when the phone cannot show 3D).
- 6.183 (Nov 29): ALFRED's voice on phones: sound starts only on touchend / click / keys (iPhone does not unlock sound on a finger's pointerup, which left the voice locked while the music played); every tap re-primes the voice unless he is speaking.
- 6.184 (Nov 29): phone My Profile steps fit one screen (checked at 320x568 and 320x640): tighter fields (inputs keep 16px text so iPhone does not zoom), pairs side by side (Contact: Company+Website, First+Last, Email+Phone; Contract: Company+Date; Banking: Company+Email, Country+Bank, Account name+type), slimmer section bars, services two per row, tax forms as slim rows, slim upload zones. Contract terms and the info for the insurance agent open in a pop-up. Payment Details gets Holder / Bank / Void check tabs (red dot = still something to fill). Bottom 70px kept clear for ALFRED. Code: style block 6.184 and script#m184js in the profile page.
- 6.185 (Nov 29): phone My Profile. Part bars (Contact Info / Services / Rates / Notes and Holder / Bank / Void check) are the website hero's dark plate: the selected tab shows its name on a brushed grey shape that slides like a drop of water, the others show only their icon (green when done, red dot when something is missing). A field that shares its row takes the whole row while typed in; tapping another field or Enter puts it back. Text boxes wider (one gutter instead of two). Keyboard: the field scrolls into view inside the profile area and the page is put back at the top when the keyboard closes. Code: style 6.185 and script#m185js in the profile page.
- 6.186 (Nov 29): no more "refresh by itself": the 5 minute idle sign-out used to reload the page, and the password-free link signed straight back in. A session opened by the link alone is no longer timed out; an idle password session is locked in place (sign-in screen over the page, no reload; same person picks up where they were, someone else gets a fresh page). Phone Rates: Rate/Hr, After-Hrs, Min Charge and Cancellation Fee stacked (name left, price right; Cancellation Fee was already saved, just cut off). Profile part bar icons are solid lime glyphs like the menu's.
- 6.187 (Nov 29): phone profile part bars: the selected pill is as wide as its name (16px each side), the icons share the rest of the bar evenly.
- 6.188 (Nov 29): phone fields widen and shrink smoothly (0.42 s glide over the neighbour, which fades; nothing else moves). My Projects no longer redraws itself on the 30 second check when only Airtable's signed file addresses changed (it looked like the page resetting).
- 6.189 (Nov 29): after the phone reloads the page by itself (iPhone, Chrome), the portal comes back on the same screen, and My Profile on the same step and part, instead of My Portal (sessionStorage agc_portal_view / agc_prof_pos, only within 30 s of a restored session).
- 6.190 (Nov 29): phone My Profile. Fields widen again when tapped (6.188 had a name clash that stopped it) and the wider boxes / keyboard rules lost in 6.188 are back. Part bar no longer restarts its slide on every class change (the glitch), name fades in without changing width. Rates: one field per row, name above a full-width box, plus the new Cancel Window pick list (Same day, 24 hours, 48 hours, 72 hours, 1 week) saved to AGC INSTALLERS > CANCELLATION WINDOW (fldawU7NIvOoX5yeU, on desktop too). An i button at the end of the progress row opens the view's name and description in a pop-up.
- 6.191 (Nov 29): ALFRED says what is on the screen the first time each view opens in a visit (My Projects, My Calendar, My Profile, and each My Profile step and part, from the step's own description), only with sound on and his voice not muted. Diagnosis: the version tag shows how many times this tab loaded the portal and how long it was quiet before ("Version 6.191 · L3 · 41s"), so a real reload can be told apart from a redraw.
- 6.192 (Nov 29): phone fields widen on a real tap in every two-box row (Contact's boxes were held at half width by a max-width rule; tested with real taps, Contact, Contract and Banking).
- 6.193 (Nov 29): the every-minute reset. The Wix backend re-reads the installer record once a minute to check the session; when that read fails for a moment it answers 401, and the portal signed out and reloaded (the link then signed back in). A 401 now asks the Wix page to re-check quietly (at most every 10 s): still good, only the session is refreshed in the pages; a really ended password session shows the sign-in screen over the page. No reload. A Wix error while signed in no longer covers the page.
- 6.194 (Nov 29): Step 1 Part 2 is called "Services Offered" (was "Skills & Work Type"). ALFRED's view lines: only the last request within 0.9 s is spoken, so the step line and the part line no longer cut each other off.
- 6.195 (Nov 29): reload diagnosis on the version tag after a reload: "L3 · 4s · K". R:out / R:who / R:ver = the portal reloaded itself (sign out, someone else signed in, newer version); U = something else unloaded it (the Wix page or the browser); K = no goodbye at all (the phone killed or froze it); H added = it had been in the background first.
- 6.196 (Nov 29): the reset tag read "L2 · 2s · K": the iPhone kills the page (memory). Phones now: views not on screen are display:none once faded out (put back when shown), and no backdrop blur anywhere (shell and all three pages, via agc-look-tokens).
- 6.197 (Nov 29): phone Services: an opened service is a tight list that fits (36 px title, 30 px Select All / View More, 28 px option rows, scrolls inside itself only when long). Contact Info, Rates and Notes get the same red Select Your Services style title bar (Notes gets one added).
- 6.198 (Nov 29): phones (the iPhone kept shutting the page down, with music off too). Stars are still on phones (drawn once: page skies, sign-in sky, ALFRED's chat sky). Music on phones is a 48 s recorded loop, audio/ambient.m4a (588 KB, same chords and sparkles, made with numpy, loops seamlessly), played from jsDelivr (github.io as second source) through the sound system, instead of a dozen live tones; the echo for button sounds is 0.9 s instead of 6 s. Desktop unchanged.
- 6.200 (Nov 29): 6.199 reverted (Chris: keep the icons: spinning coin, sound pulse, ALFRED's animated icon, embossed tiles). It did not stop the reset either.
- 6.201 (Nov 29): phones (iPhone still shut the page down, Safari too): My Projects and My Profile load only when opened (not at start, not for Home's warning badges), and a view left for 30 s is let go of (blank page) and loads fresh when opened again. Home always stays. Nothing looks different.
- 6.202 (Nov 29): phone music never stops: the loop is decoded once and each pass starts 2 s before the last one ends, crossfading (a repeating file leaves a gap on iPhones at each restart). Falls back to the repeating file if it cannot be decoded (window.AGC_loopMode says 'buffer' or 'file').
- 6.203 (Nov 29): phones: the view's name moves out of the top bar into the view as a title: MY PORTAL above the greeting, MY PROJECTS above the search, MY CALENDAR at the top of the calendar, MY PROFILE above the progress bar on the steps screen (not inside a step). Added by the router (agcViewTitles).
- 6.204 (Nov 29): My Profile: the welcome pop-up no longer opens by itself (only from the i button). The red pulse on fields and step dots is put in step once per element instead of being stopped and restarted on every field every 0.5 s (a forced layout and a new animation each time, about 1,700 a minute: a likely cause of the iPhone shutting the page down on My Profile, "L31 · 4s · K").
- 6.205 (Nov 29): phones: every section title inside a My Profile step (Contact Info, Services Offered, Rates, Notes, Sign Agreement, Account Holder, Bank Details, Insurance Details, Upload COI, Upload, Canadian / US Banking) is the plain white MY PORTAL style title: no bar, no red, no icon. Services title reads "Services Offered" ("Services:" + count once some are picked).
- 6.206 (Nov 29): phone Rates: room under Current Status; a chosen availability fills the whole pick list with its colour; Cancel Window and Current Status open the site's dark pop-up (site-style rows, availability rows with their colour dot) instead of the phone's grey picker; the price ▲▼ buttons are the site's dark brushed buttons.
- 6.207 (Nov 29): phone Notes: no "Additional Notes" label under the NOTES title; a Go to next step button under the box (runs the desktop's goNext: checks step 1, moves on to the contract).
- 6.208 (Nov 29): phones, My Profile: section titles removed from inside every step (the part bar shows where you are), a little room above the first field, part bar icons that are not selected are white.
- 6.209 (Nov 29): phones. My Profile: every change of view (step, Basic Info part, Holder / Bank / Void check) is a slow crossfade; no more one-frame flash of the desktop layout; the part bar stays live. ALFRED chat: the mic button always shows; it stops after 2 s without new words and sends the question; where the browser cannot listen (Chrome on iPhone, or inside the Wix frame without the dictation helper) the box says so.
- 6.210 (Nov 29): phones, ALFRED chat mic works in every browser (Chrome on iPhone included): the phone records (16 kHz WAV), stops after 2 s of quiet, Cloudflare worker agc-speech (Whisper large v3 turbo, Workers AI binding AI, AGC origins only; source in cloudflare/agc-speech-worker.js) returns the text, ALFRED gets it as the question. Inside the Wix page the dictation helper v2 (wix/dictation-helper.html) records for the frame.
- 6.211 (Nov 29): phones, My Profile: every step's container (Basic Info part cards, Contract, Banking, Insurance, Tax forms) in the same dark brushed grey as the My Portal card (class m211-dark, added by its light brushed background).
- 6.212 (Nov 29): phones, Contact Info: more room above and below the fields inside the card, and the card sits halfway between the part bar and the space kept for ALFRED's bubble (not while the keyboard is open).
- 6.213 (Nov 29): phones, inside a My Profile step: Steps sits under the step's container on the left; the i button is gone; on each new view the progress strip shows, its bar grows slowly to the real value, then fades and folds away until the next view.
- 6.214 (Nov 29): phones, My Profile: no progress strip inside a step; on the main My Profile view (the five steps) the bar grows slowly from empty to its value each time the view comes on screen, and later changes grow smoothly.
- 6.215 (Nov 30): phones, My Profile step 1: an open service group shows all of its services (the card grows and the page scrolls, no small box scrolling inside; the 244 px cap from earlier phone rules is lifted); more room above and below Unionized Workers; more room between the Rates fields. CANCELLATION WINDOW already exists in AGC INSTALLERS (single select, same five choices) and is saved by the backend, so no Airtable change was needed.
- 6.216 (Nov 30): phones, My Profile. Notes: while the notes box is empty, a line says notes are optional and to tap Go to next step. Contract: leaving a step and coming back redrew it from a saved copy of the screen that already held the phone buttons, so Read the agreement terms, Steps and Go to next step came out twice and the copies were dead; live buttons are now marked and stale copies removed. The Agreement terms window is solid (the form showed through it). The signature box: the first visit only listened to a mouse, so a finger could not sign, and the ink landed above the finger (an 80 px drawing surface squeezed into a 64 px box); now the surface is matched to the box before each stroke and a finger draws directly, then the page saves as before. Date box padding, a real Clear button, a readable I agree line.
- 6.217 (Nov 30): phones, My Profile. Contract on file and Banking on file were pinned over the form card at its size, but their content is taller on a phone (icon cut off at the top, button hanging over Steps); on phones the overlay now takes the card's place and fits its content. ALFRED's step line: on an on-file screen he reads that screen (key stepN-onfile) instead of "sign to complete"; after a phone reload back onto a step the line now plays (the restore went around the narrated path); a line asked for before the sign-in finishes waits for the sign-in and for the welcome to finish instead of being dropped.
- 6.218 (Nov 30): My Profile information pop-ups (About on the main view, and the step "i" if it is shown) sit on solid black, and the portal's top bar, ALFRED's bubble and the stars fade out while one is open (class agc-blackout on the portal's html, set by the profile page); all come back on close.
- 6.219 (Nov 30): the red "locked part" notices are removed everywhere ("Contract has already been signed, you are done here." and the "Click edit to make changes" pill): showLockedWarning and showLockedTipFor do nothing now, callers unchanged. Phones, Insurance: expiry date and coverage amount one under the other; coverage shows a $ in front, a number keyboard and commas (saved as the same number); the Certificate of Insurance box is 220 px tall so the certificate preview is readable (tap for full size), Remove above it.
- 6.220 (Nov 30): phones, My Profile never scrolls at a phone window of 478 px or taller (checked 478, 548, 598; a 388 px window still scrolls a little on Basic Info and the contract): the Steps button sits in the strip kept free at the bottom beside ALFRED (main-content padding-bottom 12 px instead of 70), Basic Info spacing from 6.215 to 6.216 trimmed, and Insurance fills the screen with the Certificate of Insurance box taking the room left (6.219's fixed 220 px made it scroll). Insurance boxes all share one width and left edge; status no longer cut off; Remove is a round x in the corner so the certificate uses the box. Dates read from the left (iPhones center them).
- **6.221** My Profile on phones: tapping the ✕ on the certificate of insurance, void cheque or tax form now asks first (Keep it / Remove; the certificate is deleted from Airtable straight away, so this matters). A PDF certificate is drawn from the PDF itself with pdf.js, so the preview is sharp and full screen is a 2400 px render. Full screen: pinch to zoom toward the fingers, drag with one finger to move it, stays sharp when zoomed, top bar and Alfred button hidden behind it.
- **6.222** Phones: Policy Expiry Date no longer runs off the right edge on iPhone (date boxes obey the column width). Insurance status labels shortened so they fit (Active, insured / Expiring soon / Expired, please renew / Not approved), dashes removed. Tapping a My Profile step tile now plays the click (the tiles were plain boxes). Every My Profile view gets Contact Info's 32 px above its box and 14 px to the Steps button; Services and Rates trimmed slightly so they fit without scrolling.
- **6.223** Background music halved, about 6 dB quieter (phones 0.55 to 0.28, computers 0.3 to 0.15, fallback player 0.35 to 0.18). Alfred's voice and the clicks unchanged.
- **6.224** Phones, My Profile: when the open step is finished, a Next button (same style as Steps) sits at the right of the Steps row and opens the next step. It moves left to clear the Alfred button when they would overlap. Not shown on the last step or on unfinished steps.
- **6.225** Phones, My Profile: Next now sits right beside Steps on the left (8 px apart) instead of at the right edge.
- **6.226** Insurance step voice says the partner's status instead of the explainer: expiring (date and days left, upload the renewed certificate), expired, needs a fix (the reader's sentence), or active until the date. No certificate and no date yet keeps the explainer. Hook: window.AGC_stepVoice(key).
- **6.227** Phones: Steps and Next line up with ALFRED's bubble (moved only into empty space, never a scroll). Calendar pop-up: opening chime and closing note; every time it opens ALFRED says the next install date and how many installs in the next 30 days (or that nothing is booked). Version label is the number only (6.227), no word and no reload codes.
- **6.228** My Profile: tapping step 1 (Contact Info) on the steps screen opened the first unfinished step instead (it ran the CONTINUE button's code); now it opens step 1, and only the green CONTINUE / FINISH UP button jumps ahead. After a reload the portal no longer pulls you back to the last step once you have opened one yourself. ALFRED spells ACH, EFT and COI letter by letter. Insurance on phones: the expiry date text is centred (same height as the coverage box); full screen certificate: the close button sits at the top corner, clear of the document.
- **6.229** Phones, My Profile: the box and the Steps row no longer twitch (the 6.222 spacing and the 6.227 bubble line were two adjusters undoing each other; now one calculation sets both, Contact Info measured still over 4 s). Click sound also plays on anything the page made tappable in script (pointer cursor), e.g. calendar days and project pills.
- **6.230** Phones, My Profile: Steps and Next live in their own bar pinned on ALFRED's bubble line (never redrawn or moved by a step); the area keeps room for it, no scroll in any step at 478 px. Every step shows its title under the top bar (Basic Info, Contract, Banking, Insurance, US Tax Forms). Insurance step card shows an orange ! while the policy expires within 30 days (red once expired). US Tax Forms: one-line 'who it is for' under each form, a WHICH FORM? pill beside the title opening a short guide (ALFRED reads it), form names on two short lines, upload box fills the free room (about twice as tall). A tap on a step, tab, Steps or Next now always cancels the after-reload return to the last step.
- **6.231** US Tax Forms guide (WHICH FORM?): a HOW-TO VIDEO button beside GOT IT opens the tax help video from the old onboarding (youtube.com/watch?v=sbCYaDFjQFk) in a new tab; the guide still fits with no scroll.
- **6.232** ALFRED's spoken welcome waits for the first tap anywhere in the portal (pages included) and plays 0.6 s after it. Phones lock sound until a tap, and with the personal link there is no tap before entering, so the welcome used to play into silence and be used up.
- **6.233** iPhone: the tap that switches sound on now also unlocks ALFRED's voice player (after the sound engine is built, since his voice is routed through it). Before, only later taps unlocked it, so the welcome right after the first tap was blocked.
- **6.234** ALFRED voice log: every attempt to speak is logged (skipped and why, voice service answer, audio size, routed through the sound engine or not, played / blocked by the phone / player error). Tap the version number on Home 3 times to show it; tap the panel to close.
- **6.235** ALFRED voice mute (the speaker button in his chat) now lasts for one visit only; an old mute saved in the phone is cleared, so every visit starts with him talking. Mute and unmute taps are written to the voice log.
- **6.236** Contract on file overlay shows again (tile tap and coming back from another step): its card finder now also matches the style text the browser rewrites with spaces after the phone restyle. The Next button is phone only (700 px wide or less); desktop never shows it.
- **6.237** From a sweep of all 255 partners with onboarding data: Insurance no longer reads out the Banking on-file message (each step reads only its own overlay); a tax form on file is said as on file; the Tax Forms line has no dash and is friendlier.
- **6.238** The portal never writes INSURANCE STATUS to Airtable (AGC, the INSURANCE READER and the daily INSURANCE WATCH own it); the status box only shows it. Expiring soon is 30 days everywhere (was 14 in the box), and the box never shows ACTIVE over INCOMPLETE / NOT APPROVED / N/A.
- **6.239** Banking comes back on a return visit: saveS3 and syncStateFromDOM no longer let a box that has not been filled in yet (the account name, type and numbers are put back a moment after the country) wipe the saved value; an empty box only clears a value when the partner emptied it. The banking Company box shows the partner's COMPANY (it showed the billing address) and is never saved from there.
- **6.240** My Profile: when a step card shows the warning icon (insurance expiring soon or expired), ALFRED's My Profile line says it (date, days left, what to upload) instead of the general line.
- **6.241** ALFRED adds a short dry quip to every other narrated line (per screen pools, rotated). Phone view titles (My Portal / Projects / Profile / Calendar) and step titles get 10 px more room under the menu bar and a green icon each. Leaving a view, a step or a pop-up stops ALFRED at once, and a step line that comes due after the partner has left is dropped. Tax form card icons are embossed like the mini cards (phones).
- **6.242** Step title: 14 px below it, the same as above (8 px on both sides on a part that would not fit otherwise). After an iPhone reload, My Profile only returns to its last step when the reload came back onto My Profile, and only once (a reload onto Home then opening My Profile went to Insurance).
- **6.243** Phones: every step box has 14 px above and below (fixed-size boxes such as the Banking and Contract on-file cards are centred); Basic Info title and tabs never move between parts; Rates in two columns; shorter service rows; Notes box sized to fit. Insurance and Tax Forms: room under the upload box, file names stop before the remove button. Which form? pop-up smaller and higher; How-to video text smaller. Solid view icons; no title on My Portal. ALFRED: Basic Info parts say where they stand (services count, availability, notes), and back on the step cards he says how many steps are done and what is next.
- **6.244** Home tiles: the green hover look is for a mouse only (a phone kept it on after a tap, so My Calendar stayed green). My Profile progress bar (phones): starts empty and grows once to its value, no jump and drop. My Projects: the 30 s refresh keeps the list's scroll, and on a phone or tablet does not redraw an open project (it shows the new data next time it is opened).
- **6.245** My Projects no longer redraws itself every 30 s: the store names and job warnings the page works out after loading are carried into each fresh copy (they made every refresh look like a change), and the store-name lookup only redraws when a name changed. After a phone reload My Projects comes back on the same project, tab and list scroll. Menu: My Profile gets the step cards' orange / red ! for insurance. Hidden panel (tap the version 3 times) also lists page loads and My Projects redraws (with what changed).
- **6.246** The portal never reloads itself (Chris: only when the person reloads it). The new-version check only notes a newer version in the hidden log; My Profile goes back to the step cards instead of reloading when Basic Info cannot be restored. Sign out and someone else signing in still reload, as the person asked for it.
- **6.247** Hidden panel: each page load also says who reloaded it (the whole Wix page started over, or only the portal's box was reloaded by Wix), from what the Wix page sends first.
- **6.248** Hidden panel: each page load also says how the page before it ended: killed with no goodbye (the phone dropping it, with the last second it was alive) or closed / navigated away (a person, Wix or a script). Heartbeat every 5 s.
- **6.249** Hidden panel: every 5 s a sample of what each view holds (images and megapixels, canvases, animation frames per second, page size, map on); a killed page's line shows what it was holding just before (finding why the iPhone drops My Projects after ~3 min).
- **6.250** Hidden report panel: COPY button (top right) copies the whole report; the panel stays open.
- **6.251** My Projects on phones and tablets: a picture (over 0.06 MP) or document frame that is not on screen at all (a closed tab, a closed viewer, the list while a project is open) is let go of and put back from cache the moment it shows again. The report showed the iPhone killing the page while it held 123 pictures / 44.8 MP, then 66 MP with one 21 MP photo. Nothing on screen changes.
- **6.252** (phones only): My Projects tab row is now the My Profile plate (green icons, the open tab's word on the sliding brushed bubble); a big centred wheel on the first open of My Projects that stays until the first three projects are on the list; pictures more than about one screen away from view are let go of and come back as they get close (126-project test: 172.8 MP held down to 11.5 MP). Desktop unchanged.
- **6.253** (phones only): My Projects card view switch beside the search, like the Mimuro partner portals (every card full or compact, a caret opens one compact card, remembered on the phone); white icons on the project tab plate; the Projects back button is an icon only; the view title under the tab plate is gone; Files arrows only when there is more than one file (the same file attached twice counts once), and the tapped arrow turns white. Desktop unchanged.
- **6.254** (phones only): the card view switch sits on the My Projects title row, right side, with the search under it; the Files arrows now step the big picture straight through every file in order and wrap around (the hidden thumbnail wheel used to swallow the taps). Desktop unchanged.
- **6.255** (phones only): every picture in My Projects over about 2.6 MP is shown from a sharp phone-size copy (1600 px long side, about 1.9 MP) made on the phone from the original; a 21.3 MP layout photo now holds 1.9 MP instead of 21.3 MP. Download still gives the original. Desktop unchanged.
- **6.256** (phones only): Site Monkey and Sign out taken off the menu; each PDF preview in My Projects now closes its PDF once drawn (every project used to keep another copy of each PDF, the 9.3 MB site survey included); the report now shows PDFs open/read and frames per view. Desktop unchanged.
- **6.257** (phones only): the menu is one grid of nine with no second row: Home, My Portal, My Projects, My Profile, My Calendar, Service Area, Upload Invoice, Call AGC, Email AGC. Desktop unchanged.
- **6.258** (phones only): PDFs in Files are drawn fitted in the box (no more cut off); the Files box has Full screen and Download buttons; full screen shows every PDF page fitted to the width with + and - zoom, drawing only pages near the screen and closing the PDF after; the viewer's Print, Download and Close are plain white icons; swipe left or right on the Files picture to move between files. Desktop unchanged.
- **6.259** (phones only): Files hides the file name bar; Scope is tighter and every section starts closed; slimmer status pill row; the map fits the job's locations and the installer on the phone (the desktop 380 px popup margin is gone on phones), its popup starts as a small Locations button, touch is pan and pinch only (no tilt, turn or auto fly-around), 3D terrain off on phones; Download opens the iPhone save sheet (Save Image puts it in Photos), with a Save to Photos button if the phone wants a fresh tap. Desktop unchanged.
- **6.260**: phones only: Shipping uses the Scope-style cards (shipped: Received / Issues first, then the fields in one column); Weather fits one screen (today and its six readings on one row, compact days, short hourly graph); Closeout has a slimmer top so the store list gets the room. All screens: the 30 s refresh no longer redraws My Projects when nothing changed (closeout progress is carried over; jobs compared field by field). The report now shows the open tab/section and whether the map is on (and 3D).
- **6.261** (phones only): no file name in the full-screen viewer; its Print, Download and Close icons sit on the right. Desktop unchanged.
- **6.262** (phones only): the full-screen viewer's Close sits under the menu button, Download under the sound button and Print one step left, measured from the real header buttons. Desktop unchanged.
- **6.263** (phones only): the map lives only while it is on screen (leaving the Map tab, the job or My Projects shuts the map, markers, route pulse and weather drawing down; opening Map builds it fresh), after a crash report showed it running behind Closeout; ALFRED narrates each job (name, status, due date, stores) and each of its views from the job's data; ALFRED speaks on the calendar's project pop-up and the time-off panel. Desktop unchanged.
- **6.264** (phones only): the card switch is a plain icon the size of the My Projects title icon; ALFRED reads the Important Notes and Scope of Work aloud on Scope; ALFRED's map line has the drive time, traffic and the weather there, and a tapped location gets its drive time, parking nearby and directions; ALFRED says job numbers the team's way (19194 = nineteen one ninety four), screen unchanged; memory: phone-size photo copies made one at a time, the first Files picture opens from Airtable's smaller copy, the background refresh runs every 2 minutes on phones and not while My Projects is hidden. Desktop unchanged.
- **6.265** (phones only): ALFRED stops the moment you change tab, open another job, go back to the list or close a calendar pop-up, and the new view's line follows; each visit to a view is spoken again; job numbers get a short pause after the first part (nineteen, pause, one ninety-four). Desktop unchanged.
- **6.266** (phones only): the shared SITE-SURVEYS PDF (attached to about 1,600 jobs in Airtable) shows in Files only on site survey jobs; Scope lists Important Notes, then Scope of Work, then the rest, and ALFRED reads them in that order; a tap on a tab, a job or Back stops ALFRED at once; job numbers paused with a plain comma (nineteen, one ninety-four). Desktop unchanged.
- **6.267**: ALFRED starts sooner everywhere (narration wait 0.9 s to 0.3 s; profile steps 1.1 s / 0.9 s to 0.5 s / 0.4 s; a line over about 180 letters is made in two parts so the first sentence plays while the rest is made). Phones: My Projects lines go out about 0.2 s after the view opens; the map line is said at once and the drive time follows as its own line; the weather line gets a dry joke that fits the forecast (cold, bitter cold, snow, rain, storms, heat, wind, nice).
- **6.268** (phones only): memory: Files pictures and the full-screen viewer use Airtable's ready-made large copies (no originals opened and shrunk on the phone); a PDF in the Files box shows Airtable's first-page picture; the hidden thumbnail strip no longer reads every PDF of every job (5 jobs: 1 PDF read instead of 10); full screen still opens the real PDF and Download the original. ALFRED gives a summary of the card list (upcoming, confirmed, missing invoices, closeout photos, awaiting payment from AGC) instead of the generic My Projects line. Desktop unchanged.
- **6.271** (phones only): ALFRED reads Scope one section at a time in screen order, opening the section he is reading and closing it when done (Important Notes, Scope of Work, each section and each piece of equipment); the map's drive-time line waits until the map line has been said (it could cancel it before); Shipping to the lead installer is said as "the address we have on file for you, shown below". Desktop unchanged.
- **6.272**: every view is read aloud about 1 second after it opens (narration wait 0.9 s; My Projects views and profile steps ask about 0.1 s after opening; My Profile as soon as it can tell its warning instead of a fixed 1.5 s); a short pause between a job's introduction (name, status, due date) and its view.
- **6.273**: phones only, a recorder of the last 25 things that happened before a reset (taps, view and tab changes, the job open, Chrome going to the background, screen or address bar size changes, ALFRED talking), shown in the report under BEFORE THE LAST RESET. Nothing visible changes.
- **6.274**: phones only. ALFRED reads Scope as normal speech: shouted words in normal case (short codes stay), no symbols, slashes and dashes become pauses, short bullet lists said as one sentence, long bullets as their own sentences, each section said as a sentence ("The graphics go inside the store.", "This job needs 1 installer.", "For the site survey: ..."); job names and schedule notes the same. Map popup: a Directions button under each location opens the Google Maps app with driving directions (iPhone: comgooglemaps link, with an Open in the browser button if the app does not open in 2 seconds; Android: the Google Maps link); the popup's Get Directions links do the same.
- **6.275**: phones only. Scope is one continuous message from start to finish; each section opens when ALFRED reaches it and closes when he moves on (shell: AGC_voicePos, how far through the whole line he is across both parts). Map popup: when open it sits above everything in the page on a black background (tap the black to close), just under ALFRED's bubble. Phone map made without the 3D terrain data, hillshade and 3D building shapes it never shows (flat map), no 4x edge smoothing, smaller tile cache, after two resets 10 to 30 s after opening the map's locations.
- **6.276**: phones only. Scope sections open and close while ALFRED reads them even when the view is drawn again mid-read (each section is found by its name every time). Scope said as talk, not reading: joining words (so, also, oh and, plus, on top of that), contractions, the odd um or alright, different wording each time, lists in boxes read with commas. Map drawn at 2x on 3x screens; the reset recorder gets the map's events (made, loaded with its drawing size, moving, zoom, tile errors, graphics taken away by the phone) and a sign of life every second while a map is up.
- **6.277**: phones only. The open map popup is centred in the space between the locations button and ALFRED's bubble.
- **6.278**: phones only. Every reset landed 1 min 45 s to 2 min 50 s after load, the time of the 2 minute background refresh of the project list. On phones the list is no longer refreshed on a timer (still fetched when the page opens and when you come back to Chrome); the store name search runs only for stores whose names are not known yet; the reset recorder logs each refresh starting and finishing.
- **6.279**: phones only, nothing on screen changes. Mapbox on an iPhone does not give back memory it has used: it now runs 1 background helper instead of about 3 (each kept its own copy of the map data) and asks for at most 6 map pieces at a time; the map is built once and used again for every visit and every job (it was thrown away and built fresh each time Map was opened).
- **6.280**: phones only, nothing heard or seen changes. ALFRED's voice lets go of its sound as soon as it is not needed: a line cut short (changing view) or finished is thrown away and the player emptied (cut-short lines used to stay in the browser for good); a second half arriving after he was stopped is dropped. The full project list is no longer copied into the tab's storage on phones (several MB, two or three times per load; the 12:07 report showed that part of the browser died 9 s before the page).
- **6.281**: phones only, looks and moves the same. Rain and snow are drawn at the size they are shown (they were drawn on a 1600 x 900 canvas, over 3 times the screen, 60 times a second, over the map and on Weather). Weather opens over a live map on phones; the map under it (and its snow) now rests while Weather is open, and comes back when Map is opened.
- **6.282**: My Profile, Contract and Banking: when the step is already on file ALFRED again reads its overlay ("Contract on File... No further action is required"), not the usual sign or enter-details line. Since 6.272 he asked before the overlay was in place; a finished step now waits up to about 1.2 s for it.
- **6.283**: phones only. Schedule: no Time off or See All Jobs buttons under the calendar; the date card, calendar and key tightened so the whole view fits without scrolling. ALFRED reads Schedule from the card: date with its time (or after store hours), the store's hours that day, tentative and why, each trip's date (the time was dropped before). Map: locations are fitted inside the space left by the locations button, the zoom buttons and ALFRED's bubble, measured on screen, plus half a marker icon.
- **6.284**: phones only. Full screen PDF: page 1 is shown from Airtable's own high resolution picture of it instead of being drawn by the PDF reader (which decodes every picture inside the PDF at print size; the report: killed a second after opening a PDF full screen the second time); later pages are drawn only when they are scrolled onto the screen.
- **6.285**: phones only. Full screen files viewer zooms by pinch (it sits inside the Wix page, so the phone's own pinch could not zoom it): pictures zoom around the fingers, move with one finger once zoomed, double tap zooms in or back out; PDFs follow the fingers while pinching and are drawn again sharp at that zoom (1 to 4 times) keeping the pinched spot in place, double tap zooms in or back out, + and - step from wherever a pinch left it.
- **6.286**: phones only. The open map popup scrolls as one piece (with a store picked, its details squeezed the list of the other stores into a 16 px strip and the rest was lost below).
- **6.287**: phones only. ALFRED's suggestion chips no longer run their drift 60 times a second while the chat is closed (it checks every 0.4 s and drifts as before once the chat opens).
- **6.288**: phones only (Chris chose): no falling snow or rain effect over the map or on Weather, and no moving dot along the map's route line (the line itself stays). Desktop keeps both. The map with a location picked went from 600 animation frames every 5 s to none, Weather from 300 to none.
- **6.289**: phones only, nothing on screen changes. The map is resized only when it is on screen and really wider, narrower or taller than before (an iPhone keeps memory for good each time a map's drawing area changes size; it happened on every change of view and every time Chrome's address bar slid). Test: 7 resizes over 6 view changes before, none after.
- **6.290**: phones only. The map's first fit keeps room for the locations button even before the button is drawn (it used the small default, so icons near the top right could sit under it).
- **6.291**: phones only, looks the same. The Files picture: Airtable's large copy (up to 3000 px, about 9 MP) gets the same 1600 px phone copy as any other picture over about 2.6 MP (it was kept as it came, one more for every job opened; the reports showed 10.9 MP held on Files). Full screen keeps the big copy for pinch zoom.
- **6.292**: phones only, nothing on screen changes. Leaving the map no longer animates it back to north and flat while it is being hidden (three resets in a row came the moment Map was left for Shipping, each with the map moving just then); it is stopped where it is and the markers and route are cleared as before.
- **6.293**: phones only. Map: drive time and traffic at the scheduled time. For a job with a start time on the schedule, the map works out when to leave and asks Mapbox for the drive at that time on install day (driving-traffic with depart_at), from the installer's address to the location picked (or the only location): shown in the map popup ("Thursday, 8 AM start: 30 min drive, moderate traffic (+5 min). Leave by 7:25 AM.") and said by ALFRED after the drive time and in his line for a tapped location. No start time on the schedule: says so instead of guessing; a past date: nothing extra.
- **6.294**: phones only, looks the same. The phone map's base comes as finished pictures from Mapbox (the tiles service for the same dark-v11 style, 256 px @2x) instead of street, building and label data the phone built into a picture itself (the resets kept coming once the map zoomed to street level). Markers, route, popup, directions and zoom unchanged; if the pictures do not load (3 errors before the first one), it switches back to the usual map by itself. The reset recorder no longer lists the harmless missing-layer messages.
- **6.295**: phones only. The open map popup never scrolls: three sections that open and close, one at a time (Your address, the Picked location, the Locations list), the picked location opening by itself; the list shows as many one-line rows as fit (Directions as a button at the end of each row) with arrows for the next ones ("1-4 of 19"), measured on screen; the close button sits in the first section's bar.
- **6.296**: phones can open the portal as its own page (GitHub Pages, outside the Wix page, so the Wix site engine is not in the phone's memory with it). Opened that way on a phone, sign-in goes to AGC's backend (/_functions/partnerGate, new in wix/http-functions.js, the same checks as the Vendor Portal page code; map key from Wix Secret MAPBOX_PUBLIC_KEY). Switched on by wix/vendor-portal.page.js sending phones to the page (desk job: add the secret, save and publish both). Inside Wix, desktop and phones, nothing changes.
- **6.297**: the phone portal page is served from AGC's own address, https://www.americangraphiccontractors.com/_functions/partnerPortal?id=rec... (new get_partnerPortal in wix/http-functions.js: the server fetches the newest portal file from GitHub, checking version.json, and sends it; no github.io in the address bar, no download limits or stale copies on the phone). The portal treats that address as running on its own. wix/vendor-portal.page.js sends phones there. Desk job to publish; until then nothing changes.
- **6.321**: phones only. One status bar across the top of the job card (and the Weather layer), drawn once per job instead of in every view. Shipping on a complete job shows Shipped even with no tracking. Weather hourly strip shows 6 hours across, scrolls for the rest, no wind line; the legend fits the screen and ALFRED reads it. Closeout: the Photo requirements button is gone from the top bar, the green play button opens that pop-up, the video is wider and the link under it is removed.
- **6.322**: phones only. A finished job shows Shipped only when its materials were going to the installer or the job site; N/A, not applicable and pickup jobs keep the old Shipping screen.
- **6.323**: phones only. Music a little quieter (.28 to .22); the volume slider follows the finger smoothly (no zoom under the finger). Scope: tapping a section stops ALFRED and reads just that section. Tab icons in Google colours (the open tab stays grey with white words). Weather fits the screen (date row slimmer, hourly graph gives up the rest). Legend is its own pop-up: blacked-out screen, brushed dark grey, text as large as fits. Photo requirements: the video plays full screen with a close X. Files Download always fetches the original Airtable file. Loading: true black, thick green comet with a pointed fading tail, slower, bigger words. My Portal: an iPhone known-issue line under the card (iPhones only) opens a pop-up with the fixes. My Projects cards: 3 or fewer full size, 4 or more compact (by hand still works); the switch icon stays white.
    - A phone turned sideways gets a line saying to turn it upright (Wix keeps the page 320 px wide and magnifies it, so nothing fits). Fixing that for real needs a change on the Wix page, not in this file.
    Which rules a job gets is decided in Airtable by the automation "🧰 SUGGESTED EQUIPMENT ON NEW JOBS", not in the portal.
  - 6.160: trip numbers go by date. The scheduled date and every revisit date are sorted, oldest first, and numbered from
    Trip 1, whichever Airtable field each was typed in. The same day twice counts once.
  - 6.159: Equipment to bring is one block per piece of equipment (title = the place or kind, body = what to bring) under a
    plain heading, not one block for the whole list. When they do not all fit open they all show as titles. The count is
    black on solid amber, and the open/close arrows are 20 px.
  - A layout image that will not load becomes a file tile (its old inline handler had a quoting slip).
- When the website's header or ALFRED changes, the portal's copy is regenerated from the website file
  rather than edited by hand.

## The Wix side

The **Vendor Portal** page holds a full-screen HTML box (`#html3`) that loads the address above on desktop.
On phones that box is hidden and a second box, `#mobileHtml1` (pasted code, live Nov 29 2026), fetches the newest
portal file through GitHub's data service instead, because some phones and networks cannot open github.io
addresses. See [`wix/vendor-portal-mobile-box.md`](wix/vendor-portal-mobile-box.md). Its page code is kept here for reference in
[`wix/vendor-portal.page.js`](wix/vendor-portal.page.js): it signs the installer in (the personal link
`/vendor-portal?id=rec…` names them; without it, email + password) and passes the window's height.

The backend files are in [`wix/`](wix/) too, for reference:
- `partnerPortal.web.js`: sign-in, create password, forgotten password (password checked on the server,
  stored as a salted PBKDF2 hash in PORTAL PASSWORD (ENCRYPTED); clearing that cell resets it).
- `partnerSession.js`: the session token shared by sign-in and the data endpoints (1 day; ends when the
  password is cleared or changed).
- `http-functions.js`: the portal's data endpoints. Every one needs the session, takes the installer
  from it, and checks the project / closeout belongs to them. In Wix the virtual office endpoints
  (LiveKit token, office page) follow at the end of the same file, unchanged.

- `mapKeys.js` + `jobs.config`: the 🔑 MAP KEY on each AGC project. The PROJECT MAP and FIND A PARTNER
  links carry it (`&k=…`), and the map pages (/project-map, /interactive-installer-map) only load or save
  with the right key. The Airtable automation "🔑 MAP KEY · new project → key right away" gives a new
  project its key the moment it is created; the hourly job is a backstop.
- `http-functions.atlas-part.js` + `atlas-bridge.js`: ATLAS AI (/atlas-ai and its copy). The 4 HTML
  embeds hold no Airtable token; the bridge script at the top of each one sends their calls to
  `atlasProject` (read one project, allowed fields only), `atlasCreate` (new project) and `atlasUpload`
  (files onto a project created in the last 3 hours, 8 MB cap). The token lives in Wix Secrets Manager.

Changing these files here does not change Wix; paste them into the Wix editor, Save, then Publish.
