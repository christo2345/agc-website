// ─────────────────────────────────────────────────────────────────────────
//  Page code for the Wix page /credit-application (AGC CREDIT APPLICATION v1.0.0, Dec 9 2026, desk Alfred 4.3)
//  One full screen HTML box (#html1, website address mode):
//      https://christo2345.github.io/agc-website/credit-application/
//  The box fills the screen like the portals; the form scrolls inside it, so it fits every screen size.
//  Personal link: /credit-application?c=<AGC CLIENTS record id> pre-fills the form; without it the form starts empty.
//  The old /creditapplication is redirected here (301 in Wix SEO redirects).
// ─────────────────────────────────────────────────────────────────────────
import { creditInit, creditSubmit } from 'backend/creditApp.web';
import wixLocation from 'wix-location-frontend';

const linkId = () => { try { const q = wixLocation.query || {}; return (String(q.c || q.client || q.id || '').match(/rec[A-Za-z0-9]{14}/) || [''])[0]; } catch (e) { return ''; } };
function findBox() {
  for (const id of ['#html1', '#creditApp', '#html2', '#htmlComponent1']) { try { const el = $w(id); if (el && typeof el.onMessage === 'function') return el; } catch (e) { /* not on this page */ } }
  return null;
}
$w.onReady(() => {
  const box = findBox();
  if (!box) { console.error('AGC credit application: no HTML box found (set its ID to "html1").'); return; }
  const id = linkId();
  let initData = null, starting = false;
  box.onMessage(async (event) => {
    const m = (event && event.data) || {};
    if (m.type === 'agc_credit_ready') {
      if (initData) { box.postMessage(initData); return; }
      if (starting) return; starting = true;
      try { initData = Object.assign({ type: 'agc_credit_init' }, await creditInit(id)); }
      catch (e) { initData = { type: 'agc_credit_init', error: 'This page could not load. Please try again in a minute.' }; }
      box.postMessage(initData);
      return;
    }
    if (m.type === 'agc_credit_submit') {
      let r;
      try { r = await creditSubmit(id, { answers: m.answers, hp: m.hp, openedMs: m.openedMs }); }
      catch (e) { r = { ok: false, error: 'Could not send. Please try again in a minute.' }; }
      box.postMessage(Object.assign({ type: 'agc_credit_result', requestId: m.requestId }, r));
    }
  });
});
