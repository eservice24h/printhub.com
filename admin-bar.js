(function () {
  if (window.__tphAdminBarLoaded) return;
  window.__tphAdminBarLoaded = true;

  const API_URL =
    window.TPH_BACKEND_URL ||
    window.TPH_API_URL ||
    'https://script.google.com/macros/s/AKfycbzbuUO7tBoju7TOjWAI-IzoVRTnslmMvsIaucj-YJMXk5018-yJtI42oMW3K5wCMgrE/exec';

  const LOGIN_URL =
    document.querySelector('a[href*="admin-login"]')?.getAttribute('href') || 'admin-login.html';
  const ADMIN_URL = 'admin.html';
  const PROFILE_URL = 'profile.html';
  const PAYMENT_FLAG_KEY = 'tph_payment_menu_enabled_v1';

  // Prioritized session keys (matches admin-login, admin, voter-list, contact, apply)
  const SESSION_KEYS = ['tph_admin_session_v1', 'tph_admin_session', 'tph_user_session_v1'];

  function readSession() {
    for (const k of SESSION_KEYS) {
      try {
        const raw = sessionStorage.getItem(k) || localStorage.getItem(k);
        if (!raw) continue;
        const s = JSON.parse(raw);
        if (!s) continue;
        if (s.expiresAt && Date.now() > Number(s.expiresAt)) continue;
        if (s.token || s.loggedIn || s.email || s.user) return s;
      } catch (_) {}
    }
    return null;
  }

  function clearSession() {
    SESSION_KEYS.forEach((k) => {
      try { sessionStorage.removeItem(k); } catch (_) {}
      try { localStorage.removeItem(k); } catch (_) {}
    });
    ['tph_admin_token'].forEach((k) => {
      try { sessionStorage.removeItem(k); } catch (_) {}
      try { localStorage.removeItem(k); } catch (_) {}
    });
  }

  function isPaymentEnabled() {
    try {
      const v = localStorage.getItem(PAYMENT_FLAG_KEY);
      return v === null ? true : v === 'true';
    } catch (_) {
      return true;
    }
  }

  const session = readSession();
  const roleNormalized = String(session?.category || session?.role || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ');
  const isSuperAdmin = roleNormalized === 'super admin';
  const isAccounts = roleNormalized === 'accounts';

  window.TPH_SESSION = session;
  window.TPH_IS_SUPER_ADMIN = isSuperAdmin;

  // Clean up duplicate/legacy header controls before mounting
  const nav = document.querySelector('#mainNav, .nav-links');
  const headerContainer =
    document.querySelector('header .nav-container') ||
    document.querySelector('header .header-inner') ||
    (nav ? nav.parentElement : null) ||
    document.querySelector('header');
  if (!headerContainer) return;

  headerContainer.querySelectorAll('[data-tph-dots-wrap], .mobile-menu-btn').forEach((el) => el.remove());

  if (nav) {
    nav
      .querySelectorAll('a[href="contact.html"], a[href="admin-login.html"], a[href="profile.html"], .nav-logout-btn')
      .forEach((el) => el.remove());

    const labelMap = {
      'index.html': 'Home',
      'digital-eservice.html': 'Digital e-Service',
      'design-printing.html': 'Design & Print',
      'tools.html': 'Free Tools'
    };
    nav.querySelectorAll('a').forEach((a) => {
      const file = (a.getAttribute('href') || '').split('?')[0].split('/').pop();
      if (labelMap[file]) a.textContent = labelMap[file];
    });
  }

  if (!document.getElementById('tphDotsStyle')) {
    const st = document.createElement('style');
    st.id = 'tphDotsStyle';
    st.textContent = `
      .tph-dots-wrap { position:relative; display:inline-flex; align-items:center; gap:8px; flex-shrink:0; margin-left:8px; z-index:1200; }
      .tph-avatar-btn { width:34px; height:34px; border-radius:999px; background:#0f766e; color:#fff; border:2px solid #2dd4bf; font-weight:700; font-size:13px; display:inline-flex; align-items:center; justify-content:center; text-decoration:none; }
      .tph-dots-btn { width:38px; height:38px; border-radius:8px; background:rgba(255,255,255,0.14); color:#fff; border:1px solid rgba(255,255,255,0.22); cursor:pointer; display:inline-flex; align-items:center; justify-content:center; }
      .tph-dots-menu { display:none; position:absolute; top:calc(100% + 8px); right:0; min-width:225px; max-width:calc(100vw - 24px); background:#0f172a; border:1px solid #334155; border-radius:10px; padding:6px; box-shadow:0 12px 28px rgba(0,0,0,0.35); z-index:2500; flex-direction:column; gap:2px; }
      .tph-dots-menu.open { display:flex; }
      .tph-dots-menu a, .tph-dots-menu button { width:100%; text-align:left; background:transparent; border:none; color:#e2e8f0; text-decoration:none; padding:10px 12px; border-radius:7px; font-size:14px; cursor:pointer; }
      .tph-dots-menu a:hover, .tph-dots-menu button:hover { background:rgba(255,255,255,0.12); color:#fff; }
      .tph-dots-menu .tph-mob-only { display:none; }
      .tph-dots-menu .tph-divider { height:1px; background:rgba(255,255,255,0.12); margin:4px 6px; }
      .tph-dots-menu button.logout-item { color:#fca5a5; font-weight:700; }
      .tph-dots-menu button.logout-item:hover { background:rgba(220,38,38,0.22); color:#fff; }
      @media (max-width: 768px) {
        #mainNav, .nav-links { display:none !important; }
        .tph-dots-menu .tph-mob-only { display:block; }
        .tph-dots-menu { right:0; min-width:210px; }
      }
    `;
    document.head.appendChild(st);
  }

  const wrap = document.createElement('div');
  wrap.className = 'tph-dots-wrap';
  wrap.setAttribute('data-tph-dots-wrap', '1');

  if (session) {
    const srcLabel = session.name || session.email || session.user || 'A';
    const label = String(srcLabel).trim().charAt(0).toUpperCase() || 'A';
    const avatar = document.createElement('a');
    avatar.href = PROFILE_URL;
    avatar.className = 'tph-avatar-btn';
    avatar.title = `${session.email || session.user || 'Profile'}${session.category ? ` (${session.category})` : ''}`;
    avatar.textContent = label;
    wrap.appendChild(avatar);
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tph-dots-btn';
  btn.setAttribute('aria-label', 'Menu');
  btn.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"></circle><circle cx="12" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle></svg>';

  const menu = document.createElement('div');
  menu.className = 'tph-dots-menu';

  function renderDotsMenu() {
    menu.innerHTML = '';
    const paymentOn = isPaymentEnabled();

    const addLink = (href, text, mobOnly) => {
      const file = String(href).split('?')[0].split('/').pop();
      if (file === 'payment.html' && !paymentOn && !isSuperAdmin && !isAccounts) return;
      const a = document.createElement('a');
      a.href = href;
      a.textContent = text;
      if (mobOnly) a.className = 'tph-mob-only';
      menu.appendChild(a);
    };

    const mobFiles = new Set(['index.html', 'digital-eservice.html', 'design-printing.html', 'tools.html']);
    const authFiles = new Set(['admin.html', 'admin-login.html', 'profile.html', 'voter-list.html']);

    const items =
      Array.isArray(window.TPH_DOTS_MENU_ITEMS) && window.TPH_DOTS_MENU_ITEMS.length
        ? window.TPH_DOTS_MENU_ITEMS
        : [
            { label: 'Home', href: 'index.html' },
            { label: 'Digital e-Service', href: 'digital-eservice.html' },
            { label: 'Design & Print', href: 'design-printing.html' },
            { label: 'Free Tools', href: 'tools.html' },
            { label: 'Application/Tracking', href: 'apply.html' },
            { label: 'Payment', href: 'payment.html' },
            { label: 'Contact', href: 'contact.html' }
          ];

    items.forEach((item) => {
      if (!item || !item.href || !item.label) return;
      const file = String(item.href).split('?')[0].split('/').pop();
      if (authFiles.has(file)) return;
      addLink(item.href, item.label, mobFiles.has(file));
    });

    const div = document.createElement('div');
    div.className = 'tph-divider';
    menu.appendChild(div);

    if (!session) {
      addLink(LOGIN_URL, 'Admin Login', false);
    } else {
      addLink(ADMIN_URL, 'Admin Panel', false);
      addLink(PROFILE_URL, 'Profile', false);
      if (isSuperAdmin) {
        addLink('voter-list.html', 'Voter List', false);
      }
      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.className = 'logout-item';
      logoutBtn.textContent = 'Logout';
      logoutBtn.addEventListener('click', () => {
        clearSession();
        menu.classList.remove('open');
        location.replace(LOGIN_URL);
      });
      menu.appendChild(logoutBtn);
    }
  }

  async function syncPaymentFlagFromCloud() {
    try {
      const res = await fetch(`${API_URL}?action=form_config`, { cache: 'no-store' });
      const data = await res.json();
      if (data && data.paymentConfig) {
        window.TPH_PAYMENT_CONFIG = data.paymentConfig;
        if (typeof data.paymentConfig.enabled === 'boolean') {
          localStorage.setItem(PAYMENT_FLAG_KEY, String(data.paymentConfig.enabled));
          renderDotsMenu();
        }
        window.dispatchEvent(new CustomEvent('tph:config-updated', { detail: data }));
      }
    } catch (_) {}
  }

  renderDotsMenu();

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !wrap.contains(e.target)) {
      menu.classList.remove('open');
    }
  });

  wrap.appendChild(btn);
  wrap.appendChild(menu);
  headerContainer.appendChild(wrap);

  syncPaymentFlagFromCloud();
})();
