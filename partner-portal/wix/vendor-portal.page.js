// ─────────────────────────────────────────────────────────────────────────
//  Page code for the Vendor Portal page (Wix Velo) — Partner Portal sign-in.
//
//  The whole Partner Portal (Home, My Projects, My Profile) is one HTML box
//  (#html3) that loads  https://christo2345.github.io/agc-website/partner-portal/
//  Installers open their personal link (AGC INSTALLERS → VENDOR PORTAL URL):
//      /vendor-portal?id=recXXXXXXXXXXXXXX
//  The portal shows its sign-in screen; the password is checked by
//  backend/partnerPortal.web.js on the server. After sign-in the portal gets
//  the installer's id and a session token, and sends the token with every
//  data call (backend/http-functions.js checks it). The session lives in this
//  page's memory only: a refresh or a new visit asks for the password again.
//  (Nov 13 2026, security rebuild.)
// ─────────────────────────────────────────────────────────────────────────
import { partnerLookup, partnerLogin, partnerCheckTemp, partnerSendTemp, partnerCreatePassword, partnerForgotPassword, partnerInit, partnerOpen, partnerLogout } from 'backend/partnerPortal.web';
import wixLocation from 'wix-location-frontend';
import wixWindowFrontend from 'wix-window-frontend';

const HTML_ID = '#html3';
// The public Mapbox browser key (starts with pk.) for the project maps. Public by design, but it is set
// here in Wix only: GitHub's secret scanner blocks it in the repository copy of this file.
const MAPBOX_PUBLIC_KEY = '';

const linkId = () => {
  try {
    const q = wixLocation.query || {};
    return (String(q.id || q.recordId || q.rec || '').match(/rec[A-Za-z0-9]{14}/) || [''])[0];
  } catch (e) { return ''; }
};
let LINK = linkId();
// Dec 3 2026: the personal link's code (&code=), checked on the server against AGC INSTALLERS; passed on to the phone portal too.
const linkCode = () => { try { const q = wixLocation.query || {}; return String(q.code || '').slice(0, 100); } catch (e) { return ''; } };
let CODE = linkCode();
let sessionToken = '';

function friendly(e) {
  const msg = String((e && e.message) || e || '');
  if (/unable to handle the request/i.test(msg)) return 'The portal backend failed to start. Please try again in a minute.';
  return msg || 'Something went wrong. Please try again.';
}
function findPortal() {
  let onPhone = false; try { onPhone = wixWindowFrontend.formFactor === 'Mobile'; } catch (e) { /* desktop box */ }
  const ids = (onPhone ? ['#mobileHtml1'] : []).concat([HTML_ID, '#partnerPortal', '#mobileHtml1', '#html1', '#html2', '#html4', '#html5', '#htmlComponent1']);
  for (const id of ids) {
    try { const el = $w(id); if (el && typeof el.onMessage === 'function') return el; } catch (e) { /* not on this page */ }
  }
  return null;
}

