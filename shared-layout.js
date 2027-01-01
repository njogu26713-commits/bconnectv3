(function () {
  if (window.__bconnectLayoutLoaded) return;
  window.__bconnectLayoutLoaded = true;

  var IS_SHELL_EMBED = false;
  try {
    IS_SHELL_EMBED = /[?&]bc_view=1(&|$)/.test(window.location.search) ||
      !!(window.frameElement && window.frameElement.classList && window.frameElement.classList.contains('bc-shell-frame'));
  } catch (_) {}
  window.__bcInAppShell = IS_SHELL_EMBED;

  /* ── Flash-of-old-header prevention ──────────────────────────────────
     Injected immediately (synchronously, before DOMContentLoaded) so the
     browser suppresses the original nav/header before first paint.       */
  (function() {
    var s = document.createElement('style');
    s.id = 'bc-pre-hide';
    var hasCachedToken = false;
    try { hasCachedToken = !!(localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('tenantToken') || localStorage.getItem('landlordToken')); } catch (_) {}
    s.textContent =
      'header:not(#bc-header){visibility:hidden!important;opacity:0!important}' +
      'nav:not(#bc-bottom-nav):not(.mob-nav-bar):not(.mob-nav):not(.sidebar-nav):not(#bc-header nav){visibility:hidden!important;opacity:0!important}' +
      (IS_SHELL_EMBED ? '@media(min-width:901px){aside.sidebar{display:none!important}.page-layout>.main,.sidebar~main.main,.main-content{margin-left:0!important;width:100%!important;max-width:none!important}}' : '') +
      (hasCachedToken ? '#bc-auth-btns{display:none!important}' : '');
    (document.head || document.documentElement).appendChild(s);
    if (IS_SHELL_EMBED) {
      var es = document.createElement('style');
      es.id = 'bc-embed-pre-sync';
      var ep = (window.location.pathname || '').replace(/\/+$/, '').split('/').pop().toLowerCase().replace(/\.html$/, '');
      if (!ep || ep === 'home') ep = 'website';
      var hideAll = ['website', 'home', 'housing', 'products', 'services'].indexOf(ep) !== -1;
      es.textContent =
        '#bc-header,#bc-bottom-nav,#bc-more-overlay,#bc-more-drawer,#bc-notif-panel{display:none!important}' +
        'html,body{padding:0!important;margin:0!important;background:#f8fafc}' +
        (hideAll ? 'aside.sidebar{display:none!important}' : '@media(min-width:901px){aside.sidebar{display:none!important}}') +
        '@media(max-width:900px){.page-layout>.sidebar{display:none!important}}';
      (document.head || document.documentElement).appendChild(es);
    }
  })();

  var NAV_LINKS = [
    { href: '/', label: 'Home', match: ['/', 'website', '/', '/'] },
    { href: 'products', label: 'Marketplace', match: ['products'] },
    { href: 'services', label: 'Services' },
    { href: 'housing', label: 'Housing' },
    { href: 'events', label: 'Events & Tickets', match: ['events'] },
    { href: '#', label: 'Landlord', match: ['landlord-dashboard'], isLandlord: true },
    { href: 'payrent', label: 'Pay Rent' },
    { href: 'contact', label: 'Contact', match: ['contact'] },
    { href: '/admin', label: 'Admin', match: ['admin'], isAdmin: true }
  ];

  var STYLE = '\n' +
    '#bc-header,#bc-footer{font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;box-sizing:border-box}\n' +
    '#bc-header *,#bc-footer *{box-sizing:border-box}\n' +
    /* Force header/footer to be full-width blocks regardless of any parent flex/grid layout */
    'body{width:100%;max-width:none;margin:0!important}\n' +
    '#bc-page-content{width:100%;max-width:none;margin:0}\n' +
    '#bc-page-content .page-layout > .main,#bc-page-content .page-layout > main{width:100%;max-width:1300px;flex:1 1 auto;margin-right:auto}\n' +
    '#bc-page-content > .main-content{width:100%;max-width:1300px;margin-left:auto;margin-right:auto}\n' +
    '.sidebar{width:240px!important;flex:0 0 240px!important;background:#fff!important;color:#334155!important;border-right:1px solid #e2e8f0!important;box-shadow:2px 0 16px rgba(15,23,42,.08)!important}\n' +
    '.sidebar .sidebar-title,.sidebar .nav-section,.sidebar .nav-label,.sidebar .sb-section{color:#1e3a8a!important;font-size:.68rem!important;font-weight:800!important;letter-spacing:.1em!important;text-transform:uppercase!important}\n' +
    '.sidebar h1,.sidebar .logo,.sidebar .sb-brand-name{color:#0f1e3d!important}\n' +
    '.sidebar .logo-name,.sidebar .logo-tag,.sidebar .sb-brand-sub{color:#64748b!important}\n' +
    '.sidebar .sidebar-logo,.sidebar .sb-brand{background:transparent!important;color:#0f1e3d!important;border-color:#e2e8f0!important}.sidebar .sidebar-footer{background:#f8fafc!important;color:#334155!important}.sidebar .sidebar-contact-item,.sidebar .sb-nav-btn{background:#f8fafc!important;border:1px solid #e2e8f0!important;color:#475569!important}.sidebar .sidebar-contact-item:hover,.sidebar .sb-nav-btn:hover{background:#e8eef8!important;border-color:#bfdbfe!important;color:#1e3a8a!important}\n' +
    '.sidebar .sidebar-item,.sidebar .nav-item,.sidebar .sb-prop-btn,.sidebar .sb-add-btn{display:flex!important;align-items:center!important;gap:.75rem!important;width:100%!important;min-height:40px!important;padding:.65rem .85rem!important;margin-bottom:.2rem!important;border:1px solid transparent!important;border-radius:10px!important;background:transparent!important;color:#475569!important;font-size:.87rem!important;font-weight:600!important;text-align:left!important;box-shadow:none!important;transform:none!important}\n' +
    '.sidebar .sidebar-item:hover,.sidebar .nav-item:hover,.sidebar .sb-prop-btn:hover,.sidebar .sb-add-btn:hover{background:#f1f5f9!important;border-color:#cbd5e1!important;color:#1e3a8a!important;transform:none!important}\n' +
    '.sidebar .sidebar-item.active,.sidebar .nav-item.active,.sidebar .sb-prop-btn.active{background:#e8eef8!important;border-color:#bfdbfe!important;color:#1e3a8a!important;box-shadow:0 4px 14px rgba(30,58,138,.12)!important}\n' +
    '.sidebar .sidebar-item svg,.sidebar .sidebar-contact-item svg,.sidebar .nav-item svg,.sidebar .nav-link svg,.sidebar .sb-nav-btn svg{width:16px!important;height:16px!important;color:currentColor!important;stroke:currentColor!important;stroke-width:2!important;opacity:.9!important;flex-shrink:0!important}\n' +
    '@media(min-width:901px){.sidebar{position:fixed!important;left:0!important;top:80px!important;bottom:0!important;height:calc(100vh - 80px)!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;z-index:8000!important;scrollbar-width:thin;scrollbar-color:#cbd5e1 #fff}.page-layout{display:block!important}.page-layout>.main,.sidebar~main.main{width:calc(100% - 240px)!important;max-width:1300px!important;margin-left:240px!important;margin-right:0!important}#sWelcome,#sSignup,#sLogin,#sDash{margin-left:240px!important;min-height:calc(100vh - 80px)!important;overflow-y:visible!important}}\n' +
    '@media(max-width:900px){.page-layout>.sidebar{display:none!important}}\n' +
    '#bc-header{display:block!important;width:100%!important;max-width:none!important;margin:0!important;flex:0 0 auto!important;align-self:stretch!important;grid-column:1/-1!important;position:sticky;top:0;z-index:9000;background:#ffffff;border-bottom:1px solid rgba(15,41,114,.08);box-shadow:0 8px 24px rgba(15,41,114,.06)}\n' +
    '#bc-header .bc-inner{width:100%;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 24px;flex-wrap:wrap}\n' +
    '#bc-header .bc-left{display:flex;align-items:center;gap:16px;flex:1;min-width:0}\n' +
    '#bc-header .bc-right{display:flex;align-items:center;gap:8px;flex-shrink:0;margin-left:auto}\n' +
    '#bc-header .bc-brand{display:flex;align-items:center;gap:8px;text-decoration:none;font-family:Inter,system-ui,sans-serif;flex-shrink:0}\n' +
    '#bc-header .bc-brand-img{height:52px;width:auto;display:block}\n' +
    '#bc-header .bc-brand-name{font-size:1.38rem;font-weight:900;color:#0f1e3d;letter-spacing:-.5px}\n' +
    '#bc-header nav.bc-nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n' +
    '#bc-header nav.bc-nav a{color:#475569;text-decoration:none;font-weight:600;font-size:.95rem;padding:8px 12px;border-radius:10px;transition:background .15s,color .15s}\n' +
    '#bc-header nav.bc-nav a:hover{background:#dbeafe;color:#1e3a8a}\n' +
    '#bc-header nav.bc-nav a.active{background:#1e3a8a;color:#fff}\n' +
    '#bc-header .bc-burger{display:none;border:0;background:transparent;font-size:1.6rem;color:#1e3a8a;cursor:pointer;padding:4px 8px}\n' +
    '.ui-icon{display:inline-flex;align-items:center;justify-content:center;width:1.05em;height:1.05em;line-height:1;font-style:normal;font-weight:800;font-family:Inter,system-ui,sans-serif;vertical-align:-.12em;color:currentColor;flex:0 0 auto}.ui-icon::before{content:"•"}.ui-icon-home::before{content:"⌂"}.ui-icon-search::before{content:"⌕"}.ui-icon-user::before{content:"●"}.ui-icon-users::before{content:"●●"}.ui-icon-tools::before{content:"⚒"}.ui-icon-settings::before{content:"⚙"}.ui-icon-chat::before{content:"◌"}.ui-icon-mail::before{content:"@"}.ui-icon-phone::before{content:"☎"}.ui-icon-location::before{content:"⌖"}.ui-icon-calendar::before{content:"□"}.ui-icon-clock::before{content:"◷"}.ui-icon-card::before{content:"▭"}.ui-icon-money::before{content:"$"}.ui-icon-cart::before{content:"▣"}.ui-icon-box::before{content:"□"}.ui-icon-folder::before{content:"▱"}.ui-icon-clipboard::before,.ui-icon-note::before{content:"≡"}.ui-icon-lock::before{content:"◆"}.ui-icon-key::before{content:"⚿"}.ui-icon-refresh::before{content:"↻"}.ui-icon-close::before,.ui-icon-error::before{content:"×"}.ui-icon-success::before{content:"✓"}.ui-icon-warning::before,.ui-icon-announcement::before{content:"!"}.ui-icon-info::before{content:"i"}.ui-icon-spark::before{content:"✦"}.ui-icon-star::before{content:"★"}.ui-icon-heart::before{content:"♥"}.ui-icon-bolt::before{content:"ϟ"}.ui-icon-send::before{content:"➤"}.ui-icon-mic::before{content:"◉"}.ui-icon-sound::before{content:"◖"}.ui-icon-video::before{content:"▶"}.ui-icon-upload::before{content:"↑"}.ui-icon-download::before{content:"↓"}.ui-icon-plus::before{content:"+"}.ui-icon-minus::before{content:"−"}.ui-icon-menu::before{content:"☰"}.ui-icon-loading::before{content:"◌"}.ui-icon-dot::before{content:"·"}\n' +
    '@media(max-width:880px){\n' +
    '  #bc-header .bc-burger{display:inline-block}\n' +
    '  #bc-header nav.bc-nav{display:none;flex-direction:column;align-items:stretch;width:100%;padding-top:8px}\n' +
    '  #bc-header.bc-open nav.bc-nav{display:flex}\n' +
    '  #bc-header nav.bc-nav a{padding:12px 14px}\n' +
    '}\n' +
    '@media(max-width:640px){\n' +
    '  #bc-header{position:fixed!important;top:0;left:0;right:0;width:100%;z-index:9000}\n' +
    '  #bc-header .bc-burger{display:none!important}\n' +
    '  #bc-header nav.bc-nav{display:none!important}\n' +
    '  #bc-header .bc-inner{justify-content:center;min-height:46px;padding:6px 12px;gap:8px}\n' +
    '  #bc-header .bc-brand-img{height:32px}\n' +
    '  #bc-header .bc-brand-name{font-size:1.05rem}\n' +
    '  #bc-page-content{padding-top:52px!important;padding-bottom:calc(56px + env(safe-area-inset-bottom,0px))!important}\n' +
    '  #bc-header.bc-payrent-header .bc-burger{display:inline-flex!important;order:-1;align-items:center;justify-content:center;font-size:1.35rem;padding:2px 6px;margin-right:2px}\n' +
    '  #bc-header.bc-payrent-header.bc-open nav.bc-nav{display:flex!important;position:absolute;top:46px;left:0;right:0;padding:6px 12px 10px;background:#fff;box-shadow:0 10px 22px rgba(15,41,114,.12);border-top:1px solid rgba(15,41,114,.08)}\n' +
    '  #bc-header.bc-payrent-header.bc-open nav.bc-nav a{padding:10px 12px}\n' +
    '  body.bc-payrent-page{padding-bottom:0!important}\n' +
    '  body.bc-payrent-page #bc-page-content{padding-bottom:24px!important}\n' +
    '}\n' +
    '#bc-footer{display:block!important;width:100%!important;max-width:1300px!important;margin:48px auto 0!important;flex:0 0 auto!important;align-self:stretch!important;grid-column:1/-1!important;background:#0f172a;color:#e2e8f0;padding:36px 24px 22px}\n' +
    '#bc-footer .bc-finner{max-width:1200px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:28px}\n' +
    '#bc-footer h4{margin:0 0 12px;color:#fff;font-size:1rem}\n' +
    '#bc-footer a{color:#cbd5f5;text-decoration:none;display:block;padding:4px 0;font-size:.92rem}\n' +
    '#bc-footer a:hover{color:#93c5fd}\n' +
    '#bc-footer p{margin:6px 0;font-size:.92rem;color:#cbd5f5;line-height:1.6}\n' +
    '#bc-footer .bc-bottom{max-width:1200px;margin:24px auto 0;padding-top:18px;border-top:1px solid rgba(255,255,255,.08);display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;color:#94a3b8;font-size:.85rem}\n';

  function currentPage() {
    if (window.__bcIsAppShell && window.__bcActivePage) return window.__bcActivePage;
    // Normalize trailing slashes so /admin and /admin/ use the same shell.
    // Without this, the shared site header is mounted on the custom admin page.
    var pathname = (window.location.pathname || '').replace(/\/+$/, '');
    var p = pathname.split('/').pop().toLowerCase();
    if (!p) p = '/';
    return p;
  }

  // ── Progressive Web App support ─────────────────────────────────────────
  var _bcInstallPrompt = null;
  function isBConnectInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      window.navigator.standalone === true ||
      (document.referrer || '').indexOf('android-app://') === 0;
  }
  function removeInstallButton() {
    var button = document.getElementById('bc-install-btn');
    if (button) button.remove();
  }
  function isPwaInstallContext() {
    return window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
  }
  function showInstallHelp() {
    var isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');
    var message = !isPwaInstallContext()
      ? 'To install BConnect, open the HTTPS version of this site first. Installable PWAs cannot use a plain HTTP address on a phone.'
      : isIos
        ? 'To install BConnect on iPhone or iPad, tap Share, then choose “Add to Home Screen”.'
        : 'To install BConnect, open your browser menu and choose “Install app” or “Add to Home screen”.';
    window.alert(message);
  }
  function pushAuthToken() {
    return localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || '';
  }
  function base64ToUint8Array(base64) {
    var padding = '='.repeat((4 - base64.length % 4) % 4);
    var raw = window.atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
    var output = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
    return output;
  }
  async function syncBConnectPushSubscription(requestPermission) {
    if (!isBConnectInstalled()) throw new Error('not-installed');
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) throw new Error('unsupported-browser');
    if (Notification.permission === 'denied') throw new Error('permission-denied');
    if (requestPermission && Notification.permission === 'default') {
      var permission = await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('permission-denied');
    }
    if (Notification.permission !== 'granted') throw new Error('permission-denied');
    if (!pushAuthToken()) throw new Error('not-signed-in');
    var keyData = null;
    var secondarySrc = window._homeSecondaryPromise || (window._loadHomeSecondary ? window._loadHomeSecondary() : window._homeDataPromise);
    if (secondarySrc) {
      var homePayload = await secondarySrc.catch(function() { return null; });
      if (homePayload && Object.prototype.hasOwnProperty.call(homePayload, 'pushPublicKey')) {
        keyData = { enabled: Boolean(homePayload.pushPublicKey), publicKey: homePayload.pushPublicKey || '' };
      }
    }
    if (!keyData) {
      var keyResponse = await fetch('/api/push/public-key');
      keyData = await keyResponse.json();
    }
    if (!keyData.enabled || !keyData.publicKey) throw new Error('server-not-configured');
    var registration = await navigator.serviceWorker.ready;
    var subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64ToUint8Array(keyData.publicKey)
      });
    }
    var saveResponse = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pushAuthToken() },
      body: JSON.stringify({ subscription: subscription.toJSON() })
    });
    if (!saveResponse.ok) throw new Error('subscription-save-failed');
    return true;
  }
  function removePushButton() {
    var button = document.getElementById('bc-push-btn');
    if (button) button.remove();
  }
  function renderPushButton() {
    if (!document.body || !isBConnectInstalled() || !('Notification' in window) || Notification.permission === 'granted') {
      removePushButton();
      return;
    }
    if (document.getElementById('bc-push-btn')) return;
    var button = document.createElement('button');
    button.id = 'bc-push-btn';
    button.type = 'button';
    button.textContent = 'Enable BConnect notifications';
    button.setAttribute('aria-label', 'Enable BConnect notifications');
    button.style.cssText = 'position:fixed;right:18px;bottom:68px;z-index:9998;border:0;border-radius:10px;padding:10px 14px;background:#00a85a;color:#fff;font:700 13px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,80,40,.25);cursor:pointer';
    button.addEventListener('click', async function() {
      button.disabled = true;
      try {
        var enabled = await syncBConnectPushSubscription(true);
        if (enabled) removePushButton();
      } catch (error) {
        var message = error && error.message === 'server-not-configured'
          ? 'Push notifications are not configured on the BConnect server yet. Please try again after the server administrator adds the VAPID keys.'
          : error && error.message === 'not-signed-in'
            ? 'Please sign in to BConnect before enabling notifications.'
            : error && error.message === 'permission-denied'
              ? 'Notifications are blocked for BConnect. Enable them in your phone settings, then try again.'
              : 'Push notifications could not be enabled on this device.';
        window.alert(message);
      } finally {
        button.disabled = false;
      }
    });
    document.body.appendChild(button);
  }
  function renderInstallButton() {
    removeInstallButton();
    return; // no custom button: the browser offers installation itself
    if (!document.body || isBConnectInstalled()) {
      if (isBConnectInstalled()) removeInstallButton();
      return;
    }
    var button = document.getElementById('bc-install-btn');
    if (!button) {
      button = document.createElement('button');
      button.id = 'bc-install-btn';
      button.type = 'button';
      button.textContent = 'Install BConnect';
      button.setAttribute('aria-label', 'Install BConnect app');
      button.style.cssText = [
        'position:fixed', 'right:18px', 'bottom:18px', 'z-index:9998',
        'border:0', 'border-radius:10px', 'padding:11px 16px',
        'background:#0f1e3d', 'color:#fff', 'font:700 14px Inter,system-ui,sans-serif',
        'box-shadow:0 8px 24px rgba(15,30,61,.25)', 'cursor:pointer'
      ].join(';');
      button.addEventListener('click', async function() {
        if (!_bcInstallPrompt) {
          showInstallHelp();
          return;
        }
        var promptEvent = _bcInstallPrompt;
        _bcInstallPrompt = null;
        removeInstallButton();
        try {
          await promptEvent.prompt();
          await promptEvent.userChoice;
        } catch (_) {}
      });
      document.body.appendChild(button);
    }
  }
  function initPwa() {
    var isSecureContext = isPwaInstallContext();
    if ('serviceWorker' in navigator && isSecureContext) {
      // Version the registration URL so browsers do not keep using a cached
      // worker that may still serve an old blank admin shell.
      navigator.serviceWorker.register('/sw.js?v=8').then(function() {
        if ('Notification' in window && Notification.permission === 'granted') {
          syncBConnectPushSubscription(false).catch(function() {});
        }
      }).catch(function() {});
    }
    window.addEventListener('beforeinstallprompt', function(event) {
      // Not calling preventDefault() leaves installing to the browser's own prompt
    });
    window.addEventListener('appinstalled', function() {
      _bcInstallPrompt = null;
      removeInstallButton();
      renderPushButton();
    });
    renderInstallButton();
    renderPushButton();
  }

  // Pages that should show the full app nav
  var APP_PAGES = ['website', '/', '', 'products', 'services', 'housing', 'events', 'orders', 'ai-assistant', 'tenant.html', 'tenant-dashboard', 'tenant-portal', 'landlord-dashboard', 'seller-dashboard', 'settings', 'payrent'];

  function buildHeader() {
    var page = currentPage();
    var isAppPage = APP_PAGES.indexOf(page) !== -1;

    var header = document.createElement('header');
    header.id = 'bc-header';
    if (page === 'payrent') {
      header.className = 'bc-payrent-header';
      document.body.classList.add('bc-payrent-page');
    }
    var inner = document.createElement('div');
    inner.className = 'bc-inner';

    var leftGroup = document.createElement('div');
    leftGroup.className = 'bc-left';

    var brand = document.createElement('a');
    brand.className = 'bc-brand';
    brand.href = '/';
    brand.innerHTML = '<img class="bc-brand-img" src="/bconnect-badge-nobg.png" alt="BConnect" onerror="this.src=\'/bconnect-badge-nobg.png\'"><span class="bc-brand-name">BConnect</span>';
    leftGroup.appendChild(brand);

    if (isAppPage) {
      var burger = document.createElement('button');
      burger.className = 'bc-burger';
      burger.setAttribute('aria-label', 'Toggle navigation');
      burger.textContent = '\u2630';
      burger.addEventListener('click', function () { header.classList.toggle('bc-open'); });
      leftGroup.appendChild(burger);

      var nav = document.createElement('nav');
      nav.className = 'bc-nav';
      NAV_LINKS.forEach(function (link) {
        var a = document.createElement('a');
        a.href = link.href;
        a.textContent = link.label;
        var matches = link.match || [link.href];
        if (matches.indexOf(page) !== -1) a.className = 'active';
        if (link.isAdmin) {
          var storedAdmin = {};
          try { storedAdmin = JSON.parse(localStorage.getItem('user') || localStorage.getItem('userProfile') || '{}'); } catch (_) {}
          if (String(storedAdmin.role || '').toLowerCase() !== 'admin') return;
          a.href = '/admin';
          a.style.cssText = 'background:#1e3a8a;color:#fff!important;font-weight:700;border-radius:10px;padding:8px 14px;';
        }
        if (link.isLandlord) {
          var storedUser = {};
          try { storedUser = JSON.parse(localStorage.getItem('user') || '{}'); } catch (_) {}
          var canAccessLandlord = !!localStorage.getItem('landlordToken') || ['landlord', 'admin'].includes(String(storedUser.role || '').toLowerCase());
          if (!canAccessLandlord && page !== 'landlord-dashboard') return;
          a.href = '#';
          a.addEventListener('click', function(e) {
            e.preventDefault();
            var lt = localStorage.getItem('landlordToken');
            var dest = (lt || canAccessLandlord) ? 'landlord-dashboard' : 'login';
            if (typeof window.__bcShellNavigate === 'function') {
              window.__bcShellNavigate(dest);
            } else {
              window.location.href = dest;
            }
          });
        }
        nav.appendChild(a);
      });
      leftGroup.appendChild(nav);
      inner.appendChild(leftGroup);

      var rightGroup = document.createElement('div');
      rightGroup.className = 'bc-right';

      // Notification bell — only visible when logged in
      var rawTok = localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('landlordToken');
      var token = null;
      if (rawTok) {
        try {
          var parts = rawTok.split('.');
          if (parts.length === 3) {
            var payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
            if (!payload.exp || payload.exp * 1000 > Date.now()) {
              token = rawTok;
            } else {
              // Expired — clear stale auth data immediately
              ['token','authToken','auth_token','userId','user','userProfile',
               'landlordToken','landlordId','tenantToken','tenant_token','tenantId'].forEach(function(k) {
                try { localStorage.removeItem(k); } catch(e) {}
              });
            }
          } else {
            token = rawTok;
          }
        } catch(e) { token = rawTok; }
      }
      if (token) {
        var bellWrap = document.createElement('div');
        bellWrap.id = 'bc-notif-wrap';
        bellWrap.style.cssText = 'position:relative;display:inline-flex;align-items:center';

        var bellBtn = document.createElement('button');
        bellBtn.id = 'bc-notif-btn';
        bellBtn.setAttribute('aria-label', 'Notifications');
        bellBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
        bellBtn.setAttribute('style', 'position:relative;background:transparent;border:0;cursor:pointer;color:#475569;padding:6px;border-radius:10px;display:flex;align-items:center;transition:background .15s,color .15s');

        var bellBadge = document.createElement('span');
        bellBadge.id = 'bc-notif-badge';
        bellBadge.setAttribute('style', 'display:none;position:absolute;top:1px;right:1px;min-width:17px;height:17px;background:#ef4444;color:#fff;border-radius:99px;font-size:10px;font-weight:800;line-height:17px;text-align:center;padding:0 3px;border:2px solid #fff;box-sizing:border-box');
        bellBtn.appendChild(bellBadge);
        bellWrap.appendChild(bellBtn);

        var bellPanel = document.createElement('div');
        bellPanel.id = 'bc-notif-panel';
        bellPanel.setAttribute('style', 'display:none;position:absolute;top:calc(100% + 10px);right:0;width:340px;max-height:460px;background:#fff;border-radius:16px;box-shadow:0 12px 48px rgba(0,0,0,.18);border:1px solid #e5e7eb;z-index:9500;flex-direction:column;overflow:hidden;font-family:Inter,system-ui,sans-serif');

        var panelHead = document.createElement('div');
        panelHead.setAttribute('style', 'padding:14px 18px 10px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #f1f5f9;flex-shrink:0');
        panelHead.innerHTML = '<span style="font-weight:800;font-size:.95rem;color:#111827">Notifications</span>';

        var markAllBtn = document.createElement('button');
        markAllBtn.id = 'bc-notif-markall';
        markAllBtn.textContent = 'Mark all read';
        markAllBtn.setAttribute('style', 'background:none;border:0;color:#3b82f6;font-size:.78rem;font-weight:700;cursor:pointer;font-family:inherit;padding:2px 4px;border-radius:6px');
        panelHead.appendChild(markAllBtn);
        bellPanel.appendChild(panelHead);

        var notifList = document.createElement('div');
        notifList.id = 'bc-notif-list';
        notifList.setAttribute('style', 'overflow-y:auto;flex:1;max-height:360px');
        notifList.innerHTML = '<div style="padding:28px 18px;text-align:center;color:#9ca3af;font-size:.85rem">Loading...</div>';
        bellPanel.appendChild(notifList);

        bellWrap.appendChild(bellPanel);
        rightGroup.appendChild(bellWrap);

        var settingsBtn = document.createElement('button');
        settingsBtn.id = 'bc-settings-btn';
        settingsBtn.setAttribute('aria-label', 'Settings');
        settingsBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
        settingsBtn.setAttribute('style', 'background:transparent;border:0;cursor:pointer;color:#475569;padding:6px;border-radius:10px;display:flex;align-items:center;transition:background .15s,color .15s');
        settingsBtn.addEventListener('mouseenter', function() { this.style.background = '#f1f5f9'; this.style.color = '#1e293b'; });
        settingsBtn.addEventListener('mouseleave', function() { this.style.background = 'transparent'; this.style.color = '#475569'; });
        settingsBtn.addEventListener('click', function() {
          if (typeof window.__bcShellNavigate === 'function') {
            window.__bcShellNavigate('/settings');
          } else {
            window.location.href = '/settings';
          }
        });
        rightGroup.appendChild(settingsBtn);
      }

      // Auth buttons — always rendered synchronously, hidden only when logged in
      var authBtns = document.createElement('div');
      authBtns.id = 'bc-auth-btns';
      authBtns.setAttribute('style',
        'display:' + (token ? 'none' : 'inline-flex') + ';' +
        'align-items:center;gap:8px'
      );

      var registerBtn = document.createElement('a');
      registerBtn.id = 'bc-register-btn';
      registerBtn.href = 'login#signup';
      registerBtn.setAttribute('style',
        'display:inline-flex;align-items:center;gap:6px;' +
        'padding:9px 18px;border-radius:10px;' +
        'background:transparent;color:#1e3a8a;' +
        'font-size:.9rem;font-weight:700;' +
        'text-decoration:none;white-space:nowrap;' +
        'font-family:Inter,system-ui,sans-serif;' +
        'border:2px solid #1e3a8a;' +
        'transition:background .2s,color .2s'
      );
      registerBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>' +
        '<circle cx="9" cy="7" r="4"/>' +
        '<line x1="19" y1="8" x2="19" y2="14"/>' +
        '<line x1="22" y1="11" x2="16" y2="11"/></svg>' +
        'Register';
      registerBtn.addEventListener('mouseenter', function() { this.style.background = '#1e3a8a'; this.style.color = '#fff'; });
      registerBtn.addEventListener('mouseleave', function() { this.style.background = 'transparent'; this.style.color = '#1e3a8a'; });
      authBtns.appendChild(registerBtn);

      var signinBtn = document.createElement('a');
      signinBtn.id = 'bc-signin-btn';
      signinBtn.href = 'login';
      signinBtn.setAttribute('style',
        'display:inline-flex;align-items:center;gap:6px;' +
        'padding:9px 20px;border-radius:10px;' +
        'background:#1e3a8a;color:#fff;' +
        'font-size:.9rem;font-weight:700;' +
        'text-decoration:none;white-space:nowrap;' +
        'font-family:Inter,system-ui,sans-serif;' +
        'box-shadow:0 2px 8px rgba(30,58,138,.25);' +
        'transition:background .2s'
      );
      signinBtn.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>' +
        '<polyline points="10 17 15 12 10 7"/>' +
        '<line x1="15" y1="12" x2="3" y2="12"/></svg>' +
        'Sign In';
      signinBtn.addEventListener('mouseenter', function() { this.style.background = '#1e40af'; });
      signinBtn.addEventListener('mouseleave', function() { this.style.background = '#1e3a8a'; });
      authBtns.appendChild(signinBtn);

      rightGroup.appendChild(authBtns);

      // Profile avatar slot — replaced by profile-widget.js when logged in
      var profileSlot = document.createElement('div');
      profileSlot.id = 'bc-profile-slot';
      rightGroup.appendChild(profileSlot);

      inner.appendChild(rightGroup);
    } else {
      inner.appendChild(leftGroup);
    }

    header.appendChild(inner);
    return header;
  }

  function buildFooter() {
    var footer = document.createElement('footer');
    footer.id = 'bc-footer';
    footer.innerHTML =
      '<div class="bc-finner">' +
        '<div>' +
          '<h4>bConnect</h4>' +
          '<p>Products, services and rentals \u2014 all in one trusted Kenyan marketplace.</p>' +
        '</div>' +
        '<div>' +
          '<h4>Explore</h4>' +
          '<a href="/">Home</a>' +
          '<a href="products">Marketplace</a>' +
          '<a href="services">Services</a>' +
          '<a href="housing">Housing &amp; Rentals</a>' +
          '<a href="landlord-dashboard">For Landlords</a>' +
          '<a href="tenant-dashboard">For Tenants</a>' +
        '</div>' +
        '<div>' +
          '<h4>Company</h4>' +
          '<a href="about">About</a>' +
          '<a href="features">Features</a>' +
          '<a href="solutions">Solutions</a>' +
          '<a href="support">Support</a>' +
          '<a href="contact">Contact</a>' +
        '</div>' +
        '<div>' +
          '<h4>Reach us</h4>' +
          '<a href="https://wa.me/254118234849" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:6px">'+
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.528 5.855L.057 23.882a.5.5 0 0 0 .612.612l6.098-1.457A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.9a9.887 9.887 0 0 1-5.031-1.371l-.36-.214-3.724.89.908-3.63-.235-.374A9.9 9.9 0 0 1 2.1 12C2.1 6.534 6.534 2.1 12 2.1S21.9 6.534 21.9 12 17.466 21.9 12 21.9z"/></svg>' +
            'WhatsApp: +254 118 234 849' +
          '</a>' +
          '<a href="mailto:brayan@bconnect.com">Email: brayan@bconnect.com</a>' +
        '</div>' +
      '</div>' +
      '<div class="bc-bottom">' +
        '<span>\u00a9 ' + new Date().getFullYear() + ' bConnect. All rights reserved.</span>' +
        '<span>Built for Kenya \u2022 Powered by Replit</span>' +
      '</div>';
    return footer;
  }

  function injectStyle() {
    if (document.getElementById('bc-shared-style')) return;
    var st = document.createElement('style');
    st.id = 'bc-shared-style';
    st.textContent = STYLE;
    document.head.appendChild(st);
  }

  function removeExisting() {
    // Remove only legacy desktop headers. Do not remove sidebars, content
    // navigation, or mobile bottom navigation because those belong to the page.
    document.querySelectorAll('nav.navbar, nav.top-nav, header.topbar, #site-nav').forEach(function (n) {
      if (n.id !== 'bc-header' && n.parentNode) n.parentNode.removeChild(n);
    });
    var sels = [
      'header',
      'nav',
      'footer',
      '.topbar',
      '.top-bar',
      '.navbar',
      '.nav-bar',
      '.site-header',
      '.site-footer',
      '.page-header',
      '.page-footer',
      '.mobile-menu',
      '.hamburger-menu',
      '.menu-bar',
      '.main-menu',
      '.main-nav'
    ];
    sels.forEach(function (sel) {
      var nodes = document.querySelectorAll(sel);
      nodes.forEach(function (n) {
        if (!n) return;
        if (n.id === 'bc-header' || n.id === 'bc-footer') return;
        if (n.closest && (n.closest('#bc-header') || n.closest('#bc-footer'))) return;
        if (n.closest && (n.closest('.sidebar') || n.closest('aside'))) return;
        if (n.closest && (n.closest('main') || n.closest('.main') || n.closest('.dashboard-body') || n.closest('.content-area'))) return;
        n.parentNode && n.parentNode.removeChild(n);
      });
    });
  }

  function wrapBodyContent() {
    // Move existing body children into a wrapper so the page's own flex/grid
    // layout (e.g. login's left/right split) is preserved while we add a
    // full-width header above and footer below it.
    if (document.getElementById('bc-page-content')) return;
    var wrapper = document.createElement('div');
    wrapper.id = 'bc-page-content';
    // Try to copy the body's own display style onto the wrapper so layouts
    // that depend on body { display: flex/grid } keep working.
    try {
      var cs = window.getComputedStyle(document.body);
      var disp = cs.display;
      if (disp && disp !== 'block') {
        wrapper.style.display = disp;
        wrapper.style.flexDirection = cs.flexDirection;
        wrapper.style.flexWrap = cs.flexWrap;
        wrapper.style.justifyContent = cs.justifyContent;
        wrapper.style.alignItems = cs.alignItems;
        wrapper.style.gap = cs.gap;
      }
    } catch (e) {}
    while (document.body.firstChild) {
      wrapper.appendChild(document.body.firstChild);
    }
    document.body.appendChild(wrapper);
    // Reset body so header/footer/wrapper stack vertically.
    document.body.style.display = 'block';
    document.body.style.margin = '0';
  }

  //  User Avatar in Nav 
  var AVATAR_STYLE =
    '#bc-user-avatar{display:flex;align-items:center;gap:8px;cursor:pointer;text-decoration:none;padding:4px 10px;border-radius:10px;transition:background .15s}' +
    '#bc-user-avatar:hover{background:#dbeafe}' +
    '#bc-avatar-img{width:32px;height:32px;border-radius:50%;object-fit:cover;border:2px solid #3b82f6}' +
    '#bc-avatar-initials{width:32px;height:32px;border-radius:50%;background:#1e3a8a;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px;flex-shrink:0}' +
    '#bc-avatar-name{font-weight:700;font-size:.88rem;color:#1e3a8a;max-width:100px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '@media(max-width:880px){#bc-avatar-name{display:none}}';

  function injectAvatarStyle() {
    if (document.getElementById('bc-avatar-style')) return;
    var st = document.createElement('style');
    st.id = 'bc-avatar-style';
    st.textContent = AVATAR_STYLE;
    document.head.appendChild(st);
  }

  function getAuthToken() {
    try {
      return localStorage.getItem('token') ||
             localStorage.getItem('authToken') ||
             localStorage.getItem('auth_token') ||
             localStorage.getItem('tenantToken') ||
             localStorage.getItem('landlordToken') ||
             sessionStorage.getItem('auth_token') ||
             null;
    } catch(e) { return null; }
  }

  function buildAvatarEl(profile) {
    var a = document.createElement('a');
    a.id = 'bc-user-avatar';
    a.href = 'website';
    a.title = 'My Profile';

    var avatarEl;
    if (profile && profile.avatar_url) {
      avatarEl = document.createElement('img');
      avatarEl.id = 'bc-avatar-img';
      avatarEl.src = profile.avatar_url;
      avatarEl.alt = profile.name || 'Me';
      avatarEl.onerror = function() {
        var init = document.createElement('div');
        init.id = 'bc-avatar-initials';
        init.textContent = (profile.name || 'U')[0].toUpperCase();
        a.replaceChild(init, avatarEl);
      };
    } else {
      avatarEl = document.createElement('div');
      avatarEl.id = 'bc-avatar-initials';
      avatarEl.textContent = profile ? (profile.name || profile.full_name || 'U')[0].toUpperCase() : '';
    }
    a.appendChild(avatarEl);

    if (profile && (profile.name || profile.full_name)) {
      var nameEl = document.createElement('span');
      nameEl.id = 'bc-avatar-name';
      nameEl.textContent = (profile.name || profile.full_name).split(' ')[0];
      a.appendChild(nameEl);
    }
    return a;
  }

  function updateAdminLink(profile) {
    var stored = {};
    try { stored = JSON.parse(localStorage.getItem('user') || localStorage.getItem('userProfile') || '{}'); } catch (_) {}
    var isAdmin = String((profile && profile.role) || stored.role || '').toLowerCase() === 'admin';
    document.querySelectorAll('#bc-admin-link').forEach(function(link) { link.style.display = isAdmin ? 'inline-flex' : 'none'; });
  }
  var PROFILE_CACHE_KEY = 'bc-profile-cache-v1';
  var PROFILE_CACHE_TTL = 5 * 60 * 1000;
  function isSafeAvatarUrl(url) {
    if (!url || typeof url !== 'string') return false;
    var trimmed = url.trim();
    if (!trimmed) return false;
    if (/^\/api\/files\/[a-f0-9]{24}$/i.test(trimmed)) return true;
    try {
      var parsed = new URL(trimmed, window.location.origin);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_) { return false; }
  }
  function persistProfileLocal(profile) {
    if (!profile) return;
    try { localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify({ profile: profile, savedAt: Date.now() })); } catch (_) {}
    try {
      var existing = JSON.parse(localStorage.getItem('user') || '{}');
      var merged = Object.assign({}, existing, {
        name: profile.name || profile.full_name || existing.name,
        email: profile.email || existing.email,
        phone: profile.phone !== undefined ? profile.phone : existing.phone,
        role: profile.role || existing.role,
        avatar_url: profile.avatar_url !== undefined ? profile.avatar_url : existing.avatar_url
      });
      localStorage.setItem('user', JSON.stringify(merged));
      localStorage.setItem('userProfile', JSON.stringify({
        name: merged.name || '',
        email: merged.email || '',
        role: merged.role || '',
        avatar_url: merged.avatar_url || ''
      }));
      if (profile.avatar_url !== undefined) {
        if (profile.avatar_url) localStorage.setItem('landlordAvatar', profile.avatar_url);
        else localStorage.removeItem('landlordAvatar');
      }
    } catch (_) {}
  }
  function updateHeaderAvatarEl(profile) {
    var wrap = document.getElementById('bc-user-avatar');
    if (!wrap || !profile) return;
    var cur = wrap.querySelector('#bc-avatar-img, #bc-avatar-initials');
    var name = profile.name || profile.full_name || 'U';
    var nextEl;
    if (isSafeAvatarUrl(profile.avatar_url)) {
      nextEl = document.createElement('img');
      nextEl.id = 'bc-avatar-img';
      nextEl.src = profile.avatar_url;
      nextEl.alt = name;
      nextEl.onerror = function() {
        var init = document.createElement('div');
        init.id = 'bc-avatar-initials';
        init.textContent = name.charAt(0).toUpperCase();
        if (nextEl.parentNode === wrap) wrap.replaceChild(init, nextEl);
      };
    } else {
      nextEl = document.createElement('div');
      nextEl.id = 'bc-avatar-initials';
      nextEl.textContent = name.charAt(0).toUpperCase();
    }
    if (cur) wrap.replaceChild(nextEl, cur);
    else wrap.insertBefore(nextEl, wrap.firstChild);
    var nameEl = wrap.querySelector('#bc-avatar-name');
    if (nameEl && (profile.name || profile.full_name)) {
      nameEl.textContent = (profile.name || profile.full_name).split(' ')[0];
    }
  }
  function applyProfile(profile) {
    if (!profile) return;
    window.__bcProfileCache = profile;
    updateAdminLink(profile);
    if (profile.role === 'seller') {
      var nav = document.querySelector('#bc-header nav.bc-nav');
      if (nav && !document.getElementById('bc-seller-dash-link')) {
        var dashLink = document.createElement('a');
        dashLink.id = 'bc-seller-dash-link';
        dashLink.href = 'seller-dashboard';
        dashLink.textContent = 'My Dashboard';
        dashLink.style.cssText = 'background:#00e676;color:#0a0f1e!important;font-weight:700;border-radius:10px;padding:8px 14px;';
        nav.appendChild(dashLink);
      }
    }
    updateHeaderAvatarEl(profile);
    var safeAv = isSafeAvatarUrl(profile.avatar_url) ? profile.avatar_url : '';
    document.querySelectorAll('[data-user-avatar]').forEach(function(el) {
      if (safeAv) { el.src = safeAv; el.style.display = ''; }
      else { el.removeAttribute('src'); el.style.display = 'none'; }
    });
    document.querySelectorAll('[data-user-name]').forEach(function(el) {
      el.textContent = profile.name || profile.full_name || '';
    });
    document.querySelectorAll('[data-user-initials]').forEach(function(el) {
      el.textContent = (profile.name || profile.full_name || 'U')[0].toUpperCase();
    });
    if (typeof window.bConnectProfileWidgetUpdate === 'function') {
      window.bConnectProfileWidgetUpdate(profile);
    }
  }
  function loadUserAvatar(forceOrProfile) {
    if (forceOrProfile && typeof forceOrProfile === 'object') {
      persistProfileLocal(forceOrProfile);
      applyProfile(forceOrProfile);
      return;
    }
    var forceRefresh = forceOrProfile === true;
    var token = getAuthToken();
    if (!token) { updateAdminLink(null); return; }
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(PROFILE_CACHE_KEY) || 'null'); } catch (_) {}
    if (cached && cached.profile) {
      applyProfile(cached.profile);
      if (!forceRefresh && cached.savedAt && Date.now() - cached.savedAt < PROFILE_CACHE_TTL) return;
    }
    function fetchOwnProfile() {
      fetch('/api/profile', {
        headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' }
      })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(data) {
        if (!data || !data.profile) return;
        persistProfileLocal(data.profile);
        applyProfile(data.profile);
      })
      .catch(function() {});
    }
    if (!forceRefresh) {
      var profileHomeSrc = window._homeSecondaryPromise || window._homeDataPromise;
      if (profileHomeSrc) {
        profileHomeSrc.then(function(home) {
          if (home && home.viewer && home.viewer.profile) {
            persistProfileLocal(home.viewer.profile);
            applyProfile(home.viewer.profile);
            return;
          }
          fetchOwnProfile();
        }).catch(fetchOwnProfile);
        return;
      }
    }
    fetchOwnProfile();
  }

  window.addEventListener('message', function(e) {
    if (e.origin !== window.location.origin || !e.data || e.data.type !== 'bc:profile-updated' || !e.data.profile) return;
    window.__bcProfileCache = e.data.profile;
    applyProfile(e.data.profile);
  });
  window.addEventListener('storage', function(e) {
    if (e.key === PROFILE_CACHE_KEY && e.newValue) {
      try {
        var parsed = JSON.parse(e.newValue);
        if (parsed && parsed.profile) applyProfile(parsed.profile);
      } catch (_) {}
    } else if ((e.key === 'user' || e.key === 'userProfile') && e.newValue) {
      try {
        var u = JSON.parse(e.newValue);
        if (u && typeof u === 'object') applyProfile(u);
      } catch (_) {}
    }
  });

  // Expose global refresh so profile page can call it after saving
  window.bConnectRefreshAvatar = function(nextProfile) {
    loadUserAvatar(nextProfile && typeof nextProfile === 'object' ? nextProfile : true);
  };


  var BOTTOM_NAV_ITEMS = [
    {
      href: 'website',
      label: 'Home',
      match: ['website', '/', ''],
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'
    },
    {
      href: 'products',
      label: 'Market',
      match: ['products'],
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>'
    },
    {
      href: 'services',
      label: 'Services',
      match: ['services'],
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>'
    },
    {
      href: 'housing',
      label: 'Housing',
      match: ['housing', 'tenant.html', 'tenant-dashboard', 'tenant-portal', 'landlord-dashboard'],
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>'
    },
    {
      href: 'events',
      label: 'Events',
      match: ['events'],
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      moreOnly: true
    }
  ];

  var MORE_ITEMS = [
    { href: 'events',          label: 'Events & Tickets',  icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
    { href: 'orders',          label: 'My Orders',         icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1" ry="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>' },
    { href: 'cart',            label: 'My Cart',           icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' },
    { href: 'seller-dashboard',label: 'Sell / My Listings',icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>' },
    { href: 'payrent',         label: 'Pay Rent',          icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
    { href: 'ai-assistant',    label: 'AI Assistant',      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
    { href: 'tenant-dashboard',label: 'Tenant Dashboard',  icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
    { href: 'landlord-dashboard', label: 'Landlord Dashboard', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>' },
    { href: 'support',         label: 'Support',           icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' },
    { href: 'contact',         label: 'Contact Us',        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.84a16 16 0 0 0 8.25 8.25l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' }
  ];

  var BOTTOM_NAV_STYLE =
    /* ── Nav shell: frosted glass with gradient top border ── */
    '#bc-bottom-nav{display:none;position:fixed;bottom:0;left:0;right:0;z-index:9100;' +
      'background:rgba(255,255,255,.92);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);' +
      'border-top:2px solid transparent;' +
      'background-clip:padding-box;' +
      'box-shadow:0 -6px 32px rgba(15,41,114,.12),0 -1px 0 rgba(30,58,138,.15);' +
      'padding-bottom:env(safe-area-inset-bottom,0)}' +
    /* gradient accent line across top */
    '#bc-bottom-nav::before{content:"";position:absolute;top:-2px;left:0;right:0;height:2px;' +
      'background:#1e3a8a;border-radius:0}' +
    '#bc-bottom-nav ul{display:flex;margin:0;padding:0 4px;list-style:none;height:56px}' +
    '#bc-bottom-nav ul li{flex:1;display:flex}' +

    /* ── Tap targets ── */
    '#bc-bottom-nav ul li a,#bc-bottom-nav ul li button.bc-more-btn{' +
      'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;' +
      'color:#94a3b8;text-decoration:none;font-family:Inter,system-ui,-apple-system,sans-serif;' +
      'font-size:.6rem;font-weight:700;letter-spacing:.02em;text-transform:uppercase;' +
      'transition:color .2s,transform .15s;-webkit-tap-highlight-color:transparent;' +
      'padding:4px 2px;background:none;border:none;cursor:pointer;width:100%;position:relative}' +

    /* ── Icon wrapper (pill shown when active) ── */
    '#bc-bottom-nav ul li a .bc-nav-icon,#bc-bottom-nav ul li button.bc-more-btn .bc-nav-icon{' +
      'display:flex;align-items:center;justify-content:center;' +
      'width:36px;height:22px;border-radius:11px;' +
      'transition:background .2s,box-shadow .2s;margin-bottom:1px}' +

    '#bc-bottom-nav ul li a svg,#bc-bottom-nav ul li button.bc-more-btn svg{' +
      'transition:stroke .2s,transform .2s;flex-shrink:0}' +

    /* ── Hover ── */
    '#bc-bottom-nav ul li a:hover,#bc-bottom-nav ul li button.bc-more-btn:hover{color:#6366f1}' +
    '#bc-bottom-nav ul li a:hover .bc-nav-icon,#bc-bottom-nav ul li button.bc-more-btn:hover .bc-nav-icon{background:rgba(30,58,138,.1)}' +
    '#bc-bottom-nav ul li a:hover svg,#bc-bottom-nav ul li button.bc-more-btn:hover svg{stroke:#6366f1;transform:translateY(-1px)}' +

    /* ── Active: gradient pill + colored icon + brighter label ── */
    '#bc-bottom-nav ul li a.active,#bc-bottom-nav ul li button.bc-more-btn.active{color:#4f46e5}' +
    '#bc-bottom-nav ul li a.active .bc-nav-icon,#bc-bottom-nav ul li button.bc-more-btn.active .bc-nav-icon{' +
      'background:#1e3a8a;' +
      'box-shadow:0 4px 12px rgba(30,58,138,.35)}' +
    '#bc-bottom-nav ul li a.active svg,#bc-bottom-nav ul li button.bc-more-btn.active svg{stroke:#fff}' +

    /* ── More overlay + drawer ── */
    '#bc-more-overlay{display:none;position:fixed;inset:0;z-index:9150;background:rgba(15,23,42,.5);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}' +
    '#bc-more-overlay.open{display:block}' +
    '#bc-more-drawer{position:fixed;bottom:0;left:0;right:0;z-index:9200;' +
      'background:#fff;border-radius:24px 24px 0 0;' +
      'padding:0 0 env(safe-area-inset-bottom,20px);' +
      'transform:translateY(100%);transition:transform .35s cubic-bezier(.32,1,.23,1);' +
      'max-height:82vh;overflow-y:auto;' +
      'box-shadow:0 -16px 64px rgba(15,23,42,.2)}' +
    '#bc-more-drawer.open{transform:translateY(0)}' +
    '#bc-more-handle{width:44px;height:5px;background:linear-gradient(90deg,#6366f1,#3b82f6);border-radius:99px;margin:14px auto 6px;opacity:.5}' +
    '#bc-more-title{font-family:Inter,system-ui,sans-serif;font-size:.72rem;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:.1em;padding:2px 20px 14px}' +
    '#bc-more-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 16px 24px}' +

    /* ── More grid items ── */
    '.bc-more-item{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:16px 8px 14px;border-radius:18px;' +
      'background:linear-gradient(145deg,#f8fafc,#f1f5f9);' +
      'text-decoration:none;color:#334155;font-family:Inter,system-ui,sans-serif;' +
      'font-size:.68rem;font-weight:700;text-align:center;' +
      '-webkit-tap-highlight-color:transparent;transition:all .18s cubic-bezier(.34,1.56,.64,1);' +
      'border:1.5px solid rgba(30,58,138,.1);box-shadow:0 2px 8px rgba(15,23,42,.06)}' +
    '.bc-more-item:hover,.bc-more-item:active{' +
      'background:#dbeafe;color:#1e3a8a;' +
      'border-color:#60a5fa;box-shadow:0 6px 20px rgba(30,58,138,.2);transform:translateY(-2px) scale(1.03)}' +
    '.bc-more-item .bc-more-icon{width:44px;height:44px;border-radius:14px;' +
      'background:linear-gradient(135deg,#f0f4ff,#e8edff);' +
      'display:flex;align-items:center;justify-content:center;' +
      'box-shadow:0 2px 8px rgba(30,58,138,.12);transition:all .18s}' +
    '.bc-more-item:hover .bc-more-icon,.bc-more-item:active .bc-more-icon{' +
      'background:#1e3a8a;box-shadow:0 4px 14px rgba(30,58,138,.35)}' +
    '.bc-more-item svg{flex-shrink:0;stroke:#6366f1;transition:stroke .18s}' +
    '.bc-more-item:hover svg,.bc-more-item:active svg{stroke:#fff}' +

    '@media(max-width:640px){#bc-bottom-nav{display:block}body{padding-bottom:calc(56px + env(safe-area-inset-bottom,0px))!important}}' +
    '@media(max-width:640px){#bc-ai-fab{bottom:78px!important;right:14px!important}}' +
    '@media(max-width:480px){#bc-chat-panel{bottom:142px!important}}';

  function buildBottomNav() {
    if (document.getElementById('bc-bottom-nav')) return;

    var token = localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('landlordToken');
    if (!token) return;

    var page = currentPage();
    if (page === 'payrent') return;
    // Portal dashboards already provide their own mobile navigation bars.
    // Do not stack the global bar on top of those controls.
    if (['tenant-dashboard','landlord-dashboard'].indexOf(page) !== -1) return;

    var styleEl = document.createElement('style');
    styleEl.id = 'bc-bottom-nav-style';
    styleEl.textContent = BOTTOM_NAV_STYLE;
    document.head.appendChild(styleEl);

    var nav = document.createElement('nav');
    nav.id = 'bc-bottom-nav';
    nav.setAttribute('aria-label', 'Main navigation');

    var ul = document.createElement('ul');

    BOTTOM_NAV_ITEMS.filter(function(i) { return !i.moreOnly; }).forEach(function (item) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = item.href;
      var matches = item.match || [item.href];
      if (matches.indexOf(page) !== -1) a.className = 'active';
      a.innerHTML = '<span class="bc-nav-icon">' + item.icon + '</span><span>' + item.label + '</span>';
      li.appendChild(a);
      ul.appendChild(li);
    });

    var moreLi = document.createElement('li');
    var moreBtn = document.createElement('button');
    moreBtn.className = 'bc-more-btn';
    var morePages = MORE_ITEMS.map(function(i) { return i.href; });
    if (morePages.indexOf(page) !== -1) moreBtn.classList.add('active');
    moreBtn.innerHTML =
      '<span class="bc-nav-icon"><svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg></span>' +
      '<span>More</span>';
    moreLi.appendChild(moreBtn);
    ul.appendChild(moreLi);

    nav.appendChild(ul);
    document.body.appendChild(nav);

    var overlay = document.createElement('div');
    overlay.id = 'bc-more-overlay';
    document.body.appendChild(overlay);

    var drawer = document.createElement('div');
    drawer.id = 'bc-more-drawer';
    drawer.innerHTML = '<div id="bc-more-handle"></div><div id="bc-more-title">More options</div><div id="bc-more-grid"></div>';
    document.body.appendChild(drawer);

    var grid = drawer.querySelector('#bc-more-grid');
    MORE_ITEMS.forEach(function(item) {
      var a = document.createElement('a');
      a.className = 'bc-more-item';
      a.href = item.href;
      a.innerHTML = '<span class="bc-more-icon">' + item.icon + '</span><span>' + item.label + '</span>';
      grid.appendChild(a);
    });

    function openDrawer() {
      overlay.classList.add('open');
      drawer.classList.add('open');
    }
    function closeDrawer() {
      overlay.classList.remove('open');
      drawer.classList.remove('open');
    }

    moreBtn.addEventListener('click', function() {
      drawer.classList.contains('open') ? closeDrawer() : openDrawer();
    });
    overlay.addEventListener('click', closeDrawer);
  }

  // ---- Notification system ----
  var NOTIF_ICONS = {
    order:   '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    sale:    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    housing: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    message: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    default: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  };

  function timeAgo(dateStr) {
    var diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff/60) + 'm ago';
    if (diff < 86400) return Math.floor(diff/3600) + 'h ago';
    return Math.floor(diff/86400) + 'd ago';
  }

  function renderNotifications(notifications) {
    var list = document.getElementById('bc-notif-list');
    if (!list) return;
    if (!notifications || notifications.length === 0) {
      list.innerHTML = '<div style="padding:28px 18px;text-align:center;color:#9ca3af;font-size:.85rem;line-height:1.6">No notifications yet.<br>You\'ll see order updates, sales, and more here.</div>';
      return;
    }
    list.innerHTML = '';
    notifications.forEach(function(n) {
      var item = document.createElement('div');
      item.setAttribute('data-notif-id', n.id);
      item.setAttribute('style',
        'display:flex;gap:12px;align-items:flex-start;padding:13px 18px;cursor:pointer;border-bottom:1px solid #f8fafc;transition:background .12s;' +
        (n.is_read ? 'background:#fff' : 'background:#eff6ff')
      );
      item.onmouseover = function() { item.style.background = n.is_read ? '#f8fafc' : '#dbeafe'; };
      item.onmouseout  = function() { item.style.background = n.is_read ? '#fff' : '#eff6ff'; };

      var iconBox = document.createElement('div');
      iconBox.setAttribute('style', 'width:34px;height:34px;border-radius:10px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px');
      iconBox.innerHTML = NOTIF_ICONS[n.type] || NOTIF_ICONS['default'];

      var body = document.createElement('div');
      body.setAttribute('style', 'flex:1;min-width:0');
      body.innerHTML =
        '<div style="font-weight:' + (n.is_read ? '600' : '800') + ';font-size:.84rem;color:#111827;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (n.title || '') + '</div>' +
        '<div style="font-size:.78rem;color:#6b7280;line-height:1.45;margin-bottom:4px">' + (n.message || '') + '</div>' +
        '<div style="font-size:.72rem;color:#9ca3af">' + timeAgo(n.created_at) + '</div>';

      if (!n.is_read) {
        var dot = document.createElement('div');
        dot.setAttribute('style', 'width:8px;height:8px;background:#3b82f6;border-radius:50%;flex-shrink:0;margin-top:6px');
        item.appendChild(iconBox);
        item.appendChild(body);
        item.appendChild(dot);
      } else {
        item.appendChild(iconBox);
        item.appendChild(body);
      }

      item.addEventListener('click', function() {
        if (!n.is_read) {
          var authTok = localStorage.getItem('auth_token') || localStorage.getItem('authToken') || localStorage.getItem('token') || localStorage.getItem('landlordToken');
          fetch('/api/notifications/' + n.id + '/read', {
            method: 'PUT',
            headers: { 'Authorization': 'Bearer ' + authTok, 'Content-Type': 'application/json' }
          }).catch(function(){});
          n.is_read = true;
          item.style.background = '#fff';
          var d = item.querySelector('[style*="8px;height:8px"]');
          if (d) d.remove();
          var bodyTitle = item.querySelector('div > div');
          if (bodyTitle) bodyTitle.style.fontWeight = '600';
          // Decrement badge
          var badge = document.getElementById('bc-notif-badge');
          if (badge) {
            var cur = parseInt(badge.textContent, 10) || 0;
            var next = Math.max(0, cur - 1);
            badge.textContent = next > 99 ? '99+' : String(next);
            badge.style.display = next > 0 ? 'block' : 'none';
          }
        }
      });
      list.appendChild(item);
    });
  }

  function applyNotificationsPayload(data) {
    if (!data) return;
    var badge = document.getElementById('bc-notif-badge');
    if (badge) {
      var count = data.unread_count || 0;
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.style.display = count > 0 ? 'block' : 'none';
    }
    window._bcNotifications = data.notifications || [];
    var panel = document.getElementById('bc-notif-panel');
    if (panel && panel.style.display === 'flex') {
      renderNotifications(window._bcNotifications);
    }
  }

  function fetchNotifications(silent) {
    var authTok = localStorage.getItem('auth_token') || localStorage.getItem('authToken') || localStorage.getItem('token') || localStorage.getItem('landlordToken');
    if (!authTok) return;
    var notifHomeSrc = window._homeSecondaryPromise || window._homeDataPromise;
    if (silent && notifHomeSrc && !window._bcHomeNotifHydrated) {
      window._bcHomeNotifHydrated = true;
      notifHomeSrc.then(function(home) {
        if (home && home.viewer && Array.isArray(home.viewer.notifications)) {
          applyNotificationsPayload(home.viewer);
          return;
        }
        fetchNotifications(false);
      }).catch(function() { fetchNotifications(false); });
      return;
    }
    fetch('/api/notifications', {
      headers: { 'Authorization': 'Bearer ' + authTok, 'Content-Type': 'application/json' }
    })
    .then(function(r) { return r.ok ? r.json() : null; })
    .then(function(data) {
      if (!data || !data.success) return;
      applyNotificationsPayload(data);
    })
    .catch(function(){});
  }

  function initNotifications() {
    var bellBtn = document.getElementById('bc-notif-btn');
    var bellPanel = document.getElementById('bc-notif-panel');
    var markAllBtn = document.getElementById('bc-notif-markall');
    if (!bellBtn || !bellPanel) return;

    // Toggle panel
    bellBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var isOpen = bellPanel.style.display === 'flex';
      if (isOpen) {
        bellPanel.style.display = 'none';
      } else {
        bellPanel.style.display = 'flex';
        renderNotifications(window._bcNotifications || null);
        fetchNotifications(false);
      }
    });

    // Close on outside click
    document.addEventListener('click', function(e) {
      var wrap = document.getElementById('bc-notif-wrap');
      if (wrap && !wrap.contains(e.target)) {
        bellPanel.style.display = 'none';
      }
    });

    // Mark all read
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        var authTok = localStorage.getItem('auth_token') || localStorage.getItem('authToken') || localStorage.getItem('token') || localStorage.getItem('landlordToken');
        fetch('/api/notifications/mark-all-read', {
          method: 'PUT',
          headers: { 'Authorization': 'Bearer ' + authTok, 'Content-Type': 'application/json' }
        })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function() {
          var badge = document.getElementById('bc-notif-badge');
          if (badge) { badge.textContent = '0'; badge.style.display = 'none'; }
          if (window._bcNotifications) {
            window._bcNotifications.forEach(function(n) { n.is_read = true; });
            renderNotifications(window._bcNotifications);
          }
        })
        .catch(function(){});
      });
    }

    // Initial fetch + poll every 30s
    fetchNotifications(true);
    setInterval(function() { fetchNotifications(true); }, 30000);
  }

  function initNavigationPrefetch() {
    var prefetched = {};
    document.querySelectorAll('a[href]').forEach(function(link) {
      link.addEventListener('pointerenter', function() {
        var href = link.href;
        if (!href || prefetched[href]) return;
        var url;
        try { url = new URL(href, location.href); } catch (_) { return; }
        if (url.origin !== location.origin || url.pathname === location.pathname || url.pathname.indexOf('/api/') === 0 || url.hash) return;
        prefetched[href] = true;
        var hint = document.createElement('link');
        hint.rel = 'prefetch'; hint.as = 'document'; hint.href = href;
        document.head.appendChild(hint);
      }, { passive: true });
    });
  }

  // Provide a consistent back control on every page, including custom-shell
  // pages such as admin. Use browser history when possible and keep a safe
  // home-page fallback for direct entries with no previous page.
  function initBackButton() {
    if (!document.body || document.getElementById('bc-back-btn')) return;
    if (!document.getElementById('bc-back-style')) {
      var style = document.createElement('style');
      style.id = 'bc-back-style';
      style.textContent =
        '#bc-back-btn{position:static;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#1e3a8a;font:700 13px Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(15,23,42,.1);cursor:pointer;white-space:nowrap;transition:background .15s,box-shadow .15s,transform .15s}' +
        '#bc-back-btn:hover{background:#eff6ff;box-shadow:0 6px 18px rgba(15,23,42,.16);transform:translateY(-1px)}' +
        '#bc-back-btn:active{transform:translateY(0)}' +
        '#bc-back-btn svg{width:16px;height:16px;flex:0 0 auto}' +
        '#bc-header .bc-left{gap:10px;align-items:center}' +
        '#bc-header #bc-back-btn{margin:0}' +
        'body.admin-page #adminSidebar .sidebar-logo #bc-back-btn{width:100%;margin:0 0 14px;justify-content:flex-start;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25);color:#fff;box-shadow:none}' +
        'body.admin-page #adminSidebar .sidebar-logo #bc-back-btn:hover{background:rgba(255,255,255,.18);color:#fff}' +
        '@media(max-width:640px){#bc-header .bc-left{gap:7px;min-width:0}#bc-header #bc-back-btn{padding:7px 9px}#bc-header #bc-back-btn span{display:none}body.admin-page #adminSidebar .sidebar-logo #bc-back-btn span{display:inline}}';
      document.head.appendChild(style);
    }
    var button = document.createElement('button');
    button.id = 'bc-back-btn';
    button.type = 'button';
    button.setAttribute('aria-label', 'Go back');
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>Back</span>';
    button.addEventListener('click', function () {
      if (window.history.length > 1) window.history.back();
      else window.location.href = '/';
    });
    var headerLeft = document.querySelector('#bc-header .bc-left');
    var adminLogo = document.querySelector('#adminSidebar .sidebar-logo');
    if (headerLeft) {
      headerLeft.insertBefore(button, headerLeft.firstChild);
    } else if (adminLogo) {
      adminLogo.insertBefore(button, adminLogo.firstChild);
    } else {
      // Keep the control available on unusual legacy pages with no nav shell.
      button.style.position = 'fixed';
      button.style.top = '16px';
      button.style.left = '16px';
      button.style.zIndex = '8990';
      document.body.appendChild(button);
    }
  }

  // ── Modal swipe gestures ───────────────────────────────────────────────────
  function initModalSwipes() {
    if (document.getElementById('bc-modal-swipe-style')) return;

    var st = document.createElement('style');
    st.id = 'bc-modal-swipe-style';
    st.textContent =
      '@media(max-width:640px){' +
        '.modal-box::before{content:"";display:block;width:44px;height:5px;background:#d1d5db;border-radius:99px;margin:10px auto 4px;flex-shrink:0}' +
        '.modal-close{display:none!important}' +
        '.bc-modal-back{display:flex!important}' +
        '.modal-images,.modal-img-col{position:relative;overflow:hidden;touch-action:pan-y}' +
        '.bc-img-swipe-dots{display:flex;justify-content:center;gap:6px;margin-top:8px}' +
        '.bc-img-swipe-dot{width:7px;height:7px;border-radius:50%;background:rgba(0,0,0,.18);transition:background .2s,transform .2s;cursor:pointer}' +
        '.bc-img-swipe-dot.active{background:#3b82f6;transform:scale(1.25)}' +
      '}' +
      '.bc-modal-back{display:none;align-items:center;gap:8px;width:100%;padding:10px 16px 6px;background:transparent;border:none;border-bottom:1px solid #f1f5f9;cursor:pointer;font-family:Inter,system-ui,sans-serif;font-size:.92rem;font-weight:700;color:#374151;flex-shrink:0}' +
      '.bc-modal-back:active{background:#f9fafb}' +
      '.bc-modal-back svg{flex-shrink:0}';
    document.head.appendChild(st);

    var _swipeBox = null, _swipeBoxStartY = 0, _swipeDY = 0;
    var _swipeImg = null, _swipeImgStartX = 0, _swipeImgStartY = 0;

    document.addEventListener('touchstart', function(e) {
      var imgArea = e.target.closest('.modal-images,.modal-img-col');
      if (imgArea) {
        _swipeImg = imgArea;
        _swipeImgStartX = e.touches[0].clientX;
        _swipeImgStartY = e.touches[0].clientY;
      }

      var box = e.target.closest('.modal-box');
      if (box && !imgArea) {
        _swipeBox = box;
        _swipeBoxStartY = e.touches[0].clientY;
        _swipeDY = 0;
      }
    }, { passive: true });

    document.addEventListener('touchmove', function(e) {
      if (!_swipeBox) return;
      var dy = e.touches[0].clientY - _swipeBoxStartY;
      if (dy > 0) {
        _swipeDY = dy;
        _swipeBox.style.transform = 'translateY(' + dy + 'px)';
        _swipeBox.style.transition = 'none';
      }
    }, { passive: true });

    document.addEventListener('touchend', function(e) {
      // ── Image horizontal swipe ──────────────────────────────────────────
      if (_swipeImg) {
        var dx = e.changedTouches[0].clientX - _swipeImgStartX;
        var dy2 = e.changedTouches[0].clientY - _swipeImgStartY;
        _swipeImg = null;
        if (Math.abs(dx) > Math.abs(dy2) && Math.abs(dx) > 45) {
          var imgs = window._currentGalleryImages;
          if (imgs && imgs.length > 1) {
            var idx = window._currentGalleryIdx || 0;
            var next = dx < 0 ? Math.min(idx + 1, imgs.length - 1) : Math.max(idx - 1, 0);
            if (next !== idx) {
              var thumb = document.querySelectorAll('.modal-thumb')[next];
              if (thumb) {
                thumb.click();
              } else {
                var mi = document.getElementById('modal-img');
                if (mi) mi.src = imgs[next];
                window._currentGalleryIdx = next;
              }
              // Update dots
              document.querySelectorAll('.bc-img-swipe-dot').forEach(function(d, i) {
                d.classList.toggle('active', i === next);
              });
            }
          }
        }
        return;
      }

      // ── Swipe down to close ─────────────────────────────────────────────
      if (!_swipeBox) return;
      var box = _swipeBox;
      var dy = _swipeDY;
      _swipeBox = null;
      _swipeDY = 0;

      if (dy > 110) {
        box.style.transform = '';
        box.style.transition = '';
        var overlay = box.closest('.modal-overlay');
        if (overlay) {
          var closeBtn = overlay.querySelector('.modal-close');
          if (closeBtn) { closeBtn.click(); }
          else { overlay.classList.remove('open'); document.body.style.overflow = ''; }
        }
      } else {
        box.style.transition = 'transform .28s cubic-bezier(.34,1.56,.64,1)';
        box.style.transform = 'translateY(0)';
        setTimeout(function() { box.style.transform = ''; box.style.transition = ''; }, 300);
      }
    }, { passive: true });

    // Watch for modals opening to inject back button + swipe dots
    var _observer = new MutationObserver(function() {
      var openOverlay = document.querySelector('.modal-overlay.open');
      if (!openOverlay) return;
      var modalBox = openOverlay.querySelector('.modal-box');
      if (!modalBox) return;

      // Inject back button once per open
      if (!modalBox.querySelector('.bc-modal-back')) {
        var backBtn = document.createElement('button');
        backBtn.className = 'bc-modal-back';
        backBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg> Back';
        backBtn.addEventListener('click', function() {
          var closeBtn = openOverlay.querySelector('.modal-close');
          if (closeBtn) { closeBtn.click(); }
          else { openOverlay.classList.remove('open'); document.body.style.overflow = ''; }
        });
        // Insert as first real child (after ::before pseudo-element)
        modalBox.insertBefore(backBtn, modalBox.firstChild);
      }

      // Inject swipe dots for multiple images
      var imgs = window._currentGalleryImages;
      if (!imgs || imgs.length < 2) return;
      var imageArea = openOverlay.querySelector('.modal-images,.modal-img-col');
      if (!imageArea) return;
      if (imageArea.querySelector('.bc-img-swipe-dots')) return;
      var dots = document.createElement('div');
      dots.className = 'bc-img-swipe-dots';
      dots.innerHTML = imgs.map(function(_, i) {
        return '<div class="bc-img-swipe-dot' + (i === 0 ? ' active' : '') + '" onclick="(function(){var t=document.querySelectorAll(\'.modal-thumb\')[' + i + '];if(t){t.click()}else{var mi=document.getElementById(\'modal-img\');if(mi)mi.src=window._currentGalleryImages[' + i + '];window._currentGalleryIdx=' + i + ';}document.querySelectorAll(\'.bc-img-swipe-dot\').forEach(function(d,j){d.classList.toggle(\'active\',j===' + i + ')});})()" ></div>';
      }).join('');
      imageArea.appendChild(dots);
    });
    _observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  function cleanEmbeddedUrl(rawUrl) {
    try {
      var u = new URL(rawUrl || window.location.href, window.location.origin);
      u.searchParams.delete('bc_view');
      u.searchParams.delete('bc_raw');
      var qs = u.searchParams.toString();
      return u.pathname + (qs ? '?' + qs : '') + (u.hash || '');
    } catch (_) {
      return rawUrl || '/';
    }
  }

  function postToShell(msg) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(msg, window.location.origin);
      }
    } catch (_) {}
  }

  function mountEmbedded() {
    var page = currentPage().replace(/\.html$/, '');
    if (!page || page === '/' || page === 'home') page = 'website';
    document.documentElement.classList.add('bc-embedded');
    document.body.classList.add('bc-embedded');
    removeExisting();
    var serverHeader = document.getElementById('bc-header');
    if (serverHeader && serverHeader.parentNode) serverHeader.parentNode.removeChild(serverHeader);
    var preHide = document.getElementById('bc-pre-hide');
    if (preHide && preHide.parentNode) preHide.parentNode.removeChild(preHide);

    var embStyle = document.createElement('style');
    embStyle.id = 'bc-embedded-style';
    var hideDupSidebar = ['website', 'home', 'housing', 'products', 'services'].indexOf(page) !== -1;
    embStyle.textContent =
      '#bc-header,#bc-bottom-nav,#bc-more-overlay,#bc-more-drawer,#bc-notif-panel{display:none!important}' +
      'html.bc-embedded,body.bc-embedded{padding:0!important;margin:0!important;width:100%!important;max-width:none!important;background:#f8fafc}' +
      '.page-layout>.main,.sidebar~main.main,.main-content{margin-left:0!important;width:100%!important;max-width:none!important}' +
      (hideDupSidebar ? 'aside.sidebar{display:none!important}' : '') +
      '@media(min-width:901px){' +
      'aside.sidebar{display:none!important}' +
      '.page-layout>.main,aside.sidebar~main.main,.main-content,.main{margin-left:0!important;width:100%!important;max-width:none!important}' +
      '#sWelcome,#sSignup,#sLogin,#sDash{margin-left:0!important;min-height:100vh!important}' +
      '}' +
      '@media(max-width:900px){.page-layout>.sidebar{display:none!important}}';
    document.head.appendChild(embStyle);

    // Bridge programmatic navigation for helpers like website.html's navigateTo()
    window.__bcNavigate = function (url) {
      if (!url) return;
      try {
        var u = new URL(String(url), window.location.href);
        if (u.origin !== window.location.origin) {
          window.top.location.href = u.href;
          return;
        }
        postToShell({ type: 'bc:nav', url: cleanEmbeddedUrl(u.href) });
      } catch (_) {
        window.location.href = url;
      }
    };

    // Intercept same-origin <a> and inline location.href clicks cleanly
    var EXCLUDED = /^\/?(api|logout|sw\.js|manifest\.webmanifest|favicon|.*\.(png|jpe?g|gif|webp|avif|svg|ico|pdf|zip|json|css|js))(\/|\?|$)/i;
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var t = e.target;
      if (!t || !t.closest) return;
      var a = t.closest('a[href]');
      if (a && !a.hasAttribute('download') && (!a.target || a.target === '_self')) {
        var raw = (a.getAttribute('href') || '').trim();
        if (raw && raw.charAt(0) !== '#' && !/^(mailto:|tel:|javascript:|data:)/i.test(raw)) {
          try {
            var u = new URL(raw, window.location.href);
            if (u.origin === window.location.origin && !EXCLUDED.test(u.pathname)) {
              if (u.pathname === window.location.pathname && u.search === window.location.search && u.hash) return;
              e.preventDefault();
              e.stopPropagation();
              postToShell({ type: 'bc:nav', url: cleanEmbeddedUrl(u.href) });
              return;
            }
          } catch (_) {}
        }
      }
      var oc = t.closest('[onclick*="location.href"]');
      if (oc) {
        var m = (oc.getAttribute('onclick') || '').match(/location\.href\s*=\s*['"]([^'"]+)['"]/);
        if (m && m[1]) {
          try {
            var ou = new URL(m[1], window.location.href);
            if (ou.origin === window.location.origin && !EXCLUDED.test(ou.pathname)) {
              e.preventDefault();
              e.stopPropagation();
              postToShell({ type: 'bc:nav', url: cleanEmbeddedUrl(ou.href) });
            }
          } catch (_) {}
        }
      }
    }, true);

    function syncRoute() {
      postToShell({ type: 'bc:route-sync', url: cleanEmbeddedUrl(window.location.href), title: document.title });
    }
    syncRoute();
    window.addEventListener('load', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    initModalSwipes();
  }

  function mount() {
    if (IS_SHELL_EMBED) {
      mountEmbedded();
      return;
    }
    var page = currentPage();
    var usesCustomShell = page === 'admin' || page === 'admin.html' ||
      ((page === 'seller-dashboard' || page === 'seller-dashboard.html') && !window.matchMedia('(min-width:901px)').matches);
    if (usesCustomShell) {
      var injectedHeader = document.getElementById('bc-header');
      if (injectedHeader && injectedHeader.parentNode) injectedHeader.parentNode.removeChild(injectedHeader);
      var preHide = document.getElementById('bc-pre-hide');
      if (preHide) preHide.parentNode.removeChild(preHide);
      if (page.indexOf('seller-dashboard') === 0) {
        // Phones: app-wide bottom bar; seller tools open from the menu button
        buildBottomNav();
        var sellerCss = document.createElement('style');
        sellerCss.textContent = '@media(max-width:640px){body:has(#bc-bottom-nav) .mob-nav{display:none!important}' +
          '#mainSidebar{overflow-y:auto!important;padding-bottom:90px!important}}';
        document.head.appendChild(sellerCss);
      } else {
        initBackButton();
      }
      renderInstallButton();
      renderPushButton();
      return;
    }
    injectStyle();
    removeExisting();
    var serverHeader = document.getElementById('bc-header');
    if (serverHeader && serverHeader.getAttribute('data-bc-server-header') !== null && serverHeader.parentNode === document.body) {
      document.body.removeChild(serverHeader);
    }
    if (!window.__bcIsAppShell) {
      wrapBodyContent();
    }
    var header = serverHeader || document.getElementById('bc-header');
    if (header && header.getAttribute('data-bc-server-header') === null) header = null;
    if (header) {
      header.querySelectorAll('nav.bc-nav a').forEach(function (link) {
        var href = (link.getAttribute('href') || '').split('?')[0].split('#')[0];
        if ((page === 'website' && href === '/') || href === page) link.classList.add('active');
      });
      var burger = header.querySelector('.bc-burger');
      if (burger) burger.addEventListener('click', function () { header.classList.toggle('bc-open'); });
      if (getAuthToken()) {
        var auth = header.querySelector('#bc-auth-btns');
        if (auth) auth.style.display = 'none';
      }
    } else {
      header = buildHeader();
    }
    var wrap = document.getElementById('bc-page-content') || document.body.firstChild;
    if (!header.parentNode) document.body.insertBefore(header, wrap);
    // Remove the flash-prevention style now that the new header is in place
    var preHide = document.getElementById('bc-pre-hide');
    if (preHide) preHide.parentNode.removeChild(preHide);
    // Show role-controlled links immediately from the cached login user, then confirm from the API.
    updateAdminLink(null);
    loadUserAvatar();
    initNotifications();
    initNavigationPrefetch();
    initBackButton();
    buildBottomNav();
    initModalSwipes();
    renderInstallButton();
    renderPushButton();
  }

  initPwa();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
  window.addEventListener('pageshow', function (event) {
    if (event.persisted && !IS_SHELL_EMBED && !window.__bcIsAppShell) window.location.reload();
  });
})();

