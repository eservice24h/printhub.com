/**
 * Tech & Print Hub — Unified Admin Bar, Hamburger Menu & Role Badge
 * Super Admin Display Name: "Chif Administration"
 * Usage: <script src="admin-bar.js?v=20261228" defer></script>
 */
(function () {
  if (window.__tphAdminBarLoaded) return;
  window.__tphAdminBarLoaded = true;

  // পরে সব পেজে একসাথে বসানোর জন্য আপাতত খালি রাখা হয়েছে
  const API_URL = window.TPH_BACKEND_URL || window.TPH_API_URL || '';

  const LOGIN_URL =
    document.querySelector('a[href*="admin-login"]')?.getAttribute('href') || 'admin-login.html';
  const ADMIN_DASHBOARD_URL = 'admin.html';
  const PROFILE_URL = 'profile.html';
  const VOTER_URL = 'voter-list.html';
  const NID_SEARCH_URL = 'nid-search.html';
  const FORM_URL = 'admin.html?tab=formBuilder';
  const PAYMENT_FLAG_KEY = 'tph_payment_menu_enabled_v1';

  const SESSION_KEYS = ['tph_admin_session_v1', 'tph_admin_session', 'tph_user_session_v1'];

  const NAV_LABELS = {
    'index.html': 'Home',
    'digital-eservice.html': 'e-services',
    'design-printing.html': 'Graphic Section',
    'tools.html': 'Tools'
  };

  function formatRoleLabel(rawRole) {
    const norm = String(rawRole || '').trim().toLowerCase().replace(/[_-]+/g, ' ');
    if (norm === 'super admin' || norm === 'chif administration' || norm === 'chief administration') {
      return 'Chif Administration';
    }
    return String(rawRole || 'Admin').trim() || 'Admin';
  }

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
    try { sessionStorage.removeItem('tph_admin_token'); } catch (_) {}
    try { localStorage.removeItem('tph_admin_token'); } catch (_) {}
  }

  function isPaymentEnabled() {
    try {
      const v = localStorage.getItem(PAYMENT_FLAG_KEY);
      return v === null ? true : v === 'true';
    } catch (_) {
      return true;
    }
  }

  function normalizeRole(s) {
    return String(s?.category || s?.role || '')
      .trim()
      .toLowerCase()
      .replace(/[_-]+/g, ' ');
  }

  const session = readSession();
  const roleNormalized = normalizeRole(session);
  const isSuperAdmin =
    roleNormalized === 'super admin' ||
    roleNormalized === 'chif administration' ||
    roleNormalized === 'chief administration';
  const isAccounts = roleNormalized === 'accounts';
  const isAdminLoggedIn = Boolean(session);
  const displayRole = session ? formatRoleLabel(session.category || session.role) : '';

  window.TPH_SESSION = session;
  window.TPH_IS_SUPER_ADMIN = isSuperAdmin;
  window.TPH_IS_ACCOUNTS = isAccounts;
  window.TPH_ROLE_LABEL = displayRole;
  window.TPH_FORMAT_ROLE = formatRoleLabel;
  window.TPH_BACKEND_URL = window.TPH_BACKEND_URL || API_URL;
  window.TPH_API_URL = window.TPH_API_URL || API_URL;

  function normalizeHeaderNav(nav) {
    if (!nav) return;

    nav
      .querySelectorAll('a[href="contact.html"], a[href="admin-login.html"], a[href="profile.html"], .nav-logout-btn')
      .forEach((el) => el.remove());

    nav.querySelectorAll('a').forEach((a) => {
      const file = (a.getAttribute('href') || '').split('?')[0].split('/').pop();
      if (!NAV_LABELS[file]) return;
      const labelSpan = a.querySelector('span:last-child');
      if (labelSpan && labelSpan !== a) labelSpan.textContent = NAV_LABELS[file];
      else a.textContent = NAV_LABELS[file];
    });
  }

  function replaceSuperAdminText() {
    document.querySelectorAll('option, .role-badge, .tph-role-badge, [data-role-label]').forEach((el) => {
      if (el.tagName === 'OPTION' && /super\s*admin/i.test(el.textContent)) {
        el.textContent = 'Chif Administration';
      } else if (/^super\s*admin$/i.test(el.textContent.trim())) {
        el.textContent = 'Chif Administration';
      }
    });
  }

  if (!document.getElementById('tphDotsStyle')) {
    const st = document.createElement('style');
    st.id = 'tphDotsStyle';
    st.textContent = `
      .tph-dots-wrap { position:relative; display:inline-flex; flex-direction:row; align-items:center; gap:8px; flex-shrink:0; margin-left:auto; z-index:1200; }
      .tph-role-badge { order:0; padding:4px 9px; border-radius:999px; background:#f59e0b; color:#090e1a; font-size:11.5px; font-weight:700; white-space:nowrap; box-shadow:0 2px 6px rgba(0,0,0,0.25); }
      .tph-avatar-btn { order:1; width:34px; height:34px; border-radius:999px; background:#2563eb; color:#fff; border:2px solid #fbbf24; font-weight:700; font-size:13px; display:inline-flex; align-items:center; justify-content:center; text-decoration:none; }
      .tph-dots-btn { order:2; width:38px; height:38px; border-radius:9px; background:linear-gradient(180deg,#334155 0%,#0f172a 100%); color:#fbbf24; border:1px solid rgba(251,191,36,0.45); box-shadow:0 3px 0 #020617; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; }
      .tph-dots-btn:hover { background:linear-gradient(180deg,#475569 0%,#1e293b 100%); }
      .tph-dots-menu { display:none; position:absolute; top:calc(100% + 8px); right:0; min-width:235px; max-width:calc(100vw - 24px); background:#0f172a; border:1px solid #334155; border-radius:10px; padding:6px; box-shadow:0 12px 28px rgba(0,0,0,0.35); z-index:2500; flex-direction:column; gap:2px; }
      .tph-dots-menu.open { display:flex; }
      .tph-menu-user { padding:8px 12px; border-bottom:1px solid rgba(255,255,255,0.12); margin-bottom:4px; }
      .tph-menu-user strong { display:block; font-size:12.5px; color:#fbbf24; }
      .tph-menu-user span { display:block; font-size:11.5px; color:#94a3b8; word-break:break-all; }
      .tph-dots-menu a, .tph-dots-menu button { width:100%; text-align:left; background:transparent; border:none; color:#e2e8f0; text-decoration:none; padding:10px 12px; border-radius:7px; font-size:14px; cursor:pointer; }
      .tph-dots-menu a:hover, .tph-dots-menu button:hover { background:rgba(255,255,255,0.12); color:#fff; }
      .tph-dots-menu .tph-mob-only { display:none; }
      .tph-dots-menu .tph-divider { height:1px; background:rgba(255,255,255,0.16); margin:5px 6px; }
      .tph-dots-menu button.logout-item { color:#fca5a5; font-weight:700; }
      .tph-dots-menu button.logout-item:hover { background:rgba(220,38,38,0.22); color:#fff; }
      @media (max-width: 768px) {
        #mainNav, .nav-links, .tph-nav-links { display:none !important; }
        .tph-role-badge { display:none; }
        .tph-dots-menu .tph-mob-only { display:block; }
        .tph-dots-menu { position:fixed !important; top:56px !important; right:10px !important; left:auto !important; max-width:85vw !important; min-width:220px; z-index:9999 !important; }
      }
    `;
    document.head.appendChild(st);
  }

  function mount() {
    const nav = document.querySelector('#mainNav, .nav-links, .tph-nav-links');
    const headerContainer =
      document.querySelector('header .nav-container') ||
      document.querySelector('header .tph-nav-container') ||
      document.querySelector('header .header-inner') ||
      (nav ? nav.parentElement : null) ||
      document.querySelector('header');
    if (!headerContainer) return;

    headerContainer.querySelectorAll('[data-tph-dots-wrap], .mobile-menu-btn').forEach((el) => el.remove());
    normalizeHeaderNav(nav);
    replaceSuperAdminText();

    const wrap = document.createElement('div');
    wrap.className = 'tph-dots-wrap';
    wrap.setAttribute('data-tph-dots-wrap', '1');

    if (session) {
      const roleBadge = document.createElement('span');
      roleBadge.className = 'tph-role-badge';
      roleBadge.textContent = displayRole;
      wrap.appendChild(roleBadge);

      const label = String(session.email || session.user || session.name || 'A').trim().charAt(0).toUpperCase() || 'A';
      const avatar = document.createElement('a');
      avatar.href = PROFILE_URL;
      avatar.className = 'tph-avatar-btn';
      avatar.title = `${session.email || session.user || 'Profile'} (${displayRole})`;
      avatar.textContent = label;
      wrap.appendChild(avatar);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tph-dots-btn';
    btn.setAttribute('aria-label', 'Menu');
    btn.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>';

    const menu = document.createElement('div');
    menu.className = 'tph-dots-menu';

    function addLink(href, text, mobOnly = false) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = text;
      if (mobOnly) a.className = 'tph-mob-only';
      menu.appendChild(a);
    }

    function addDivider() {
      const div = document.createElement('div');
      div.className = 'tph-divider';
      menu.appendChild(div);
    }

    function renderDotsMenu() {
      menu.innerHTML = '';
      const paymentOn = isPaymentEnabled();
      const canSeePayment = paymentOn || isSuperAdmin || isAccounts;

      if (session) {
        const userBox = document.createElement('div');
        userBox.className = 'tph-menu-user';
        userBox.innerHTML = `<strong>${displayRole}</strong><span>${session.email || session.user || ''}</span>`;
        menu.appendChild(userBox);
      }

      // Mobile-only primary navigation items
      addLink('index.html', NAV_LABELS['index.html'], true);
      addLink('digital-eservice.html', NAV_LABELS['digital-eservice.html'], true);
      addLink('design-printing.html', NAV_LABELS['design-printing.html'], true);
      addLink('tools.html', NAV_LABELS['tools.html'], true);

      // Top group
      addLink('apply.html', 'Application & Tracking', false);
      addLink('contact.html', 'Contacts', false);
      if (canSeePayment) {
        addLink('payment.html', 'Payment', false);
      }

      // 1st divider line
      addDivider();

      if (!isAdminLoggedIn) {
        addLink(LOGIN_URL, 'Admin Login', false);
      } else {
        addLink(ADMIN_DASHBOARD_URL, 'Admin Dashboard', false);
        addLink(PROFILE_URL, 'Profile', false);
        addLink(VOTER_URL, 'Voter List', false);
        addLink(NID_SEARCH_URL, 'NID Search', false);
        addLink(FORM_URL, 'Form', false);

        // 2nd divider line
        addDivider();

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

    syncPaymentFlagFromCloud(renderDotsMenu);
  }

  async function syncPaymentFlagFromCloud(onDone) {
    const endpoint = window.TPH_BACKEND_URL || window.TPH_API_URL || API_URL;
    if (!endpoint) return;
    try {
      const res = await fetch(`${endpoint}?action=form_config`, { cache: 'no-store' });
      const data = await res.json();
      if (data && data.paymentConfig && typeof data.paymentConfig.enabled === 'boolean') {
        localStorage.setItem(PAYMENT_FLAG_KEY, String(data.paymentConfig.enabled));
        window.TPH_PAYMENT_ENABLED = data.paymentConfig.enabled;
        if (typeof onDone === 'function') onDone();
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
