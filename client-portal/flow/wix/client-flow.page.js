// AGC Client Flow · Wix page code for the /client-portal page (Dec 18 2026 desk 4.4; Dec 21 2026 P1: moved onto /client-portal, Chris:
// 'same experience as the vendor portal', personal link americangraphiccontractors.com/client-portal?client=<rec>&code=<PORTAL CODE>).
// The page has one HTML box (#html1) holding client-flow-box.html. This hands the personal link's ?client= / &code= / &lang=
// to the box when it says it is ready. Nothing else: Client Flow talks to the backend (/_functions/clientFlow, clientFlowGate) itself.
import wixLocationFrontend from 'wix-location-frontend';

$w.onReady(function () {
  let box = null;
  for (const id of ['#clientPortal', '#html1']) { try { const el = $w(id); if (el && typeof el.onMessage === 'function') { box = el; break; } } catch (e) { /* not on this page */ } }
  if (!box || typeof box.onMessage !== 'function') return;
  const q = wixLocationFrontend.query || {};
  const params = {
    type: 'agc_cf_params',
    client: String(q.client || '').match(/rec[A-Za-z0-9]{14}/) ? String(q.client).match(/rec[A-Za-z0-9]{14}/)[0] : '',
    code: String(q.code || '').slice(0, 100),
    lang: String(q.lang || '').slice(0, 5)
  };
  box.onMessage((event) => {
    const m = event && event.data;
    if (m && m.type === 'agc_cf_box_ready') box.postMessage(params);
  });
  box.postMessage(params);   // in case the box was ready first
});
