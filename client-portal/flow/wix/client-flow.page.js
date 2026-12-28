// AGC Client Flow · Wix page code for the /client-portal page (Dec 18 2026 desk 4.4; Dec 21 2026 P1: moved onto /client-portal, Chris:
// 'same experience as the vendor portal', personal link americangraphiccontractors.com/client-portal?client=<rec>&code=<PORTAL CODE>).
// The page has one HTML box (#html1) holding client-flow-box.html. This hands the personal link's ?client= / &code= / &lang=
// to the box when it says it is ready. Nothing else: Client Flow talks to the backend (/_functions/clientFlow, clientFlowGate) itself.
import wixLocationFrontend from 'wix-location-frontend';
import { session } from 'wix-storage-frontend';
// Dec 28 2026 (Humphrey, relay recDBOBivDrEF9UsW): a reload kept no sign-in (the box gets a new address every load). Client Flow hands its
// sign-in token up (agc_cf_keep); it is kept for THIS TAB only (session storage, per client) and handed back with the link (tok).
// The server checks it as always (1 day, sign out everywhere, link must match).

$w.onReady(function () {
  let box = null;
  for (const id of ['#clientPortal', '#html1']) { try { const el = $w(id); if (el && typeof el.onMessage === 'function') { box = el; break; } } catch (e) { /* not on this page */ } }
  if (!box || typeof box.onMessage !== 'function') return;
  const q = wixLocationFrontend.query || {};
  const params = {
    type: 'agc_cf_params',
    client: String(q.client || '').match(/rec[A-Za-z0-9]{14}/) ? String(q.client).match(/rec[A-Za-z0-9]{14}/)[0] : '',
    code: String(q.code || '').slice(0, 100),
    lang: String(q.lang || '').slice(0, 5),
    tok: ''
  };
  const KEY = 'agc_cf_tok_' + params.client;
  try { if (params.client) params.tok = String(session.getItem(KEY) || '').slice(0, 2000); } catch (e) { params.tok = ''; }
  box.onMessage((event) => {
    const m = event && event.data;
    if (m && m.type === 'agc_cf_box_ready') box.postMessage(params);
    if (m && m.type === 'agc_cf_keep' && params.client) {
      const t = String(m.token || '');
      try { if (/^[A-Za-z0-9._~+\/=-]{20,2000}$/.test(t)) session.setItem(KEY, t); else session.removeItem(KEY); params.tok = t; } catch (e) { /* storage off: reload asks for the password, as before */ }
    }
  });
  box.postMessage(params);   // in case the box was ready first
});
