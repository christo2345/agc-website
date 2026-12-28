// AGC look for the one-form tax page (Alfred, Dec 28 2026). Adds the logo, the card titles and the icon holders. No form logic, no values read.
(() => {
  const H = { en: ['Your form', 'Your details', 'Your signature'], fr: ['Votre formulaire', 'Vos informations', 'Votre signature'], es: ['Su formulario', 'Sus datos', 'Su firma'] };
  const top = document.createElement('div'); top.className = 'agc-top';
  const img = new Image(); img.src = 'agc-mark.webp'; img.alt = 'AGC'; const tx = document.createElement('div'); tx.className = 'tx';
  const h1 = document.querySelector('h1'), lang = document.querySelector('.lang'), wrap = document.querySelector('.wrap');
  tx.append(h1); top.append(img, tx, lang); wrap.prepend(top);
  const heads = ['c1', 'c2', 'c3'].map((id) => { const h = document.createElement('div'); h.className = 'agc-h'; h.append(document.createElement('i'), document.createElement('span')); document.getElementById(id).prepend(h); return h; });
  const say = () => { const l = (document.querySelector('.lang .on') || {}).dataset; const w = H[(l && l.l) || 'en'] || H.en; heads.forEach((h, i) => { h.lastChild.textContent = w[i]; }); };
  say(); new MutationObserver(say).observe(lang, { subtree: true, attributes: true, attributeFilter: ['class'] });
  const IC = { name: 'id', business: 'tag', cls: 'list', signer: 'person', address: 'pin', city: 'city', dob: 'cal', tin: 'lock' };
  for (const [id, ic] of Object.entries(IC)) { const e = document.getElementById(id); if (!e) continue; const b = document.createElement('div'); b.className = 'fi'; b.style.setProperty('--ic', 'var(--i-' + ic + ')'); e.replaceWith(b); b.append(e); }
})();