/* Desktop: the shared top bar becomes the one left sidebar */
(function () {
  function apply() {
    var header = document.getElementById('bc-header');
    var nav = header && header.querySelector('nav.bc-nav');
    if (!nav || document.getElementById('bc-side-style')) return;
    var page = (location.pathname.split('/').pop() || 'website').replace('.html', '');
    [['orders', 'Orders'], ['ai-assistant', 'AI Assistant'], ['seller-dashboard', 'Sell'],
     ['tenant-dashboard', 'My Tenancy'], ['support', 'Support']].forEach(function (l) {
      if (nav.querySelector('a[href$="' + l[0] + '"]')) return;
      var a = document.createElement('a');
      a.href = l[0];
      a.textContent = l[1];
      if (page === l[0]) a.className = 'active';
      nav.appendChild(a);
    });
    var icons = {home:'M3 11l9-8 9 8M5 10v10h14V10', shop:'M5 8h14l-1 12H6zM9 8a3 3 0 016 0', tool:'M14 6a4 4 0 005 5l-9 9-4-4 9-9', key:'M14 10a4 4 0 10-4 4l1 0 2 2h2v2h3v-3l-5-5', date:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', cash:'M3 7h18v10H3zM12 10v4', list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', chat:'M4 5h16v11H9l-5 4z', user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0', gear:'M4 7h16M4 17h16M9 4v6M15 14v6'};
    var groups = [['Menu', 10, {'Home':'home','Marketplace':'shop','Services':'tool','Housing':'key','Events & Tickets':'date'}],
      ['Business center', 20, {'Sell':'shop','Landlord':'key','Pay Rent':'cash','My Tenancy':'home','Orders':'list','AI Assistant':'chat','Admin':'user'}],
      ['Preferences', 30, {'Settings':'gear','Support':'chat','Contact':'user'}]];
    if (!nav.querySelector('a[href$="settings"]')) {
      var st = document.createElement('a'); st.href = 'settings'; st.textContent = 'Settings';
      if (page === 'settings') st.className = 'active';
      nav.appendChild(st);
    }
    groups.forEach(function (g) {
      var h = document.createElement('div'); h.className = 'bc-side-head'; h.textContent = g[0]; h.style.order = g[1]; nav.appendChild(h);
    });
    function decorate() {
      nav.querySelectorAll('a').forEach(function (a) {
        if (a.querySelector('svg')) return;
        var label = a.textContent.trim();
        groups.forEach(function (g) {
          if (!g[2][label]) return;
          a.style.order = g[1] + 1 + (label === 'Admin' ? 8 : 0);
          a.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + icons[g[2][label]] + '"/></svg>');
        });
      });
    }
    decorate();
    new MutationObserver(decorate).observe(nav, {childList: true}); // the Admin link can arrive late
    var brand = header.querySelector('.bc-brand-name');
    if (brand) brand.insertAdjacentHTML('beforeend', '<small class="bc-side-sub">Everything in one place</small>');
    var foot = document.createElement('div'); foot.className = 'bc-side-foot'; foot.textContent = '\u00a9 ' + new Date().getFullYear() + ' BConnect';
    header.querySelector('.bc-inner').appendChild(foot);
    document.body.classList.add('bc-side');
    // These pages' side menus only repeat the main links. Other pages keep theirs (filters, dashboard tools).
    if (['website', 'home', 'housing', 'products', 'services'].indexOf(page) !== -1) document.body.classList.add('bc-nomenu');
    var s = document.createElement('style');
    s.id = 'bc-side-style';
    s.textContent = '.bc-side-head,.bc-side-sub,.bc-side-foot{display:none}' +
      '#bc-header nav.bc-nav a svg{display:none}' +
      '@media(min-width:901px){' +
      'body.bc-side #bc-header{font-family:Inter,system-ui,sans-serif;box-shadow:none}' +
      'body.bc-side #bc-header .bc-brand{order:0;gap:8px;padding:0 0 12px;border-bottom:1px solid #e2e8f0}' +
      'body.bc-side #bc-header #bc-back-btn{order:1}' +
      'body.bc-side #bc-header nav.bc-nav{order:2}' +
      'body.bc-side #bc-header .bc-brand-img{height:38px}' +
      'body.bc-side #bc-header .bc-brand-name{font-size:20px;font-weight:700;letter-spacing:0}' +
      'body.bc-side .bc-side-sub{display:block;font-size:12px;font-weight:400;color:#64748b;margin-top:4px}' +
      'body.bc-side .bc-side-head{display:block;font-size:11px;font-weight:600;text-transform:uppercase;color:#64748b;padding:12px 12px 6px;border-top:1px solid #e2e8f0;margin-top:12px}' +
      'body.bc-side .bc-side-head:first-of-type{border-top:0;margin-top:0}' +
      'body.bc-side #bc-header nav.bc-nav a{display:flex;order:29;align-items:center;gap:12px;min-height:44px;padding:0 12px!important;border-radius:8px!important;font-size:14px;font-weight:500!important;color:#334155!important;background:transparent!important}' +
      'body.bc-side #bc-header nav.bc-nav a:hover{background:#f1f5f9!important}' +
      'body.bc-side #bc-header nav.bc-nav a.active{background:#dbeafe!important;color:#1d4ed8!important}' +
      'body.bc-side #bc-header nav.bc-nav a svg{display:block;width:18px;height:18px;flex:0 0 18px}' +
      'body.bc-side #bc-header .bc-right{border-top:1px solid #e2e8f0;padding-top:16px;margin-top:auto}' +
      'body.bc-side #bc-avatar-img,body.bc-side #bc-avatar-initials{width:38px;height:38px}' +
      'body.bc-side #bc-avatar-name{font-size:14px;font-weight:600}' +
      'body.bc-side .bc-side-foot{display:block;text-align:center;font-size:11px;color:#94a3b8}' +
      'body.bc-side{padding-left:240px!important}' +
      'body.bc-side #bc-header{position:fixed!important;top:0;bottom:0;left:0;right:auto;width:240px!important;height:100vh;overflow-y:auto;background:#fff;border-right:1px solid #e2e8f0;z-index:9000}' +
      'body.bc-side #bc-header .bc-inner{flex-direction:column;flex-wrap:nowrap;align-items:stretch;justify-content:flex-start;min-height:100%;padding:16px}' +
      'body.bc-side #bc-header .bc-left{flex-direction:column;align-items:stretch;flex:0 0 auto}' +
      'body.bc-side #bc-header nav.bc-nav{flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:2px}' +
      'body.bc-side #bc-header .bc-right{margin:auto 0 0;flex-wrap:wrap;justify-content:center}' +
      'body.bc-side #bc-notif-panel{position:fixed!important;top:auto!important;bottom:16px!important;left:248px!important;right:auto!important}' +
      'body.bc-side .sidebar{left:240px!important;top:0!important;height:100vh!important}' +
      'body.bc-nomenu .sidebar{display:none!important}' +
      'body.bc-nomenu .main-content,body.bc-nomenu .sidebar~main.main,body.bc-nomenu .page-layout>.main{margin-left:0!important;width:100%!important;min-width:0}' +
      '}';
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();

/* Desktop: show a page's own side menu as tabs under the top bar */
(function () {
  var page = (location.pathname.split('/').pop() || '').replace('.html', '');
  if (['landlord-dashboard', 'seller-dashboard', 'tenant-dashboard', 'events', 'ai-assistant'].indexOf(page) === -1) return;
  function start() {
    var mq = window.matchMedia('(min-width:901px)');
    var side = document.querySelector('.sidebar');
    if (!side || (!window.__bcInAppShell && !document.querySelector('#bc-header nav.bc-nav'))) return;
    var parts = [].slice.call(side.children).filter(function (c) { return !c.matches('.logo, .sb-brand'); });
    var tabs = document.createElement('div');
    tabs.id = 'bc-page-tabs';
    var t = '#bc-page-tabs';
    var css = document.createElement('style');
    var tabsTop = window.__bcInAppShell ? '0px' : '60px';
    var tabsLeft = window.__bcInAppShell ? '0px' : '240px';
    var bodyPadTop = window.__bcInAppShell ? '52px' : '112px';
    var layoutH = window.__bcInAppShell ? 'calc(100vh - 52px)' : 'calc(100vh - 174px)';
    css.textContent = t + '{display:none}@media(min-width:901px){' +
      'body.bc-tabbed .sidebar{display:none!important}' +
      'body.bc-tabbed .sidebar~*{margin-left:0!important}' +
      'body.bc-tabbed #sWelcome,body.bc-tabbed #sSignup,body.bc-tabbed #sLogin,body.bc-tabbed #sDash{margin-left:0!important}' +
      'html body.bc-tabbed{padding-top:' + bodyPadTop + '!important}' +
      'html body.bc-tabbed .layout{height:' + layoutH + '!important}' +
      'body.auth-mode #bc-page-tabs{display:none!important}' +
      t + '{display:flex;align-items:center;gap:6px;position:fixed;top:' + tabsTop + ';left:' + tabsLeft + ';right:0;height:52px;padding:0 20px;overflow-x:auto;background:#fff;border-bottom:1px solid #e2e8f0;z-index:150;box-sizing:border-box}' +
      t + ' div:not(.sb-prop-dot){display:contents}' +
      t + ' .sb-section,' + t + ' .nav-label,' + t + ' .nav-section,' + t + ' .s-user,' + t + ' .s-av,' + t + ' .sb-avatar,' + t + ' .sb-user-name,' + t + ' .sb-user-sub,' + t + ' .user-info,' + t + ' .s-avatar,' + t + ' .sidebar-footer>svg,' + t + ' .sidebar-title,' + t + ' .sdiv,' + t + ' [hidden]{display:none!important}' +
      t + ' .sb-out:empty::after{content:"Sign out"}' +
      t + ' button,' + t + ' a{flex:0 0 auto;display:inline-flex!important;align-items:center;gap:7px;width:auto!important;height:36px;margin:0!important;padding:0 14px!important;border:1px solid #e2e8f0!important;border-radius:8px!important;background:#fff!important;color:#334155!important;font-size:13px;font-weight:600;white-space:nowrap;box-shadow:none!important;cursor:pointer}' +
      t + ' button.active{background:#1e3a8a!important;border-color:#1e3a8a!important;color:#fff!important}' +
      t + ' button.active *{color:#fff!important}}';
    document.head.appendChild(css);
    function place() {
      if (mq.matches) {
        document.body.appendChild(tabs);
        parts.forEach(function (p) { tabs.appendChild(p); });
      } else {
        parts.forEach(function (p) { side.appendChild(p); });
        tabs.remove();
      }
      // The events page already has category chips, so keep only what they lack
      if (page === 'events') [].slice.call((mq.matches ? tabs : side).querySelectorAll('button, a, .sidebar-item')).forEach(function (el) {
        el.hidden = mq.matches && !/free|clear|other/i.test(el.textContent);
      });
      document.body.classList.toggle('bc-tabbed', mq.matches);
    }
    mq.addEventListener('change', place);
    place();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* Desktop: slim top bar holding notifications, settings and profile */
(function () {
  var s = document.createElement('style');
  s.textContent = '@media(min-width:901px){' +
    'html body.bc-side{padding-top:60px!important}' +
    'html body.bc-side #bc-header{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;transform:none!important}' +
    'html body.bc-side #bc-header .bc-right{position:fixed!important;top:0;left:240px;right:0;height:60px;margin:0!important;padding:0 20px!important;display:flex;flex-wrap:nowrap;align-items:center;justify-content:flex-end;gap:12px;background:#fff;border:0;border-bottom:1px solid #e2e8f0;box-sizing:border-box}' +
    'html body.bc-side #bc-notif-panel{position:fixed!important;top:64px!important;bottom:auto!important;left:auto!important;right:16px!important}' +
    'html body.bc-side .layout{height:calc(100vh - 122px)!important}' +
    'html body.bc-side .page-wrap{max-width:none!important;width:100%!important;box-sizing:border-box;padding-left:24px!important;padding-right:24px!important}' +
    'html body.bc-side .settings-wrapper:not(.redirect-msg){max-width:none!important;width:100%!important;box-sizing:border-box;margin-left:0!important;margin-right:0!important;padding-left:24px!important;padding-right:24px!important}' +
    'html body.bc-side .sidebar{top:60px!important;height:calc(100vh - 60px)!important}' +
    '}';
  document.head.appendChild(s);
})();

/* Smooth navigation: View Transitions + hover/touch prefetch + instant progress bar */
(function () {
  if (window.__bcSmoothNavInit || window.__bcInAppShell) return;
  window.__bcSmoothNavInit = true;

  // Ensure View Transitions & progress bar CSS exist on every page (incl. custom shells)
  var vtStyle = document.createElement('style');
  vtStyle.id = 'bc-smooth-nav-style';
  vtStyle.textContent =
    '@media(prefers-reduced-motion:no-preference){' +
    '@view-transition{navigation:auto}' +
    '#bc-header{view-transition-name:bc-header}' +
    'aside.sidebar{view-transition-name:bc-sidebar}' +
    '#bc-bottom-nav{view-transition-name:bc-bottom-nav}' +
    '::view-transition-old(root),::view-transition-new(root){animation-duration:140ms;animation-timing-function:cubic-bezier(.4,0,.2,1)}' +
    '::view-transition-old(bc-header),::view-transition-new(bc-header),' +
    '::view-transition-old(bc-sidebar),::view-transition-new(bc-sidebar),' +
    '::view-transition-old(bc-bottom-nav),::view-transition-new(bc-bottom-nav){animation:none;mix-blend-mode:normal}' +
    '}' +
    '#bc-nav-progress{position:fixed;top:0;left:0;height:2.5px;width:0;z-index:20000;pointer-events:none;' +
    'background:linear-gradient(90deg,#1e3a8a,#3b82f6,#60a5fa);opacity:0;' +
    'transition:width .35s cubic-bezier(.22,1,.36,1),opacity .18s ease}';
  (document.head || document.documentElement).appendChild(vtStyle);

  var prefetched = Object.create(null);
  var EXCLUDED_RE = /^\/?(api|logout|sw\.js|manifest\.webmanifest|favicon|.*\.(png|jpe?g|gif|webp|avif|svg|ico|pdf|zip|json|css|js))(\/|\?|$)/i;

  function resolveInternalUrl(raw) {
    if (!raw) return null;
    raw = String(raw).trim();
    if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) return null;
    try {
      var u = new URL(raw, window.location.href);
      if (u.origin !== window.location.origin) return null;
      if (EXCLUDED_RE.test(u.pathname)) return null;
      // Skip same-page hash changes
      if (u.pathname === window.location.pathname && u.search === window.location.search) return null;
      return u.href;
    } catch (_) {
      return null;
    }
  }

  function extractTarget(el) {
    if (!el || !el.closest) return null;
    var a = el.closest('a[href]');
    if (a && !a.hasAttribute('download') && (!a.target || a.target === '_self')) {
      return resolveInternalUrl(a.getAttribute('href'));
    }
    var oc = el.closest('[onclick*="location.href"]');
    if (oc) {
      var m = (oc.getAttribute('onclick') || '').match(/location\.href\s*=\s*['"]([^'"]+)['"]/);
      if (m) return resolveInternalUrl(m[1]);
    }
    return null;
  }

  function prefetchUrl(href) {
    if (!href || prefetched[href]) return;
    // Skip prefetch on very slow connections / Save-Data mode
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    prefetched[href] = true;
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = href;
    (document.head || document.documentElement).appendChild(link);
  }

  // Chromium Speculation Rules (prefetch only — safe, zero script side effects)
  try {
    if (HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      var sr = document.createElement('script');
      sr.type = 'speculationrules';
      sr.textContent = JSON.stringify({
        prefetch: [{
          source: 'document',
          eagerness: 'moderate',
          where: {
            and: [
              { href_matches: '/*' },
              { not: { href_matches: '/api/*' } },
              { not: { href_matches: '/logout*' } },
              { not: { selector_matches: '[download], [target="_blank"], [data-no-prefetch]' } }
            ]
          }
        }]
      });
      (document.head || document.documentElement).appendChild(sr);
    }
  } catch (_) {}

  // Top progress bar for instant tap/click feedback
  var bar = null;
  var barTimer = null;
  var barResetTimer = null;
  var barFailSafeTimer = null;
  function showProgress() {
    if (!document.body || window.__bcIsAppShell || IS_SHELL_EMBED) return;
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'bc-nav-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }
    clearTimeout(barTimer);
    clearTimeout(barResetTimer);
    clearTimeout(barFailSafeTimer);
    bar.style.transition = 'none';
    bar.style.width = '0%';
    bar.style.opacity = '1';
    void bar.offsetWidth;
    bar.style.transition = 'width .45s cubic-bezier(.22,1,.36,1),opacity .18s ease';
    bar.style.width = '72%';
    barTimer = setTimeout(function () { if (bar) bar.style.width = '88%'; }, 500);
    barFailSafeTimer = setTimeout(hideProgress, 4000);
  }
  function hideProgress() {
    clearTimeout(barTimer);
    clearTimeout(barFailSafeTimer);
    if (!bar) return;
    bar.style.width = '100%';
    bar.style.opacity = '0';
    clearTimeout(barResetTimer);
    barResetTimer = setTimeout(function () {
      if (bar && bar.style.opacity === '0') {
        bar.style.transition = 'none';
        bar.style.width = '0%';
      }
    }, 240);
  }

  document.addEventListener('pointerover', function (e) {
    var href = extractTarget(e.target);
    if (href) prefetchUrl(href);
  }, { passive: true, capture: true });

  document.addEventListener('touchstart', function (e) {
    var href = extractTarget(e.target);
    if (href) prefetchUrl(href);
  }, { passive: true, capture: true });

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var href = extractTarget(e.target);
    if (href) {
      prefetchUrl(href);
      showProgress();
    }
  }, false);

  window.addEventListener('pageshow', hideProgress);
  window.addEventListener('load', hideProgress);
  window.addEventListener('popstate', hideProgress);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') hideProgress();
  });
})();

/* ── Seller Referral Capture (Part A) ────────────────────────────────────── */
(function () {
  var REF_STORAGE_KEY = 'bc_referral_v1';
  var VISITOR_KEY = 'bc_visitor_id_v1';
  var REF_TTL_MS = 30 * 24 * 60 * 60 * 1000;

  function getOrCreateVisitorId() {
    try {
      var id = localStorage.getItem(VISITOR_KEY);
      if (id && id.length >= 12) return id;
      var arr = new Uint8Array(12);
      if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(arr);
        id = Array.prototype.map.call(arr, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      } else {
        id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      }
      localStorage.setItem(VISITOR_KEY, id);
      return id;
    } catch (_) { return ''; }
  }

  function readStoredReferral() {
    try {
      var raw = localStorage.getItem(REF_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.referralCode) return null;
      if (parsed.capturedAt && (Date.now() - parsed.capturedAt > REF_TTL_MS)) {
        localStorage.removeItem(REF_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch (_) { return null; }
  }

  function saveStoredReferral(data) {
    try { localStorage.setItem(REF_STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function clearStoredReferral() {
    try { localStorage.removeItem(REF_STORAGE_KEY); } catch (_) {}
  }

  window.bConnectGetVisitorId = getOrCreateVisitorId;
  window.bConnectGetReferral = readStoredReferral;
  window.bConnectClearReferral = clearStoredReferral;

  function captureFromUrl() {
    var params;
    try { params = new URLSearchParams(window.location.search || ''); } catch (_) { return; }
    var rawRef = (params.get('ref') || '').trim();
    if (!rawRef) return;
    var cleanCode = rawRef.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!/^[A-Z0-9_-]{4,32}$/.test(cleanCode)) return;
    var src = (params.get('src') || 'shop_link').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'shop_link';
    var alreadyLogged = params.get('rlogged') === '1';
    var visitorId = getOrCreateVisitorId();
    var landingPath = window.location.pathname || '/';

    var reqPromise = alreadyLogged
      ? fetch('/api/referrals/validate/' + encodeURIComponent(cleanCode), { credentials: 'same-origin' })
      : fetch('/api/referrals/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            referralCode: cleanCode,
            source: src,
            landingPath: landingPath,
            visitorId: visitorId
          })
        });

    reqPromise
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || (!data.success && !data.valid) || !data.referralCode) return;
        saveStoredReferral({
          referralCode: data.referralCode,
          source: src,
          landingPath: landingPath,
          sellerName: (data.seller && data.seller.name) || '',
          sellerSlug: (data.seller && data.seller.slug) || '',
          capturedAt: Date.now()
        });
      })
      .catch(function () {});
  }

  captureFromUrl();
})();