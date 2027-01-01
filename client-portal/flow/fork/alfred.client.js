/* ALFRED FOR CLIENTS (Humphrey 4.3, Dec 28 2026, relay recrt7TVy9YDrRI0y).
   Root cause of "the client Alfred shows the same things as Field Ops ALFRED": Client Flow 0.2.x is built from the vendor portal, and
   the build only swapped ALFRED's data source. His quick buttons (next job, weather, budget, insurance, banking, rates, tax forms…),
   his welcome, his jokes and his answer engine were still the installer ones, fed with client data.
   This file replaces all of it for clients: client quick buttons, client answers from the signed-in client's own data only
   (AGC_ALFRED_DATA: /_functions/clientFlow me + projects + statement, already allow-listed by the backend), EN / FR / ES,
   and every question logged in ALFRED Q&A as ALFRED for Clients (/_functions/alfredAsk, which: 'client'; nothing about the person stored).
   Never: installers, uploads, payouts, certificates, job packets, budgets, internal notes. Nothing is guessed: an empty field is said so. */
(function(){
  var S = function(v){ return v == null ? '' : Array.isArray(v) ? v.map(function(x){ return x && typeof x === 'object' ? (x.name || x.filename || '') : x; }).filter(Boolean).join(', ').trim() : (typeof v === 'object' ? String(v.name || '') : String(v)).trim(); };
  function L(){ try { if (window.AGC_CF_LANG) return window.AGC_CF_LANG(); } catch (e) {} var n = String((navigator.languages && navigator.languages[0]) || navigator.language || 'en').slice(0, 2).toLowerCase(); return n === 'fr' || n === 'es' ? n : 'en'; }
  function W(en, fr, es){ var l = L(); return l === 'fr' ? fr : l === 'es' ? es : en; }
  var CSM = function(){ return W('Client Success Manager', 'gestionnaire de la réussite client', 'gerente de éxito del cliente'); };
  var MAIL = 'mailto:projects@americangraphiccontractors.com';
  function norm(t){ return ' ' + String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9#]+/g, ' ').trim() + ' '; }
  function day(d){ if (!d) return ''; var t = new Date(String(d).slice(0, 10) + 'T12:00:00'); if (isNaN(t)) return S(d);
    return t.toLocaleDateString(({ fr: 'fr-CA', es: 'es-MX' })[L()] || 'en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
  function money(n, c){ var v = Number(n) || 0; try { return new Intl.NumberFormat(({ fr: 'fr-CA', es: 'es-MX' })[L()] || 'en-US', { style: 'currency', currency: c || 'USD', currencyDisplay: 'narrowSymbol' }).format(v) + (c ? ' ' + c : ''); } catch (e) { return '$' + v.toFixed(2) + (c ? ' ' + c : ''); } }
  function num(p){ return S(p.fields['AGC #']).replace(/\D/g, '') || ((S(p.fields['PROJECT NAME:']).match(/\b(\d{5})\b/) || [])[1] || ''); }
  function title(p){ var n = num(p), nm = S(p.fields['PROJECT NAME:']).replace(/^\s*\d{5}\s*[-–:·|/]?\s*/, ''); return (n ? 'AGC ' + n : '') + (nm ? (n ? ', ' : '') + nm : ''); }
  function active(p){ return !/^(Complete|Cancelled)$/.test(S(p.fields['PROJECT STATUS'])); }
  var ST = { Pending: ['Pending', 'En attente', 'Pendiente'], Scheduled: ['Scheduled', 'Planifié', 'Programado'], 'In Progress': ['In progress', 'En cours', 'En curso'],
    Complete: ['Complete', 'Terminé', 'Terminado'], Cancelled: ['Cancelled', 'Annulé', 'Cancelado'], Delayed: ['Delayed', 'Retardé', 'Retrasado'] };
  var PR = { 'Being planned': ['being planned', 'en préparation', 'en planificación'], 'Crew assigned': ['crew assigned', 'équipe assignée', 'equipo asignado'],
    Scheduled: ['scheduled', 'planifié', 'programado'], 'In progress': ['in progress', 'en cours', 'en curso'], 'Wrapping up': ['wrapping up', 'en finition', 'por terminar'], Complete: ['complete', 'terminé', 'terminado'] };
  var AC = { 'Deposit required': ['a deposit is needed', 'un dépôt est requis', 'se necesita un depósito'], 'Approval needed': ['your approval is needed', 'votre approbation est requise', 'se necesita su aprobación'],
    'Purchase order needed': ['a purchase order is needed', 'un bon de commande est requis', 'se necesita una orden de compra'] };
  function tw(map, v){ var x = map[S(v)]; return x ? W(x[0], x[1], x[2]) : S(v); }
  function dateOf(p){ return S(p.fields['DATE SCHEDULED:']) || S(p.fields['DATE & TIME SCHEDULED']); }

  /* ── the answers ── */
  var LABEL = {}, A = {};
  function kinds(){ return {
    status: W('My projects', 'Mes projets', 'Mis proyectos'), dates: W('Install dates', 'Dates d’installation', 'Fechas de instalación'),
    owe: W('What do I owe?', 'Mon solde?', '¿Cuánto debo?'), pay: W('How do I pay?', 'Comment payer?', '¿Cómo pago?'), csm: W('My Client Success Manager', 'Mon gestionnaire', 'Mi gerente'),
    po: W('Purchase orders', 'Bons de commande', 'Órdenes de compra'), files: W('Files & photos', 'Fichiers et photos', 'Archivos y fotos'), ship: W('Shipping', 'Expédition', 'Envío'),
    joke: W('Tell me a joke', 'Une blague', 'Un chiste'),
    this: W('This project', 'Ce projet', 'Este proyecto'), when: W('Install date', 'Date d’installation', 'Fecha de instalación'), where: W('Store address', 'Adresse du magasin', 'Dirección de la tienda'),
    scope: W('Scope', 'Portée', 'Alcance'), price: W('Price', 'Prix', 'Precio'), invoice: W('Invoice', 'Facture', 'Factura'),
    details: W('My details', 'Mes coordonnées', 'Mis datos'), terms: W('Payment terms', 'Modalités de paiement', 'Condiciones de pago') }; }
  function head(p){ return '🗂️ ' + title(p); }
  A.status = function(c){ var ps = c.focus.length ? c.focus : c.ps.filter(active);
    if (!ps.length) return { paras: [W('You have no active projects right now.', 'Vous n’avez aucun projet actif pour le moment.', 'No tiene proyectos activos por ahora.')], acts: [open()] };
    var out = ps.slice(0, 6).map(function(p){ var f = p.fields, a = f['ACTION REQUIRED'];
      return head(p) + ': ' + tw(ST, f['PROJECT STATUS']) + (S(f.PROGRESS) && S(f.PROGRESS) !== S(f['PROJECT STATUS']) ? ', ' + tw(PR, f.PROGRESS) : '') + '.' + (a && a.label ? ' ' + W('Heads up: ', 'À noter : ', 'Atención: ') + tw(AC, a.label) + '.' : ''); });
    if (ps.length > 6) out.push(W('And ' + (ps.length - 6) + ' more in My Projects.', 'Et ' + (ps.length - 6) + ' autres dans Mes projets.', 'Y ' + (ps.length - 6) + ' más en Mis proyectos.'));
    return { paras: out, acts: [open()] }; };
  A.dates = A.when = function(c){ var ps = c.focus.length ? c.focus : c.ps.filter(active);
    if (!ps.length) return { paras: [W('You have no active projects right now.', 'Vous n’avez aucun projet actif pour le moment.', 'No tiene proyectos activos por ahora.')], acts: [] };
    return { paras: ps.slice(0, 6).map(function(p){ var d = dateOf(p), dl = S(p.fields['PROJECT STATUS']) === 'Delayed';
      return '📅 ' + title(p) + ': ' + (d ? (dl ? W('delayed, new date ', 'retardé, nouvelle date le ', 'retrasado, nueva fecha el ') : W('installing ', 'installation le ', 'instalación el ')) + day(d) + (/tentative/i.test(S(p.fields['📅 DATE STATUS'])) ? W(' (tentative)', ' (date provisoire)', ' (fecha tentativa)') : '') + '.'
        : W('not scheduled yet. Your ' + CSM() + ' will confirm the date.', 'pas encore planifié. Votre ' + CSM() + ' confirmera la date.', 'aún sin programar. Su ' + CSM() + ' confirmará la fecha.')); }), acts: [] }; };
  A.cal = function(c){ var r = A.dates(c); return { paras: [W('My Calendar is in the menu at the top. It shows your install dates, and a tap on one opens the project.', 'Mon calendrier est dans le menu du haut. Il montre vos dates d’installation, et toucher une date ouvre le projet.', 'Mi calendario está en el menú de arriba. Muestra sus fechas de instalación, y al tocar una se abre el proyecto.')].concat(r.paras.slice(0, 3)), acts: [[W('Open My Calendar', 'Ouvrir Mon calendrier', 'Abrir Mi calendario'), 'sel:#links [data-nav=calendar]']] }; };
  A.owe = function(c){ var st = c.statement || {}, b = st.balanceDue || {}, ks = Object.keys(b).filter(function(k){ return b[k] > 0; });
    if (!ks.length) return { paras: ['💰 ' + W('Nothing is due right now. All paid up.', 'Rien à payer pour le moment. Tout est réglé.', 'No hay nada pendiente. Todo pagado.')], acts: [] };
    var rows = (st.rows || []).filter(function(r){ return r.open; }), late = rows.filter(function(r){ return r.overdueDays > 0; });
    var out = ['💰 ' + W('Balance due: ', 'Solde dû : ', 'Saldo pendiente: ') + ks.map(function(k){ return money(b[k], k === 'UNKNOWN' ? '' : k); }).join(' + ') + '.'];
    rows.slice(0, 5).forEach(function(r){ out.push((r.invoice ? W('Invoice ', 'Facture ', 'Factura ') + r.invoice : 'AGC ' + r.agc) + ' (AGC ' + r.agc + '): ' + money(r.amount, r.currency) + (r.due ? ', ' + W('due ', 'échéance ', 'vence el ') + day(r.due) : '') + '.'); });
    if (late.length) out.push(W('Paying the open invoices keeps your account in good standing.', 'Régler les factures ouvertes garde votre compte en règle.', 'Pagar las facturas abiertas mantiene su cuenta al día.'));
    return { paras: out, acts: [pay()] }; };
  A.pay = function(){ return { paras: ['💳 ' + W('Tap Make a Payment in the menu. You can pay by card or by bank transfer through AGC’s secure payment page.', 'Touchez Faire un paiement dans le menu. Vous pouvez payer par carte ou par virement sur la page de paiement sécurisée d’AGC.', 'Toque Hacer un pago en el menú. Puede pagar con tarjeta o por transferencia en la página de pago segura de AGC.'),
    W('AGC never asks for card or bank numbers in the portal or by email.', 'AGC ne demande jamais de numéros de carte ou de compte dans le portail ni par courriel.', 'AGC nunca pide números de tarjeta ni de cuenta en el portal ni por correo.')], acts: [pay()] }; };
  A.csm = function(c){ var p = (c.focus.length ? c.focus : c.ps.filter(active).concat(c.ps))[0];
    var nm = p ? S(p.fields['AGC PROJECT MANAGER:']).replace(/\s*[\u2014\u2013-]\s*\+?[\d(][\d\s().+-]{6,}$/, '').trim() : '', ph = p ? S(p.fields['PM Direct']) : '';
    if (!nm) return { paras: ['📞 ' + W('Your ' + CSM() + ' shows here as soon as a project is assigned. Meanwhile, email projects@americangraphiccontractors.com.', 'Votre ' + CSM() + ' apparaîtra ici dès qu’un projet sera assigné. D’ici là, écrivez à projects@americangraphiccontractors.com.', 'Su ' + CSM() + ' aparecerá aquí en cuanto se asigne un proyecto. Mientras tanto, escriba a projects@americangraphiccontractors.com.')], acts: [[W('Email AGC', 'Écrire à AGC', 'Escribir a AGC'), MAIL]] };
    var tel = ph.replace(/[^\d+]/g, '');
    return { paras: ['📞 ' + W('Your ' + CSM() + ' on ' + title(p) + ' is ' + nm + '.', 'Votre ' + CSM() + ' pour ' + title(p) + ' est ' + nm + '.', 'Su ' + CSM() + ' en ' + title(p) + ' es ' + nm + '.') + (ph ? ' ' + W('Direct line: ', 'Ligne directe : ', 'Línea directa: ') + ph + '.' : '')],
      acts: (tel.length >= 10 ? [[W('Call ', 'Appeler ', 'Llamar a ') + nm.split(' ')[0], 'tel:' + tel]] : []).concat([[W('Email AGC', 'Écrire à AGC', 'Escribir a AGC'), MAIL]]) }; };
  A.po = function(c){ var ps = c.focus.length ? c.focus : c.ps.filter(active);
    if (!ps.length) return { paras: [W('You have no active projects right now.', 'Vous n’avez aucun projet actif pour le moment.', 'No tiene proyectos activos por ahora.')], acts: [] };
    return { paras: ps.slice(0, 6).map(function(p){ var pr = p.fields.PRICING || {}, po = (pr.po || []).join(', '), need = p.fields['ACTION REQUIRED'] && /Purchase order/.test(p.fields['ACTION REQUIRED'].label);
      return '🧾 ' + title(p) + ': ' + (po ? W('PO ', 'BC ', 'OC ') + po + (pr.poReceived ? W(', received.', ', reçu.', ', recibida.') : '.') : pr.poReceived ? W('purchase order received.', 'bon de commande reçu.', 'orden de compra recibida.')
        : need ? W('a purchase order is needed. Reply to your Purchase order needed email with it.', 'un bon de commande est requis. Répondez avec celui-ci au courriel Bon de commande requis.', 'se necesita una orden de compra. Responda con ella al correo Orden de compra requerida.')
        : W('no purchase order on file.', 'aucun bon de commande au dossier.', 'no hay orden de compra registrada.')); }), acts: [] }; };
  A.files = function(c){ var ps = c.focus.length ? c.focus : c.ps.filter(active).slice(0, 4), out = [];
    ps.forEach(function(p){ var f = p.fields, have = [['LAYOUTS & PLANS', W('layouts', 'maquettes', 'diseños')], ['📐 SITE SURVEY PDF', W('site survey', 'relevé de site', 'inspección del sitio')], ['AGC ESTIMATE', W('estimate', 'estimation', 'cotización')],
        ['📒 QBO INVOICE PDF (A/R)', W('invoice', 'facture', 'factura')], ['INSTALLATION PHOTOS', W('install photos', 'photos d’installation', 'fotos de instalación')]].filter(function(x){ return Array.isArray(f[x[0]]) && f[x[0]].length; }).map(function(x){ return x[1]; });
      out.push('📎 ' + title(p) + ': ' + (have.length ? have.join(', ') + '.' : W('no files yet.', 'pas encore de fichiers.', 'aún no hay archivos.'))); });
    if (!out.length) out.push(W('You have no active projects right now.', 'Vous n’avez aucun projet actif pour le moment.', 'No tiene proyectos activos por ahora.'));
    out.push(W('Open the project in My Projects to see them.', 'Ouvrez le projet dans Mes projets pour les voir.', 'Abra el proyecto en Mis proyectos para verlos.'));
    return { paras: out, acts: [open()] }; };
  A.ship = function(c){ var ps = (c.focus.length ? c.focus : c.ps.filter(active)).filter(function(p){ var f = p.fields; return S(f['SHIPPING CO.']) || S(f['DATE SHIPPED']) || S(f['TRACKING NUMBER']) || S(f['📦 SHIPMENT STATUS']); });
    if (!ps.length) return { paras: ['🚚 ' + W('No shipping details on ' + (c.focus.length ? 'this project' : 'your projects') + ' yet.', 'Aucune expédition sur ' + (c.focus.length ? 'ce projet' : 'vos projets') + ' pour le moment.', 'Todavía no hay envíos en ' + (c.focus.length ? 'este proyecto' : 'sus proyectos') + '.')], acts: [] };
    return { paras: ps.slice(0, 6).map(function(p){ var f = p.fields; return '🚚 ' + title(p) + ': ' + [S(f['📦 SHIPMENT STATUS']), S(f['SHIPPING CO.']), S(f['DATE SHIPPED']) ? W('shipped ', 'expédié le ', 'enviado el ') + day(f['DATE SHIPPED']) : '',
      S(f['TRACKING NUMBER']) ? W('tracking ', 'suivi ', 'rastreo ') + S(f['TRACKING NUMBER']) : '', S(f['Number of PKGS']) ? S(f['Number of PKGS']) + W(' packages', ' colis', ' paquetes') : ''].filter(Boolean).join(', ') + '.'; }), acts: [] }; };
  A.this = function(c){ var p = c.focus[0]; if (!p) return A.status(c); var f = p.fields, d = dateOf(p), out = [head(p) + ': ' + tw(ST, f['PROJECT STATUS']) + '.'];
    out.push('📅 ' + (d ? W('Install date: ', 'Date d’installation : ', 'Fecha de instalación: ') + day(d) + '.' : W('Not scheduled yet.', 'Pas encore planifié.', 'Aún sin programar.')));
    if (S(f['STORE NAME(s)'])) out.push('📍 ' + S(f['STORE NAME(s)']) + '.');
    if (f['ACTION REQUIRED'] && f['ACTION REQUIRED'].label) out.push('⚠️ ' + W('Heads up: ', 'À noter : ', 'Atención: ') + tw(AC, f['ACTION REQUIRED'].label) + '.');
    return { paras: out, acts: [] }; };
  A.where = function(c){ var ps = c.focus.length ? c.focus : c.ps.filter(active).slice(0, 4);
    return { paras: ps.length ? ps.map(function(p){ var f = p.fields, a = S(f['ADDRESS: (from STORE NAME(s) & ADDRESS(es))']) || S(f['STORE NAME(s) & ADDRESS(es)']);
      return '📍 ' + title(p) + ': ' + ((a || S(f['STORE NAME(s)'])) ? (a || S(f['STORE NAME(s)'])).replace(/\.?$/, '.') : '') + ((a || S(f['STORE NAME(s)'])) ? '' : W('no store address on file yet.', 'pas encore d’adresse au dossier.', 'aún no hay dirección registrada.')); }) : [W('You have no active projects right now.', 'Vous n’avez aucun projet actif pour le moment.', 'No tiene proyectos activos por ahora.')], acts: [] }; };
  A.scope = function(c){ var p = c.focus[0]; if (!p) return { paras: [W('Open a project in My Projects and ask me again.', 'Ouvrez un projet dans Mes projets et redemandez-moi.', 'Abra un proyecto en Mis proyectos y pregúnteme de nuevo.')], acts: [open()] };
    var s = S(p.fields['PROJECT SCOPE:']); return { paras: ['📋 ' + (s ? s.slice(0, 600) : W('No scope written on ' + title(p) + ' yet.', 'Aucune portée inscrite pour ' + title(p) + ' pour le moment.', 'Aún no hay alcance escrito en ' + title(p) + '.'))], acts: [] }; };
  A.price = function(c){ var p = c.focus[0]; if (!p) return { paras: [W('Open a project in My Projects and ask me again.', 'Ouvrez un projet dans Mes projets et redemandez-moi.', 'Abra un proyecto en Mis proyectos y pregúnteme de nuevo.')], acts: [open()] };
    var pr = p.fields.PRICING || {}; if (!pr.total) return { paras: ['💰 ' + W('No price on ' + title(p) + ' yet. Your estimate will show it.', 'Pas encore de prix pour ' + title(p) + '. Votre estimation l’indiquera.', 'Aún no hay precio en ' + title(p) + '. Su cotización lo mostrará.')], acts: [] };
    return { paras: ['💰 ' + title(p) + ': ' + money(pr.total, pr.currency) + '.'].concat(pr.approved ? [W('Approved ', 'Approuvé le ', 'Aprobado el ') + day(pr.approved) + '.'] : pr.estimated ? [W('Estimated ', 'Estimé le ', 'Cotizado el ') + day(pr.estimated) + '.'] : []), acts: [] }; };
  A.invoice = function(c){ var p = c.focus[0]; if (!p) return A.owe(c); var pr = p.fields.PRICING || {};
    if (!pr.invoiced && !pr.invoiceNumber) return { paras: ['🧾 ' + W(title(p) + ' is not invoiced yet.', title(p) + ' n’est pas encore facturé.', title(p) + ' aún no está facturado.')], acts: [] };
    return { paras: ['🧾 ' + (pr.invoiceNumber ? W('Invoice ', 'Facture ', 'Factura ') + pr.invoiceNumber + ', ' : '') + money(pr.invoiceTotal || pr.total, pr.currency) + (pr.invoiced ? ', ' + W('sent ', 'envoyée le ', 'enviada el ') + day(pr.invoiced) : '') + '.',
      pr.paid ? W('Paid. Thank you.', 'Payée. Merci.', 'Pagada. Gracias.') : pr.due ? W('Due ', 'Échéance le ', 'Vence el ') + day(pr.due) + '.' : ''].filter(Boolean), acts: pr.paid ? [] : [pay()] }; };
  A.details = function(c){ var m = (c.me && c.me.me) || {}, out = [];
    [['BUSINESS', W('Company', 'Entreprise', 'Empresa')], ['EMAIL ADDRESS', W('Email', 'Courriel', 'Correo')], ['Phone', W('Phone', 'Téléphone', 'Teléfono')], ['ADDRESS:', W('Address', 'Adresse', 'Dirección')]].forEach(function(x){ var v = S(m[x[0]]); if (v) out.push(x[1] + ': ' + v + '.'); });
    out.push(W('Something changed? Tell your ' + CSM() + ' and AGC updates it.', 'Quelque chose a changé? Dites-le à votre ' + CSM() + ' et AGC le mettra à jour.', '¿Algo cambió? Dígaselo a su ' + CSM() + ' y AGC lo actualiza.'));
    return { paras: out, acts: [] }; };
  A.terms = function(c){ var co = (c.me && c.me.company) || {}, t = S(co['TERMS:']);
    return { paras: ['🧾 ' + (t ? W('Your payment terms: ', 'Vos modalités de paiement : ', 'Sus condiciones de pago: ') + t + '.' : W('No payment terms on file. Your ' + CSM() + ' can tell you more.', 'Aucune modalité au dossier. Votre ' + CSM() + ' peut vous en dire plus.', 'No hay condiciones registradas. Su ' + CSM() + ' puede decirle más.'))], acts: [] }; };
  var JOKES = [['Why did the sign go to school? To improve its letters.', 'Pourquoi l’enseigne est-elle allée à l’école? Pour soigner ses lettres.', '¿Por qué el letrero fue a la escuela? Para mejorar sus letras.'],
    ['I would tell you a joke about vinyl, but it might not stick.', 'Je vous raconterais une blague sur le vinyle, mais elle risque de ne pas coller.', 'Le contaría un chiste sobre vinilo, pero quizá no se pegue.'],
    ['Our crews are so precise, even the bubbles make appointments.', 'Nos équipes sont si précises que même les bulles prennent rendez-vous.', 'Nuestros equipos son tan precisos que hasta las burbujas piden cita.']];
  A.joke = function(){ var j = JOKES[Math.floor(Math.random() * JOKES.length)]; return { paras: ['😄 ' + W(j[0], j[1], j[2])], acts: [], chips: [{ chip: W('Another one', 'Une autre', 'Otro'), q: 'cf:joke' }] }; };
  function open(){ return [W('Open My Projects', 'Ouvrir Mes projets', 'Abrir Mis proyectos'), 'sel:#links [data-nav=projects]']; }
  function pay(){ return [W('Make a payment', 'Faire un paiement', 'Hacer un pago'), 'sel:[data-pay]']; }

  /* ── typed questions: what is it about (EN / FR / ES) ── */
  var INTENT = [
    ['joke', /\b(joke|funny|laugh|blague|drole|rire|chiste|broma|gracioso)\b/],
    ['owe', /\b(owe|balance|outstanding|statement|overdue|solde|releve|dois|saldo|debo|adeudo|estado de cuenta)\b/],
    ['pay', /\b(pay|paying|payment|card|transfer|e transfer|cheque|check|payer|paiement|carte|virement|pagar|pago|tarjeta|transferencia)\b/],
    ['invoice', /\b(invoice|invoices|bill|facture|factures|factura|facturas)\b/],
    ['po', /\b(po|p o|purchase order|bon de commande|bc|orden de compra|oc)\b/],
    ['ship', /\b(ship|shipping|shipped|tracking|track (?:my|the|it|our)|tracking number|carrier|delivery|deliver|courier|expedi\w*|livr\w*|colis|suivi|envio|enviado|paquete|rastreo|entrega)\b/],
    ['cal', /\b(calendar|calendrier|calendario)\b/],
    ['csm', /\b(pm|manager|project manager|success manager|csm|contact|who do i|who is|call|phone|email|gestionnaire|charge de projet|joindre|gerente|contacto|llamar|quien)\b/],
    ['files', /\b(file|files|layout|layouts|plan|plans|drawing|survey|estimate|quote|photo|photos|pictures|fichier|maquette|releve de site|estimation|soumission|archivo|diseno|plano|cotizacion|foto|fotos)\b/],
    ['price', /\b(price|cost|how much|total|prix|cout|combien|precio|costo|cuanto cuesta)\b/],
    ['where', /\b(address|where is|location|store|adresse|magasin|ou est|direccion|tienda|donde)\b/],
    ['when', /\b(when|date|dates|schedul\w*|install date|quand|prevu|planifie|cuando|fecha|programad\w*)\b/],
    ['scope', /\b(scope|what are you installing|what is included|portee|travaux|alcance)\b/],
    ['terms', /\b(terms|net 30|modalites|condiciones)\b/],
    ['details', /\b(my details|my info|my account|my company|mes coordonnees|mon compte|mis datos|mi cuenta)\b/],
    ['status', /\b(status|progress|on track|still on|update|projects?|how is|how s|where are we|statut|avancement|projet|projets|estado|avance|proyecto|proyectos)\b/]];
  function intentOf(q){ var t = norm(q); for (var i = 0; i < INTENT.length; i++) if (INTENT[i][1].test(t)) return INTENT[i][0]; return ''; }
  /* 0.2.7 (live test Dec 28: 'When is the install and who is my PM?' got only the PM half): a question that asks two things gets both answers.
     'status' only counts when nothing more specific was asked; at most two answers. */
  function intentsOf(q){ var t = norm(q), out = []; for (var i = 0; i < INTENT.length; i++) if (INTENT[i][1].test(t)) out.push(INTENT[i][0]);
    if (out.length > 1) out = out.filter(function(k){ return k !== 'status'; });
    if (out.indexOf('owe') >= 0 && out.indexOf('pay') >= 0) out = out.filter(function(k){ return k !== 'pay'; });
    out.sort(function(a, b){ return norm(q).search(INTENT.filter(function(x){ return x[0] === a; })[0][1]) - norm(q).search(INTENT.filter(function(x){ return x[0] === b; })[0][1]); });
    return out.slice(0, 2); }
  /* client writing rules: no emojis, no em or en dashes in anything a client reads (ALFRED's fixed and AI answers alike) */
  function tidy(res){ if (!res || !res.paras) return res;
    res.paras = res.paras.map(function(x){ return String(x).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '').replace(/\s*[\u2014\u2013]\s*/g, ', ').replace(/^\s+/, ''); });
    return res; }
  /* the project a question is about: an AGC number or the project's name in the text, else the project open on screen */
  function focusOf(q, ps, data){ var t = norm(q), hit = ps.filter(function(p){ var n = num(p); return n && t.indexOf(' ' + n + ' ') >= 0; });
    if (!hit.length) hit = ps.filter(function(p){ var nm = norm(S(p.fields['PROJECT NAME:']).replace(/^\s*\d{5}\s*/, '')).trim(); return nm.length >= 6 && t.indexOf(' ' + nm + ' ') >= 0; });
    if (!hit.length && data && data.openId) hit = ps.filter(function(p){ return p.id === data.openId; });
    return hit; }
  var JOB = { this: 1, when: 1, where: 1, scope: 1, price: 1, invoice: 1 };

  function log(q, res, kind, data){ try { fetch((/[?&]agcdev=1(&|$)/.test(location.search) ? 'https://www.americangraphiccontractors.com/_functions-dev' : 'https://www.americangraphiccontractors.com/_functions') + '/alfredAsk', { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ which: 'client', q: String(q).slice(0, 600), a: res && res.paras ? res.paras.join('\n').slice(0, 2000) : '', scope: kind || 'other', page: (data && data.screen && data.screen.view) || '', lang: L() }) }).catch(function(){}); } catch (e) {} }

  function answer(text, hintId, hintKind, via){
    var chip = /^cf:([a-z]+)$/.exec(String(text || '').trim()), kind = chip ? chip[1] : intentOf(text), shown = chip ? (kinds()[kind] || text) : text;
    if (!window.AGC_ALFRED_DATA) return Promise.resolve({ paras: [W('I can’t see your portal data right now.', 'Je ne vois pas les données de votre portail pour le moment.', 'No puedo ver los datos de su portal ahora.')], acts: [] });
    return window.AGC_ALFRED_DATA().then(function(data){
      if (!data) return { paras: [W('I can’t see your portal data right now. Please sign in again.', 'Je ne vois pas vos données pour le moment. Veuillez vous reconnecter.', 'No puedo ver sus datos ahora. Inicie sesión de nuevo.')], acts: [] };
      var ps = (data.projects || []).slice(), c = { ps: ps, focus: focusOf(chip ? '' : text, ps, data), me: data.client && data.client.me, statement: data.client && data.client.statement };
      if (!JOB[kind] && !chip && c.focus.length && data.openId && c.focus[0].id === data.openId && !/\b(this|ce|este|cette|esta)\b/.test(norm(text))) { /* a general question asked while a project is open stays general */
        if (/^(status|dates|owe|po|files|ship)$/.test(kind) && !focusOf(text, ps, null).length) c.focus = []; }
      if (chip && !JOB[kind] && kind !== 'csm') c.focus = [];
      var res = kind && A[kind] ? A[kind](c) : null;
      var two = chip ? [] : intentsOf(text);
      if (two.length > 1 && two.every(function(k){ return A[k]; })) {   /* both halves, each with its own project focus rules */
        var rs = two.map(function(k){ var c2 = { ps: c.ps, focus: (!JOB[k] && k !== 'csm' && !focusOf(text, ps, null).length) ? [] : c.focus, me: c.me, statement: c.statement }; return A[k](c2) || { paras: [], acts: [] }; });
        res = { paras: [].concat.apply([], rs.map(function(r){ return r.paras || []; })), acts: [].concat.apply([], rs.map(function(r){ return r.acts || []; })).slice(0, 3) }; kind = two.join('+'); }
      if (!res) res = { paras: ['🤔 ' + W('I can only answer about your own projects and your account here, and I won’t guess.', 'Ici, je réponds seulement sur vos propres projets et votre compte, et je ne devine jamais.', 'Aquí solo respondo sobre sus propios proyectos y su cuenta, y nunca adivino.'),
        W('Your ' + CSM() + ' can help with anything else.', 'Votre ' + CSM() + ' peut vous aider pour tout le reste.', 'Su ' + CSM() + ' puede ayudarle con todo lo demás.')], acts: [[W('Email AGC', 'Écrire à AGC', 'Escribir a AGC'), MAIL]], u: true };
      if (res.u && !chip) return askAi(text, data).then(function(ai){ var r2 = tidy(ai || res); log(shown, r2, ai ? 'ai' + (ai.u ? ' unknown' : '') : 'unknown', data); return r2; });
      tidy(res); log(shown, res, res.u ? 'unknown' : kind, data);
      return res;
    });
  }
  /* 🤖 AI STEP (Dec 28 2026, relay recvTUIsKB9BdKp1t): a typed question the fixed answers don't understand goes to P3's Cloudflare worker
     alfredforclients (v1.0.0, tools/alfredforclients/worker.js on branch desk-p3-previews) with the client's own sign-in token. The worker
     checks the sign-in with AGC's backend and reads only that client's own portal data (clientFlow me / projects / statement / project).
     ONLY for the clients in AI_CLIENTS until Chris says yes for everyone (Test Testerson today). Off, no key, an error or a slow answer =
     the fixed "I can only answer about..." reply stays. Never for buttons. */
  var AI_URL = window.AGC_CF_AI_URL || 'https://alfredforclients.empty-truth-ddcb.workers.dev/';
  var AI_CLIENTS = ['reckgKTMZzDhuCFKN'];   // Test Testerson's Signs & Graphics
  function askAi(text, data){
    var tok = ''; try { tok = window.AGC_CF_TOKEN ? String(window.AGC_CF_TOKEN() || '') : ''; } catch (e) {}
    if (!tok || !window.fetch || AI_CLIENTS.indexOf(String(window.AGC_CLIENT_ID || '')) < 0) return Promise.resolve(null);
    var hist = [], h = []; try { h = (window.AGC_ALFRED_HISTORY ? window.AGC_ALFRED_HISTORY() : []); } catch (e) {}
    for (var i = 0; i + 1 < h.length; i++) if (h[i].role === 'user' && h[i + 1].role === 'assistant') { hist.push({ q: h[i].content, a: h[i + 1].content }); i++; }
    var ac = window.AbortController ? new AbortController() : null; if (ac) setTimeout(function(){ ac.abort(); }, 12000);
    return fetch(AI_URL, { method: 'POST', credentials: 'omit', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, signal: ac ? ac.signal : undefined,
      body: JSON.stringify({ question: String(text).slice(0, 600), projectId: (data && data.openId) || '', history: hist.slice(-4), lang: L(), via: 'typed', page: (data && data.screen && data.screen.view) || '', ver: String(window.AGC_CLIENT_FLOW || '') }) })
      .then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
        if (!j || j.off || !j.reply) return null;
        var unknown = j.result !== 'answered';
        return { paras: String(j.reply).split(/\n{2,}/), acts: unknown ? [[W('Email AGC', 'Écrire à AGC', 'Escribir a AGC'), MAIL]] : [], u: unknown, ai: true };
      }, function(){ return null; }).catch(function(){ return null; });
  }
  function startIds(on){ return on && (on.id || on.title) ? ['this', 'when', 'where', 'scope', 'price', 'invoice', 'ship', 'files', 'csm'] : on && on.view === 'profile' ? ['details', 'owe', 'pay', 'terms', 'csm', 'status'] : ['status', 'dates', 'owe', 'pay', 'csm', 'po', 'files', 'ship', 'joke']; }
  window.AGC_CF_CHIPS = function(on){ var k = kinds(); return startIds(on).map(function(id){ return { chip: k[id], q: 'cf:' + id }; }); };
  function back(){
    if (!window.AGC_ALFRED_DATA) return Promise.resolve(null);
    return window.AGC_ALFRED_DATA().then(function(data){ if (!data) return null; var on = data.screen || {};
      var what = data.openId ? W('this project', 'ce projet', 'este proyecto') : on.view === 'profile' ? W('your account', 'votre compte', 'su cuenta') : W('your projects', 'vos projets', 'sus proyectos');
      return { paras: [W('Hey ', 'Bonjour ', 'Hola ') + (S(data.name) || W('there', '', '')).trim() + W(', any questions about ', ', des questions sur ', ', ¿alguna pregunta sobre ') + what + W('?', '?', '?'), quip()], acts: [], chips: window.AGC_CF_CHIPS(on) }; }, function(){ return null; });
  }
  var QUIPS = [['I read your projects so you don’t have to.', 'Je lis vos projets pour vous éviter de le faire.', 'Leo sus proyectos para que usted no tenga que hacerlo.'],
    ['Ask away. I don’t bill by the question.', 'Allez-y. Je ne facture pas à la question.', 'Pregunte. No cobro por pregunta.'],
    ['I know where every project stands. It’s a gift.', 'Je sais où en est chaque projet. C’est un don.', 'Sé cómo va cada proyecto. Es un don.']];
  function quip(){ var q = QUIPS[Math.floor(Math.random() * QUIPS.length)]; return W(q[0], q[1], q[2]); }
  window.AGC_ALFRED_QUIP = quip;
  window.AGC_CF_HELLO = function(){ return [W('Welcome in. I’m ALFRED, AGC’s AI Chief of Staff.', 'Bienvenue. Je suis ALFRED, le chef de cabinet IA d’AGC.', 'Bienvenido. Soy ALFRED, el jefe de gabinete con IA de AGC.'),
    W('Now that you’re signed in, I can see your own projects and your account: status, install dates, store addresses, purchase orders, invoices, balance and shipping.', 'Maintenant que vous êtes connecté, je vois vos projets et votre compte : statut, dates d’installation, adresses, bons de commande, factures, solde et expédition.', 'Ahora que inició sesión, veo sus proyectos y su cuenta: estado, fechas de instalación, direcciones, órdenes de compra, facturas, saldo y envíos.'),
    W('Ask me things like “When is my install?” or “What do I owe?” I read it straight from what AGC has on file, and I never guess.', 'Demandez-moi par exemple « Quand est mon installation? » ou « Quel est mon solde? » Je le lis directement dans le dossier d’AGC, sans jamais deviner.', 'Pregúnteme por ejemplo “¿Cuándo es mi instalación?” o “¿Cuánto debo?” Lo leo directamente de lo que AGC tiene registrado, y nunca adivino.')]; };
  /* the first time ALFRED opens on this browser (the vendor's "unlocked the FULL ALFRED" welcome), for clients */
  window.AGC_CF_UNLOCK = function(n){ return [W('Hey ', 'Bonjour ', 'Hola ') + (n || W('there', '', '')).trim() + W(', welcome in. I’m ALFRED, AGC’s AI Chief of Staff.', ', bienvenue. Je suis ALFRED, le chef de cabinet IA d’AGC.', ', bienvenido. Soy ALFRED, el jefe de gabinete con IA de AGC.')]
    .concat(window.AGC_CF_HELLO().slice(1)).concat([W('Still want a human? Your Client Success Manager is one tap away. No hard feelings.', 'Vous préférez un humain? Votre gestionnaire est à une touche. Sans rancune.', '¿Prefiere a una persona? Su gerente está a un toque. Sin rencores.')]); };
  window.AGC_ALFRED_PORTAL = { answer: answer, back: back, client: true };
})();
