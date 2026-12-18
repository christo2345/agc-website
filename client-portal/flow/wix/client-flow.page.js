// AGC Client Flow · Wix page code for the /client-flow page (Dec 18 2026, desk 4.4). Not on Wix yet: needs Chris's go.
// The page has one HTML box (#html1) holding client-flow-box.html. This hands the personal link's ?client= / &code= / &lang=
// to the box when it says it is ready. Nothing else: Client Flow talks to the backend (/_functions/clientFlow, clientFlowGate) itself.
import wixLocationFrontend from 'wix-location-frontend';

$w.onReady(function () {
  let box = null;
  try { box = $w('#html1'); } catch (e) { box = null; }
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
