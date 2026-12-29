// AGC Credit Application: the form fills the screen, computer and phone (Dec 29 2026, Archibald).
// Wix: public/custom-elements/agc-credit-full.js, a custom element with Wix's default tag (the editor does not keep another one), only on the page CREDIT APPLICATION NEW.
// It adds one style to this page and takes it away again when the page closes. The robot check sits in the exact middle of the screen, inside the panel the form opens for it.
class AgcCreditFull extends HTMLElement {
  connectedCallback() {
    this.style.display = 'none';
    if (document.getElementById('agc-credit-full-style')) return;
    const s = document.createElement('style');
    s.id = 'agc-credit-full-style';
    s.textContent = '#comp-my6gm8vf{position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;min-width:0!important;margin:0!important;z-index:1!important}' +
      '#comp-my6gm8vf>*{height:100%!important;width:100%!important}' +
      '#comp-my6gqt41-pinned-layer{z-index:60!important}' +
      '#comp-my6gqt41{position:fixed!important;z-index:60!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;margin:0!important;transform:translate(-50%,-50%)!important}' +
      'html:has(#comp-my6gm8vf),html:has(#comp-my6gm8vf) body{overflow:hidden!important;background:#000!important}';
    document.head.appendChild(s);
  }
  disconnectedCallback() {
    const s = document.getElementById('agc-credit-full-style');
    if (s) s.remove();
  }
}
if (!customElements.get('wix-default-custom-element')) customElements.define('wix-default-custom-element', AgcCreditFull);
