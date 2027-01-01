/* CLIENT FLOW LANGUAGES (P1, Dec 21 2026): English, French and Spanish on top of the vendor portal's English pages.
   The language is the client's own pick (menu: EN / FR / ES), else the browser's. Visible words, placeholders and tooltips
   are swapped from the list below as they appear; going back to English puts the original words back. */
(function(){
  if (window.AGC_CF_T) return;
  var D = {
    'My Account': ['Mon compte', 'Mi cuenta'], 'My Projects': ['Mes projets', 'Mis proyectos'], 'My Statement': ['Mon relevé', 'Estado de cuenta'],
    'My Details': ['Mes coordonnées', 'Mis datos'], 'My Calendar': ['Mon calendrier', 'Mi calendario'], 'View Calendar': ['Voir le calendrier', 'Ver calendario'], 'My Project Calendar': ['Calendrier de mes projets', 'Calendario de mis proyectos'],
    'Install date': ['Date d’installation', 'Fecha de instalación'], 'Tentative date': ['Date provisoire', 'Fecha tentativa'], 'tentative': ['provisoire', 'tentativa'], 'more': ['de plus', 'más'], 'projects': ['projets', 'proyectos'], 'Previous': ['Précédent', 'Anterior'],
    'No projects scheduled this month.': ['Aucun projet prévu ce mois-ci.', 'No hay proyectos programados este mes.'],
    'First name': ['Prénom', 'Nombre'], 'Last name': ['Nom de famille', 'Apellido'], 'Ext.': ['Poste tél.', 'Ext.'], 'Saving...': ['Enregistrement...', 'Guardando...'], 'Saved': ['Enregistré', 'Guardado'],
    'AGC keeps this one up to date for you.': ['AGC tient ce champ à jour pour vous.', 'AGC mantiene este dato al día por usted.'], 'This one can’t be empty.': ['Ce champ ne peut pas être vide.', 'Este campo no puede quedar vacío.'],
    'Please enter the full phone number.': ['Veuillez entrer le numéro de téléphone complet.', 'Ingrese el número de teléfono completo.'], 'The extension is a number.': ['Le poste est un numéro.', 'La extensión es un número.'],
    'That could not be saved. Please try again.': ['Impossible d’enregistrer. Veuillez réessayer.', 'No se pudo guardar. Inténtelo de nuevo.'], 'This is a view only session. Nothing was saved.': ['Session en lecture seule. Rien n’a été enregistré.', 'Sesión de solo lectura. No se guardó nada.'],
    'My Locations': ['Mes magasins', 'Mis tiendas'], 'Make a Payment': ['Faire un paiement', 'Hacer un pago'], 'Make a payment': ['Faire un paiement', 'Hacer un pago'],
    'View Projects': ['Voir les projets', 'Ver proyectos'], 'Balance due': ['Solde dû', 'Saldo pendiente'], 'open invoice': ['facture ouverte', 'factura abierta'],
    'open invoices': ['factures ouvertes', 'facturas abiertas'], 'Your details, your statement and payments, all in one place.': ['Vos coordonnées, votre relevé et vos paiements, au même endroit.', 'Sus datos, su estado de cuenta y sus pagos, en un solo lugar.'],
    'Contact info': ['Coordonnées', 'Contacto'], 'Your AGC PM': ['Votre chargé de projet AGC', 'Su gerente de proyecto AGC'], 'Invoices & balance': ['Factures et solde', 'Facturas y saldo'],
    'Next': ['Suivant', 'Siguiente'], 'Credit Application': ['Demande de crédit', 'Solicitud de crédito'], 'Payment terms for your company.': ['Des modalités de paiement pour votre entreprise.', 'Condiciones de pago para su empresa.'],
    'In review': ['En cours d’examen', 'En revisión'], 'Approved': ['Approuvée', 'Aprobada'],
    'AGC Accounting has your application, so there is nothing else for you to do.': ['La comptabilité d’AGC a votre demande, vous n’avez rien d’autre à faire.', 'Contabilidad de AGC tiene su solicitud, no tiene que hacer nada más.'],
    'Your payment terms are under My Details.': ['Vos modalités de paiement sont sous Mes coordonnées.', 'Sus condiciones de pago están en Mis datos.'],
    'You are cleared for payment terms with AGC. You can see them under My Details.': ['Vos modalités de paiement avec AGC sont approuvées. Vous les trouverez sous Mes coordonnées.', 'Ya tiene condiciones de pago con AGC. Las encuentra en Mis datos.'],
    'Not completed': ['Non remplie', 'Sin completar'], 'Test view: nothing was sent.': ['Vue de test : rien n’a été envoyé.', 'Vista de prueba: no se envió nada.'],
    'Card or bank transfer': ['Carte ou virement', 'Tarjeta o transferencia'], 'Your stores': ['Vos magasins', 'Sus tiendas'],
    'This is what AGC has on file for you.': ['Voici ce qu\u2019AGC a à votre dossier.', 'Esto es lo que AGC tiene registrado.'],
    'Something changed? Tell your PM, or reply to any AGC email, and we will update it for you.': ['Quelque chose a changé? Dites-le à votre chargé de projet ou répondez à un courriel d\u2019AGC, et nous ferons la mise à jour.', '¿Algo cambió? Dígaselo a su gerente de proyecto o responda a cualquier correo de AGC y lo actualizamos.'],
    'Name': ['Nom', 'Nombre'], 'Company': ['Entreprise', 'Empresa'], 'Role': ['Poste', 'Cargo'], 'Email': ['Courriel', 'Correo'], 'Phone': ['Téléphone', 'Teléfono'],
    'Mobile': ['Cellulaire', 'Celular'], 'Address': ['Adresse', 'Dirección'], 'Website': ['Site web', 'Sitio web'], 'Payment terms': ['Modalités de paiement', 'Condiciones de pago'],
    'Your AGC project manager is your one point of contact, from estimate to photos.': ['Votre chargé de projet AGC est votre seul point de contact, de l\u2019estimation aux photos.', 'Su gerente de proyecto AGC es su único contacto, desde la cotización hasta las fotos.'],
    'Project manager': ['Chargé de projet', 'Gerente de proyecto'], 'Your Client Success Manager': ['Votre gestionnaire de la réussite client', 'Su gerente de éxito del cliente'], 'Your Client Success Manager is your one point of contact, from estimate to photos.': ['Votre gestionnaire de la réussite client est votre seul point de contact, de l\u2019estimation aux photos.', 'Su gerente de éxito del cliente es su único contacto, desde la cotización hasta las fotos.'], 'Client Success Manager': ['Gestionnaire de la réussite client', 'Gerente de éxito del cliente'], 'Direct line': ['Ligne directe', 'Línea directa'], 'Projects': ['Projets', 'Proyectos'],
    'Your PM will show here as soon as a project is assigned.': ['Votre chargé de projet apparaîtra ici dès qu\u2019un projet sera assigné.', 'Su gerente de proyecto aparecerá aquí en cuanto se asigne un proyecto.'],
    'Your invoices with AGC, straight from our books.': ['Vos factures avec AGC, directement de nos livres.', 'Sus facturas con AGC, directo de nuestros libros.'],
    'No invoices yet.': ['Aucune facture pour le moment.', 'Aún no hay facturas.'], 'Project': ['Projet', 'Proyecto'], 'Invoice': ['Facture', 'Factura'], 'Due': ['Échéance', 'Vence'],
    'Amount': ['Montant', 'Monto'], 'Status': ['Statut', 'Estado'], 'Paid': ['Payée', 'Pagada'], 'Overdue': ['En retard', 'Vencida'], 'Open': ['Ouverte', 'Abierta'],
    /* My Locations, the globe */
    'Store or city': ['Magasin ou ville', 'Tienda o ciudad'],
    'List': ['Liste', 'Lista'],
    'Clear': ['Effacer', 'Borrar'],
    'All stores': ['Tous les magasins', 'Todas las tiendas'],
    'All provinces': ['Toutes les provinces', 'Todas las provincias'], 'All states': ['Tous les États', 'Todos los estados'], 'All regions': ['Toutes les régions', 'Todas las regiones'],
    'Open work': ['Travaux en cours', 'Trabajos abiertos'],
    'Upcoming installs': ['Installations à venir', 'Próximas instalaciones'],
    'store': ['magasin', 'tienda'],
    'stores': ['magasins', 'tiendas'],
    '{n} has no exact address yet, see the list.': ['{n} n’a pas encore d’adresse exacte, voir la liste.', '{n} aún no tiene dirección exacta, vea la lista.'],
    '{n} have no exact address yet, see the list.': ['{n} n’ont pas encore d’adresse exacte, voir la liste.', '{n} aún no tienen dirección exacta, vea la lista.'],
    'Address to be confirmed': ['Adresse à confirmer', 'Dirección por confirmar'],
    'Install date': ['Date d’installation', 'Fecha de instalación'],
    'Install date to be confirmed': ['Date d’installation à confirmer', 'Fecha de instalación por confirmar'],
    'Open project': ['Ouvrir le projet', 'Abrir proyecto'],
    'open project': ['projet en cours', 'proyecto abierto'],
    'open projects': ['projets en cours', 'proyectos abiertos'],
    'Nothing open': ['Rien en cours', 'Nada abierto'],
    'No store fits these filters.': ['Aucun magasin ne correspond à ces filtres.', 'Ninguna tienda coincide con estos filtros.'],
    'The globe cannot be shown on this device. Your stores are in the list.': ['Le globe ne peut pas s’afficher sur cet appareil. Vos magasins sont dans la liste.', 'El globo no se puede mostrar en este dispositivo. Sus tiendas están en la lista.'],
    'British Columbia': ['Colombie-Britannique', 'Columbia Británica'],
    'New Brunswick': ['Nouveau-Brunswick', 'Nuevo Brunswick'],
    'Newfoundland and Labrador': ['Terre-Neuve-et-Labrador', 'Terranova y Labrador'],
    'Nova Scotia': ['Nouvelle-Écosse', 'Nueva Escocia'],
    'Northwest Territories': ['Territoires du Nord-Ouest', 'Territorios del Noroeste'],
    'Prince Edward Island': ['Île-du-Prince-Édouard', 'Isla del Príncipe Eduardo'],
    'Quebec': ['Québec', 'Quebec'],
    'California': ['Californie', 'California'],
    'Florida': ['Floride', 'Florida'],
    'Louisiana': ['Louisiane', 'Luisiana'],
    'Pennsylvania': ['Pennsylvanie', 'Pensilvania'],
    'Georgia': ['Géorgie', 'Georgia'],
    'North Carolina': ['Caroline du Nord', 'Carolina del Norte'],
    'South Carolina': ['Caroline du Sud', 'Carolina del Sur'],
    'Virginia': ['Virginie', 'Virginia'],
    'Hawaii': ['Hawaï', 'Hawái'],
    'New Mexico': ['Nouveau-Mexique', 'Nuevo México'],
    'North Dakota': ['Dakota du Nord', 'Dakota del Norte'],
    'South Dakota': ['Dakota du Sud', 'Dakota del Sur'],
    'West Virginia': ['Virginie-Occidentale', 'Virginia Occidental'],
    'Being planned': ['En préparation', 'En planificación'], 'Crew assigned': ['Équipe assignée', 'Equipo asignado'], 'In progress': ['En cours', 'En curso'], 'Wrapping up': ['En finition', 'Por terminar'], 'Close': ['Fermer', 'Cerrar'],
    'The stores on your AGC projects.': ['Les magasins de vos projets AGC.', 'Las tiendas de sus proyectos AGC.'],
    'Your stores will show here with your first project.': ['Vos magasins apparaîtront ici avec votre premier projet.', 'Sus tiendas aparecerán aquí con su primer proyecto.'],
    'Loading...': ['Chargement...', 'Cargando...'], 'This could not be loaded. Please try again.': ['Impossible de charger. Veuillez réessayer.', 'No se pudo cargar. Inténtelo de nuevo.'],
    'Installation Items': ['Articles à installer', 'Artículos a instalar'], 'Items': ['Articles', 'Artículos'], 'Pricing': ['Prix', 'Precios'], 'Photos': ['Photos', 'Fotos'],
    'Files': ['Fichiers', 'Archivos'], 'Scope': ['Portée', 'Alcance'], 'Map': ['Carte', 'Mapa'], 'Shipping': ['Expédition', 'Envío'], 'Weather': ['Météo', 'Clima'], 'Schedule': ['Calendrier', 'Calendario'],
    'Notes from AGC': ['Notes d\u2019AGC', 'Notas de AGC'], 'Scope of Work': ['Portée des travaux', 'Alcance del trabajo'], 'Details to follow.': ['Détails à venir.', 'Detalles por confirmar.'],
    'Your PM is confirming the installation items. They will show here once confirmed.': ['Votre chargé de projet confirme les articles. Ils apparaîtront ici une fois confirmés.', 'Su gerente de proyecto está confirmando los artículos. Aparecerán aquí una vez confirmados.'],
    'Qty': ['Qté', 'Cant.'], 'Item': ['Article', 'Artículo'], 'Size': ['Format', 'Tamaño'], 'Width (in)': ['Largeur (po)', 'Ancho (pulg)'], 'Height (in)': ['Hauteur (po)', 'Alto (pulg)'],
    'Sq ft': ['Pi2', 'Pie2'], 'Location': ['Emplacement', 'Ubicación'], 'Total': ['Total', 'Total'],
    'Pricing will show here once your estimate is ready.': ['Les prix apparaîtront ici dès que votre estimation sera prête.', 'Los precios aparecerán aquí cuando su cotización esté lista.'],
    'Estimate date': ['Date de l\u2019estimation', 'Fecha de cotización'], 'Approved': ['Approuvée', 'Aprobada'], 'Your PO': ['Votre bon de commande', 'Su orden de compra'],
    'Invoice #': ['Facture no', 'Factura n.º'], 'Invoiced': ['Facturée', 'Facturada'], 'Yes': ['Oui', 'Sí'], 'View estimate': ['Voir l\u2019estimation', 'Ver cotización'],
    'Photos of the finished work will show here after the installation.': ['Les photos du travail terminé apparaîtront ici après l\u2019installation.', 'Las fotos del trabajo terminado aparecerán aquí después de la instalación.'],
    'No layouts attached': ['Aucune maquette jointe', 'No hay diseños adjuntos'], 'No projects found': ['Aucun projet trouvé', 'No se encontraron proyectos'],
    'Select a project': ['Choisissez un projet', 'Elija un proyecto'], 'Search projects...': ['Rechercher un projet...', 'Buscar proyectos...'],
    'This project has not yet been shipped': ['Ce projet n\u2019a pas encore été expédié', 'Este proyecto aún no se ha enviado'],
    'Tracking information will appear here once your project ships. Check back later.': ['Le suivi apparaîtra ici dès l\u2019expédition. Revenez plus tard.', 'El rastreo aparecerá aquí cuando se envíe su proyecto. Vuelva más tarde.'],
    'Pending': ['En attente', 'Pendiente'], 'Scheduled': ['Planifié', 'Programado'], 'In Progress': ['En cours', 'En curso'], 'Complete': ['Terminé', 'Terminado'],
    'Delayed': ['Retardé', 'Retrasado'], 'Cancelled': ['Annulé', 'Cancelado'],
    'Welcome back': ['Bon retour', 'Bienvenido de nuevo'], 'Welcome': ['Bienvenue', 'Bienvenido'], 'Try again': ['Réessayer', 'Intentar de nuevo'], 'Continue': ['Continuer', 'Continuar'],
    'Enter your password to open your Client Flow.': ['Entrez votre mot de passe pour ouvrir votre Client Flow.', 'Ingrese su contraseña para abrir su Client Flow.'],
    'Sign in with your email and Client Flow password.': ['Connectez-vous avec votre courriel et votre mot de passe Client Flow.', 'Inicie sesión con su correo y su contraseña de Client Flow.'],
    "Create a password to protect your Client Flow. You'll enter it each time you sign in.": ['Créez un mot de passe pour protéger votre Client Flow. Vous l\u2019entrerez à chaque connexion.', 'Cree una contraseña para proteger su Client Flow. La ingresará cada vez que inicie sesión.'],
    'Show password': ['Afficher le mot de passe', 'Mostrar contraseña'],
    'Hey': ['Bonjour', 'Hola'], 'Sign in': ['Se connecter', 'Iniciar sesión'], 'Password': ['Mot de passe', 'Contraseña'], 'Forgotten your password?': ['Mot de passe oublié?', '¿Olvidó su contraseña?'],
    'Enter your password to open Client Flow.': ['Entrez votre mot de passe pour ouvrir Client Flow.', 'Ingrese su contraseña para abrir Client Flow.'],
    'Ask ALFRED': ['Demander à ALFRED', 'Pregúntele a ALFRED'], 'Ask ALFRED anything…': ['Posez votre question à ALFRED…', 'Pregúntele a ALFRED…'], 'Send': ['Envoyer', 'Enviar'],
    'Home': ['Accueil', 'Inicio'], 'My Portal': ['Mon portail', 'Mi portal'], 'Call us': ['Appelez-nous', 'Llámenos'], 'Call AGC': ['Appeler AGC', 'Llamar a AGC'], 'Email AGC': ['Écrire à AGC', 'Escribir a AGC'], 'Email us': ['Écrivez-nous', 'Escríbanos'], 'Sign out': ['Se déconnecter', 'Cerrar sesión'],
    'Tap to open': ['Touchez pour ouvrir', 'Toque para abrir'], 'Cancel': ['Annuler', 'Cancelar'], 'Click to close or open': ['Cliquez pour fermer ou ouvrir', 'Clic para cerrar o abrir'],
    'Turn sound off': ['Couper le son', 'Silenciar'], 'Tap to turn the sound back on': ['Touchez pour remettre le son', 'Toque para activar el sonido'],
    'Full / compact cards': ['Cartes pleines / compactes', 'Tarjetas completas / compactas'],
    'Coffee first, then the projects.': ['Un café d\u2019abord, puis les projets.', 'Primero el café, luego los proyectos.'],
    'Morning. Everything you need is right here.': ['Bonjour. Tout ce qu\u2019il vous faut est ici.', 'Buenos días. Todo lo que necesita está aquí.'],
    'Early start. Here is your portal.': ['Tôt ce matin. Voici votre portail.', 'Temprano hoy. Aquí está su portal.'],
    'Afternoon check in. Everything is right here.': ['Bon après-midi. Tout est ici.', 'Buenas tardes. Todo está aquí.'],
    'Midday break? Your projects are right here.': ['Pause du midi? Vos projets sont ici.', '¿Pausa de mediodía? Sus proyectos están aquí.'],
    'Evening. Here is what is lined up.': ['Bonsoir. Voici ce qui s\u2019en vient.', 'Buenas noches. Esto es lo que viene.'],
    'Late check in. Your projects are right here.': ['Visite tardive. Vos projets sont ici.', 'Visita tardía. Sus proyectos están aquí.'],
    'New week. Here is what is lined up.': ['Nouvelle semaine. Voici ce qui s\u2019en vient.', 'Nueva semana. Esto es lo que viene.'],
    'Friday. Let us close the week out strong.': ['Vendredi. Finissons la semaine en force.', 'Viernes. Cerremos bien la semana.'],
    'Working the weekend? We appreciate you.': ['Au travail la fin de semaine? Merci.', '¿Trabajando el fin de semana? Lo apreciamos.'],
    'Click any project from the sidebar to view details, map, files and pricing.': ['Cliquez sur un projet à gauche pour voir les détails, la carte, les fichiers et les prix.', 'Haga clic en un proyecto a la izquierda para ver detalles, mapa, archivos y precios.']
  };
  var RULES = [
    [/^(\d+) projects?$/i, ['$1 projet(s)', '$1 proyecto(s)']], [/^(\d+) open invoices?$/i, ['$1 facture(s) ouverte(s)', '$1 factura(s) abierta(s)']],
    [/^Step (\d+)$/i, ['Étape $1', 'Paso $1']], [/^Welcome back, (.+)$/, ['Bon retour, $1', 'Bienvenido de nuevo, $1']], [/^Welcome, (.+)$/, ['Bienvenue, $1', 'Bienvenido, $1']], [/^Signing in as (.+)$/, ['Connexion en tant que $1', 'Iniciando sesión como $1']],
    [/^(\d+) PROJECTS?$/, ['$1 PROJET(S)', '$1 PROYECTO(S)']]
  ];
  var LOW = {}; Object.keys(D).forEach(function(k){ LOW[k.toLowerCase()] = D[k]; });
  function lang(){ var l = ''; /* 0.2.1: no switch any more; the browser's language decides, a saved choice from 0.2.0 is dropped */ try { localStorage.removeItem('agc_cf_lang'); } catch (e) {}
    if (!l) { var n = String((navigator.languages && navigator.languages[0]) || navigator.language || 'en').slice(0, 2).toLowerCase(); l = n === 'fr' || n === 'es' ? n : 'en'; }
    return /^(en|fr|es)$/.test(l) ? l : 'en'; }
  function tr(s, L){
    if (L === 'en' || !s) return null; var i = L === 'fr' ? 0 : 1, t = s.trim(); if (!t) return null;
    var hit = D[t] || LOW[t.toLowerCase()];
    if (hit) { var out = hit[i]; if (t === t.toUpperCase() && /[A-Z]/.test(t)) out = out.toUpperCase(); return s.replace(t, out); }
    for (var r = 0; r < RULES.length; r++) { if (RULES[r][0].test(t)) return s.replace(t, t.replace(RULES[r][0], RULES[r][1][i])); }
    return null;
  }
  window.AGC_CF_LANG = lang;
  window.AGC_CF_T = function(k){ var L = lang(); if (L === 'en') return k; var x = tr(k, L); return x == null ? k : x; };
  var ATTR = ['placeholder', 'title', 'aria-label'];
  function apply(root){
    var L = lang(); if (!document.body) return;
    var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue;
      if (n.__cfo == null || (n.nodeValue !== n.__cft)) n.__cfo = n.nodeValue;   /* the page wrote new words: those are the original now */
      var x = L === 'en' ? n.__cfo : tr(n.__cfo, L); if (x == null) x = n.__cfo;
      if (n.nodeValue !== x) n.nodeValue = x; n.__cft = x;
    }
    [].forEach.call((root || document.body).querySelectorAll('[placeholder],[title]'), function(e){
      ATTR.forEach(function(a){ if (a === 'aria-label') return; var v = e.getAttribute(a); if (v == null) return; var k = '__cf_' + a;
        if (e[k] == null || v !== e[k + 't']) e[k] = v; var x = L === 'en' ? e[k] : tr(e[k], L); if (x == null) x = e[k]; if (v !== x) e.setAttribute(a, x); e[k + 't'] = x; });
    });
    document.documentElement.lang = L;
  }
  var t = 0; function soon(){ if (!t) t = setTimeout(function(){ t = 0; try { mo.disconnect(); apply(); } finally { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); } }, 60); }
  var mo = new MutationObserver(soon);
  function start(){ if (!document.body) return setTimeout(start, 50); apply(); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  start();
  window.AGC_CF_SETLANG = function(l){ try { localStorage.setItem('agc_cf_lang', l); } catch (e) {} apply();
    try { [].forEach.call(document.querySelectorAll('iframe'), function(f){ try { f.contentWindow.postMessage({ type: 'agc_cf_lang', lang: l }, '*'); } catch (e) {} }); } catch (e) {}
    try { window.dispatchEvent(new Event('agc-cf-lang')); } catch (e) {} };
  window.addEventListener('message', function(e){ var m = e.data; if (m && m.type === 'agc_cf_lang' && e.source === window.parent) { apply(); try { window.dispatchEvent(new Event('agc-cf-lang')); } catch (x) {} } });
  window.addEventListener('storage', function(e){ if (e.key === 'agc_cf_lang') apply(); });
})();
