# Client Flow (client portal, vendor portal twin)

Build started Dec 18 2026 by desk 4.4 (Archibald), per the approved plan and Chris's answers.
Test client only (Test Testerson); nothing is used by real clients until Chris approves the preview. Target live: Jan 4 2027.

- wix/clientFlowSession.js: backend session file (Wix backend/clientFlowSession.js), made from partner-portal/wix/partnerSession.js, pointed at AGC CLIENTS.
- wix/clientFlow.web.js: backend sign-in (Wix backend/clientFlow.web.js), made from partner-portal/wix/partnerPortal.web.js.

Who sees what (Chris, Dec 18): projects where the contact is the CLIENT + the ones they are copied on (RELATED CLIENT CONTACT(s), from the Missive To / CC). Pay button: homepage payment pop-up (?pay). Agreement step parked.