// Dec 1 2026 (portal 6.296, phones only; desktop unchanged): a phone opens the Partner Portal as its own page, so the Wix site engine is
// not in the phone's memory with it (the phone kept shutting the page down). The personal link's id goes along; signing in then goes to
// backend/http-functions.js post_partnerGate, which makes the same checks as the code below.
const PHONE_PORTAL = 'https://portal.americangraphiccontractors.com/';   // 6.298: Cloudflare Pages agc-portal (Wix blocks inline code on /_functions pages); it serves get_partnerPortal without that block
$w.onReady(() => {
  let phone = false; try { phone = wixWindowFrontend.formFactor === 'Mobile'; } catch (e) { /* desktop */ }
  if (phone) { try { wixLocation.to(PHONE_PORTAL + (LINK ? '?id=' + LINK + (CODE ? '&code=' + encodeURIComponent(CODE) : '') : '')); return; } catch (e) { /* stays on the Wix page, as before */ } }
  const html = findPortal();
  if (!html) { console.error('AGC Partner Portal: no HTML embed found (set the HTML box ID to "html3").'); return; }
  const send = (msg) => html.postMessage(msg);
  let starting = false, keysSent = false, goneSolo = false;

  async function askToSignIn(message) {
    let who = {};
    // Dec 3 2026 (Chris): a link with no code or a wrong code gets 'this link is no longer working' (no sign-in, no name).
    if (LINK) { let o = {}; try { o = (await partnerOpen({ partner: LINK, code: CODE })) || {}; } catch (e) { o = {}; }
      if (o.token) { signedIn(o); return; } if (o.badLink) { send({ type: 'agc_partner_bad_link' }); return; } }
    if (LINK) { try { who = await partnerLookup({ partner: LINK, code: CODE }); } catch (e) { who = {}; } if (who && who.badLink) { send({ type: 'agc_partner_bad_link' }); return; } }
    const found = !!(LINK && who.firstName !== undefined);
    send({ type: 'agc_partner_login_required', linked: found, firstName: who.firstName || '', emailHint: who.emailHint || '',
           needsSetup: found && who.hasPassword === false, needsTemp: found && who.needsTemp === true,
           message: (LINK && !found) ? (who.error || "We couldn't find your portal link. Use the latest link from AGC, or sign in with your email.") : (message || who.error || '') });
  }
  function signedIn(r) {
    if (r.token) sessionToken = r.token;
    send({ type: 'agc_partner_init', recordId: r.recordId, firstName: r.firstName || '', notice: r.notice || '', token: sessionToken });
  }

  html.onMessage(async (event) => {
    const m = event.data || {};
    switch (m.type) {
      // Dec 7 2026 (portal 6.383): an iPad asks to open the portal as its own page, like phones (the Wix page stays out of its memory)
      case 'agc_partner_go_solo': {
        if (goneSolo) return; goneSolo = true;
        try { wixLocation.to(PHONE_PORTAL + (LINK ? '?id=' + LINK + (CODE ? '&code=' + encodeURIComponent(CODE) : '') : '')); } catch (e) { goneSolo = false; }
        break;
      }
      case 'agc_partner_ready': {
        if (MAPBOX_PUBLIC_KEY && !keysSent) { keysSent = true; send({ type: 'agc_keys', keys: { mapbox: MAPBOX_PUBLIC_KEY } }); }
        if (starting) return;
        starting = true;
        try {
          if (!sessionToken) { await askToSignIn(); return; }
          const me = await partnerInit({ token: sessionToken });
          if (me.error || (LINK && me.recordId && me.recordId !== LINK)) {
            if (me.auth || !me.error) { sessionToken = ''; await askToSignIn(me.auth ? me.error : ''); }
            else send({ type: 'agc_partner_error', error: me.error });
            return;
          }
          signedIn(me);
        } catch (e) {
          send({ type: 'agc_partner_error', error: friendly(e) });
        } finally {
          setTimeout(() => { starting = false; }, 1500);
        }
        break;
      }
      case 'agc_partner_login': {
        try {
          const r = await partnerLogin({ partner: LINK, code: CODE, email: m.email || '', password: m.password || '' });   // Dec 6 2026: + code
          if (r.token) signedIn(r);
          else if (r.badLink) send({ type: 'agc_partner_bad_link' });
          else if (r.needsSetup && LINK) await askToSignIn();
          else send({ type: 'agc_partner_login_failed', error: r.error || 'Sign-in failed. Please try again.' });
        } catch (e) { send({ type: 'agc_partner_login_failed', error: friendly(e) }); }
        break;
      }
      // First visit: the temporary password from AGC, before they create their own (Nov 20 2026).
      case 'agc_partner_check_temp': {
        try {
          const r = await partnerCheckTemp({ partner: LINK, code: CODE, temp: m.temp || '' });   // Dec 6 2026: + code
          if (r.ok) send({ type: 'agc_partner_temp_ok' });
          else if (r.badLink) send({ type: 'agc_partner_bad_link' });
          else send({ type: 'agc_partner_login_failed', error: r.error || "That temporary password isn't right." });
        } catch (e) { send({ type: 'agc_partner_login_failed', error: friendly(e) }); }
        break;
      }
      // First visit: "Email me my temporary password" (Nov 21 2026). Only for this link's own record; the address is masked.
      case 'agc_partner_send_temp': {
        try {
          const r = LINK ? await partnerSendTemp({ partner: LINK, code: CODE }) : { error: 'Open the personal portal link AGC sent you.' };   // Dec 6 2026: + code
          if (r.badLink) { send({ type: 'agc_partner_bad_link' }); break; }
          send({ type: 'agc_partner_temp_sent', message: r.message || '', error: r.error || '' });
        } catch (e) { send({ type: 'agc_partner_temp_sent', error: friendly(e) }); }
        break;
      }
      case 'agc_partner_create_password': {
        try {
          const r = await partnerCreatePassword({ partner: LINK, code: CODE, password: m.password || '', temp: m.temp || '' });   // Dec 6 2026: + code
          if (r.token) signedIn(r);
          else if (r.badLink) send({ type: 'agc_partner_bad_link' });
          else send({ type: 'agc_partner_login_failed', error: r.error || 'Could not save your password. Please try again.' });
        } catch (e) { send({ type: 'agc_partner_login_failed', error: friendly(e) }); }
        break;
      }
      case 'agc_partner_forgot_password': {
        try {
          const r = await partnerForgotPassword({ partner: LINK, code: CODE, email: m.email || '' });   // Dec 6 2026: + code
          send({ type: 'agc_partner_forgot_sent', error: r.error || '' });
        } catch (e) { send({ type: 'agc_partner_forgot_sent', error: friendly(e) }); }
        break;
      }
      case 'agc_partner_logout': {
        // Dec 6 2026: signing out ends the session on every device (backend stamps 🔒 PORTAL SIGNED OUT AT).
        const t = sessionToken; sessionToken = '';
        if (t) { try { await partnerLogout({ token: t }); } catch (e) { /* this page has forgotten the session anyway */ } }
        break;
      }
      // Dec 6 2026 (Chris: public sign-up closed): a new record id from the portal no longer starts a profile here.
      case 'agc_recordId':
        break;
      case 'agc_partner_viewport_request':
        try {
          const r = await wixWindowFrontend.getBoundingRect();
          send({ type: 'agc_partner_viewport', height: r && r.window ? r.window.height : 0 });
        } catch (e) { /* the portal keeps its current height */ }
        break;
    }
  });
});
