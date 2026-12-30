/* AGC SELECT v1.0 (Dec 30 2026, Archibald, Chris: no Windows style lists, every dropdown in AGC style).
   Drop-in: the page keeps its normal <select>. This script only replaces the LIST the browser opens (blue bar) with our own: dark panel, AGC green, slow and smooth.
   Works for selects added later, inside dialogs, with mouse, touch, keyboard and screen readers. Opt out: data-native on the select. Source: tools/agc-select/agc-select.js */
(function () {
  if (window.AGC_SELECT) return; window.AGC_SELECT = '1.0';
  var css = '.agcs{position:fixed;z-index:2147483000;margin:0;padding:6px;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;border:1px solid rgba(255,255,255,.2);border-radius:16px;color:#fff;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.012) 45%),#0e0f11;box-shadow:0 26px 48px -18px #000,0 0 0 1px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.1);opacity:0;transform:translateY(-8px);transition:opacity .4s ease,transform .55s cubic-bezier(.16,1,.3,1);text-align:left;font-weight:700;line-height:1.3;-webkit-user-select:none;user-select:none}' +
    '.agcs.up{transform:translateY(8px)}.agcs.on{opacity:1;transform:none}' +
    '.agcs-l{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#92C64B transparent;outline:none}.agcs-l::-webkit-scrollbar{width:8px}.agcs-l::-webkit-scrollbar-thumb{background:#92C64B;border-radius:9px;border:2px solid #0e0f11}' +
    '.agcs-g{padding:10px 12px 5px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#a9abb1}' +
    '.agcs-o{position:relative;display:flex;align-items:center;min-height:42px;padding:8px 38px 8px 14px;box-sizing:border-box;border-radius:11px;cursor:pointer;overflow-wrap:anywhere;color:#f1f1f3;transition:background-color .45s ease,color .45s ease}' +
    '.agcs-o.at{background:rgba(146,198,75,.2);color:#fff}.agcs-o.off{opacity:.42;cursor:default}.agcs-o.nil{color:#a9abb1}' +
    '.agcs-o.sel::after{content:"";position:absolute;right:14px;top:50%;width:9px;height:9px;margin-top:-5px;background:#92C64B}' +
    '@media (pointer:coarse){.agcs-o{min-height:48px}}@media (prefers-reduced-motion:reduce){.agcs,.agcs-o{transition-duration:.01s}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var cur = null, n = 0, typed = '', tt = 0;
  var ours = function (e) { return e && e.nodeName === 'SELECT' && !e.multiple && e.size < 2 && !e.disabled && !e.hasAttribute('data-native') ? e : null; };
  var from = function (t) { return ours(t && t.closest ? t.closest('select') : null); };
  function open(sel) {
    close(); if (!sel.options.length) return;
    var box = document.createElement('div'), list = document.createElement('div'), rows = [], id = 'agcs' + (++n); box.className = 'agcs'; list.className = 'agcs-l'; list.id = id; list.setAttribute('role', 'listbox');
    var lab = sel.getAttribute('aria-label') || (sel.labels && sel.labels[0] && sel.labels[0].textContent) || ''; if (lab) list.setAttribute('aria-label', lab.trim());
    var grp = null; Array.prototype.forEach.call(sel.options, function (o, i) { if (o.hidden || o.style.display === 'none') return;
      var g = o.parentNode.nodeName === 'OPTGROUP' ? o.parentNode : null; if (g !== grp) { grp = g; if (g) { var t = document.createElement('div'); t.className = 'agcs-g'; t.textContent = g.label; list.appendChild(t); } }
      var r = document.createElement('div'); r.className = 'agcs-o' + (i === sel.selectedIndex ? ' sel' : '') + (o.disabled || (g && g.disabled) ? ' off' : '') + (o.value === '' ? ' nil' : ''); r.id = id + '_' + i; r.setAttribute('role', 'option'); r.setAttribute('aria-selected', String(i === sel.selectedIndex)); r.textContent = o.label || o.text || '\u00a0'; r._i = i; list.appendChild(r); rows.push(r); });
    box.appendChild(list); var cs = getComputedStyle(sel); box.style.fontFamily = cs.fontFamily; box.style.fontSize = Math.max(14, Math.min(17, parseFloat(cs.fontSize) || 16)) + 'px';
    (sel.closest('dialog[open]') || document.body).appendChild(box);
    cur = { sel: sel, box: box, list: list, rows: rows, at: -1, up: false }; place();
    box.addEventListener('mousedown', function (e) { e.preventDefault(); e.stopPropagation(); });
    ['pointerdown', 'touchstart', 'click', 'touchend'].forEach(function (k) { box.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); });
    list.addEventListener('mousemove', function (e) { var r = e.target.closest('.agcs-o'); if (r && !r.classList.contains('off')) mark(rows.indexOf(r)); });
    list.addEventListener('click', function (e) { var r = e.target.closest('.agcs-o'); if (r && !r.classList.contains('off')) pick(r._i); });
    sel.setAttribute('aria-expanded', 'true'); sel.setAttribute('aria-controls', id);
    var s = rows.findIndex(function (r) { return r._i === sel.selectedIndex; }); mark(s < 0 ? 0 : s, true); void box.offsetWidth; box.classList.add('on');
  }
  function place() { var c = cur, r = c.sel.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight, b = c.box, gap = 8;
    b.style.left = '0px'; b.style.top = '0px'; b.style.maxHeight = 'none'; b.style.width = ''; b.style.transition = 'none'; var tr = b.style.transform; b.style.transform = 'none'; var z = b.getBoundingClientRect(), ox = z.left, oy = z.top;
    var w = Math.min(vw - 16, Math.max(r.width, Math.min(b.scrollWidth + 4, 420), 150)); b.style.width = w + 'px'; var need = c.list.scrollHeight + 14, below = vh - r.bottom - gap - 10, above = r.top - gap - 10;
    c.up = need > below && above > below; var h = Math.min(need, Math.max(110, c.up ? above : below), 420); b.style.maxHeight = h + 'px'; b.classList.toggle('up', c.up);
    b.style.left = (Math.max(8, Math.min(r.left, vw - w - 8)) - ox) + 'px'; b.style.top = ((c.up ? r.top - gap - h : r.bottom + gap) - oy) + 'px'; b.style.transform = tr; void b.offsetWidth; b.style.transition = ''; c.y = r.top; c.x = r.left; }
  function mark(i, jump) { var c = cur; if (!c || !c.rows[i]) return; if (c.rows[c.at]) c.rows[c.at].classList.remove('at'); c.at = i; var r = c.rows[i]; r.classList.add('at'); c.sel.setAttribute('aria-activedescendant', r.id); if (jump) { var L = c.list, t = r.offsetTop - L.offsetTop; if (t < L.scrollTop) L.scrollTop = t; else if (t + r.offsetHeight > L.scrollTop + L.clientHeight) L.scrollTop = t + r.offsetHeight - L.clientHeight; } }
  function step(d) { var c = cur, i = c.at; do { i += d; } while (c.rows[i] && c.rows[i].classList.contains('off')); if (c.rows[i]) mark(i, true); }
  function pick(i) { var s = cur.sel; close(); if (s.selectedIndex === i) return; s.selectedIndex = i; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }
  function close() { if (!cur) return; var c = cur; cur = null; c.sel.removeAttribute('aria-expanded'); c.sel.removeAttribute('aria-controls'); c.sel.removeAttribute('aria-activedescendant'); c.box.style.pointerEvents = 'none'; c.box.classList.remove('on'); setTimeout(function () { c.box.remove(); }, 520); }
  var toggle = function (s) { if (cur && cur.sel === s) close(); else open(s); };
  document.addEventListener('mousedown', function (e) { var s = from(e.target); if (s) { if (e.button) return; e.preventDefault(); if (Date.now() - tap < 700) return; s.focus({ preventScroll: true }); toggle(s); return; } if (cur && !cur.box.contains(e.target)) close(); }, true);
  var tap = 0, sx = 0, sy = 0;
  document.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; if (cur && !cur.box.contains(e.target) && !from(e.target)) close(); }, { capture: true, passive: true });
  document.addEventListener('touchend', function (e) { var s = from(e.target), t = e.changedTouches[0]; if (!s || Math.hypot(t.clientX - sx, t.clientY - sy) > 10) return; if (e.cancelable) e.preventDefault(); tap = Date.now(); var a = document.activeElement; if (a && a !== s && a.blur) a.blur(); toggle(s); }, { capture: true, passive: false });
  document.addEventListener('keydown', function (e) { var k = e.key, s = from(e.target);
    if (!cur) { if (s && !e.ctrlKey && !e.metaKey && (k === ' ' || k === 'ArrowDown' || k === 'ArrowUp' || k === 'F4')) { e.preventDefault(); e.stopPropagation(); open(s); } return; }
    if (k === 'Tab') { close(); return; }
    if (k === 'Escape') close(); else if (k === 'Enter' || k === ' ' && !typed) { var r = cur.rows[cur.at]; if (r) pick(r._i); } else if (k === 'ArrowDown') step(1); else if (k === 'ArrowUp') step(-1); else if (k === 'Home') { cur.at = -1; step(1); } else if (k === 'End') { cur.at = cur.rows.length; step(-1); }
    else if (k.length === 1) { clearTimeout(tt); typed += k.toLowerCase(); tt = setTimeout(function () { typed = ''; }, 700); var c = cur, i = c.rows.findIndex(function (x) { return !x.classList.contains('off') && x.textContent.trim().toLowerCase().indexOf(typed) === 0; }); if (i >= 0) mark(i, true); } else return;
    e.preventDefault(); e.stopPropagation(); }, true);
  window.addEventListener('blur', close); window.addEventListener('resize', close);
  document.addEventListener('scroll', function (e) { if (!cur || cur.box.contains(e.target)) return; var r = cur.sel.getBoundingClientRect(); if (Math.abs(r.top - cur.y) > 2 || Math.abs(r.left - cur.x) > 2) close(); }, true);
  setInterval(function () { if (cur && !cur.sel.isConnected) close(); }, 400);
})();
