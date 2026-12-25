// AGC PORTAL on AGC's own address (Dec 1 2026, portal 6.298)
// Cloudflare Pages project "agc-portal", custom domain portal.americangraphiccontractors.com
// (one CNAME at Wix DNS: portal -> agc-portal.pages.dev).
//
// Why: Wix now puts a strict page policy on every HTML page its backend serves (/_functions/...),
// which blocks the page's own inline code and styles, so the phone portal and the 3D Virtual Office
// load blank. This service fetches the same page from the Wix backend and hands it to the phone
// without that policy. Nothing else changes: sign-in and data still go to the Wix backend.
//
//   /            -> Wix /_functions/partnerPortal   (phone Partner Portal, ?id=rec... as before)
//   /office      -> Wix /_functions/office          (3D Virtual Office)
//   /client      -> Wix /_functions/clientFlowPage  (phone Client Portal, ?client=rec...&code=... ; Dec 25 2026, not deployed yet)
//   /_functions/* and /_functions-dev/* -> passed through to the Wix backend as is
//   ?agcdev=1    -> uses /_functions-dev (saved, unpublished Wix code) for testing
//   anything else -> sent to the main website

const WIX = 'https://www.americangraphiccontractors.com';
const PAGES = { '/': 'partnerPortal', '/portal': 'partnerPortal', '/partnerPortal': 'partnerPortal', '/office': 'office',
  '/client': 'clientFlowPage', '/client-portal': 'clientFlowPage' };   // Dec 25 2026 (P3, relay recDBOBivDrEF9UsW): client portal on phones, NOT deployed until Chris's yes
const PASS_HEADERS = ['content-type', 'authorization', 'accept', 'accept-language'];

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const dev = url.searchParams.get('agcdev') === '1';
    let path = url.pathname.replace(/\/+$/, '') || '/';
    let target;
    if (PAGES[path]) target = WIX + (dev ? '/_functions-dev/' : '/_functions/') + PAGES[path] + url.search;
    else if (/^\/_functions(-dev)?\//.test(path)) target = WIX + path + url.search;
    else return Response.redirect(WIX + '/', 302);

    const headers = new Headers();
    for (const k of PASS_HEADERS) { const v = request.headers.get(k); if (v) headers.set(k, v); }
    const ip = request.headers.get('cf-connecting-ip');
    if (ip) headers.set('x-forwarded-for', ip);
    const hasBody = !['GET', 'HEAD'].includes(request.method);

    let res;
    try {
      res = await fetch(target, { method: request.method, headers, body: hasBody ? request.body : undefined, redirect: 'manual' });
    } catch (e) {
      return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#000;color:#ddd;font:16px Arial;padding:32px;text-align:center">The portal could not be reached just now. Please try again in a moment.</body>',
        { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }

    const out = new Headers(res.headers);
    out.delete('content-security-policy');
    out.delete('content-security-policy-report-only');
    out.delete('set-cookie');
    out.delete('content-encoding');
    out.delete('content-length');
    out.set('X-Content-Type-Options', 'nosniff');
    out.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    return new Response(res.body, { status: res.status, headers: out });
  }
};
