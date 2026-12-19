(function () {
  const SESSION_KEYS = ["tph_admin_session", "tph_admin_session_v1"];
  const LOGIN_URL = "admin-login.html";
  const DASHBOARD_URL = "admin.html";

  function getSession() {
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
      sessionStorage.removeItem(k);
      localStorage.removeItem(k);
    });
  }

  // পুরোনো ফ্লোটিং বক্স থাকলে মুছে ফেলা
  const oldBox = document.getElementById("tphAdminControlBar");
  if (oldBox) oldBox.remove();

  const session = getSession();
  const pageName = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const nav = document.querySelector("#mainNav, .nav-links");

  if (nav) {
    nav.querySelectorAll('[data-admin-nav], .nav-logout-btn, a[href*="admin-login.html"]').forEach((el) => el.remove());

    if (!session) {
      const loginLink = document.createElement("a");
      loginLink.href = LOGIN_URL;
      loginLink.dataset.adminNav = "login";
      loginLink.className = "admin-link";
      loginLink.textContent = "Admin Login";
      nav.appendChild(loginLink);
      return;
    }

    if (pageName !== "admin.html") {
      const panelLink = document.createElement("a");
      panelLink.href = DASHBOARD_URL;
      panelLink.dataset.adminNav = "panel";
      panelLink.className = "admin-link";
      panelLink.textContent = "Admin Panel";
      nav.appendChild(panelLink);
    }

    const logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.dataset.adminNav = "logout";
    logoutBtn.className = "nav-logout-btn";
    logoutBtn.textContent = "Logout";
    logoutBtn.style.cssText =
      "background:#dc2626;color:#fff;border:1px solid #f87171;padding:6px 11px;border-radius:6px;font-size:13.5px;font-weight:700;cursor:pointer;";
    logoutBtn.addEventListener("click", () => {
      clearSession();
      location.replace(LOGIN_URL);
    });
    nav.appendChild(logoutBtn);
  }
})();
