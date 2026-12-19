(function () {
  const SESSION_KEYS = ["tph_admin_session", "tph_admin_session_v1"];
  const STATE_KEY = "tph_admin_state_v1";
  const LOGIN_URL = "admin-login.html";
  const DASHBOARD_URL = "admin.html";
  const BACKEND_URL = "https://script.google.com/macros/s/AKfycbx4pdMuALru7-oDbGKpA4m3Qr-qXZEs9UgzyGm5gLz8s1x-AaM6-UEsYTOtGnxt6cm5/exec";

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

  const session = getSession();
  const pageName = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  const nav = document.querySelector("#mainNav, .nav-links");
  if (nav) {
    // শুধু আগের ডায়নামিক admin-nav ও login লিংক পরিষ্কার (active admin-link রাখা হবে)
    nav.querySelectorAll('[data-admin-nav], .nav-logout-btn, a[href*="admin-login.html"]').forEach((el) => {
      el.remove();
    });

    if (!session) {
      const loginLink = document.createElement("a");
      loginLink.href = LOGIN_URL;
      loginLink.dataset.adminNav = "login";
      loginLink.className = "admin-link";
      loginLink.textContent = "Admin Login";
      nav.appendChild(loginLink);
    } else {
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
  }

  if (!session) return;

  function loadState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || "{}") || {}; } catch (_) { return {}; }
  }

  async function syncState(next) {
    localStorage.setItem(STATE_KEY, JSON.stringify(next));
    if (!session.token) return false;
    try {
      const res = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "sync", token: session.token, state: next })
      });
      const data = await res.json();
      return !!data.ok;
    } catch (_) {
      return false;
    }
  }

  if (pageName !== "admin.html" && !document.getElementById("tphSectorAdminBar")) {
    const sectorMap = {
      "index.html": "Home Sector",
      "digital-eservice.html": "Digital e-Service Sector",
      "design-printing.html": "Design & Printing Sector",
      "tools.html": "Free Tools Sector",
      "contact.html": "Contact Sector"
    };
    const sectorTitle = sectorMap[pageName] || "Admin Sector";
    const header = document.querySelector("header");

    const strip = document.createElement("div");
    strip.id = "tphSectorAdminBar";
    strip.style.cssText =
      "background:#0f172a;color:#e2e8f0;border-bottom:2px solid #14b8a6;padding:8px 16px;font-size:13px;";
    strip.innerHTML = `
      <div style="max-width:1120px;margin:auto;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <span style="background:#0f766e;color:#fff;padding:2px 8px;border-radius:999px;font-weight:700;font-size:11px;">ADMIN MODE</span>
          <strong style="margin-left:6px;">${sectorTitle}</strong>
          <span style="color:#94a3b8;margin-left:6px;">(${session.email || session.user || "Admin"})</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="${DASHBOARD_URL}" style="background:#14b8a6;color:#0f172a;text-decoration:none;padding:5px 11px;border-radius:7px;font-weight:700;">Open Panel</a>
          <button type="button" id="tphSectorSyncBtn" style="background:#0f766e;color:#fff;border:none;padding:5px 11px;border-radius:7px;font-weight:600;cursor:pointer;">Sync Sheet</button>
        </div>
      </div>
    `;
    if (header && header.nextSibling) header.parentNode.insertBefore(strip, header.nextSibling);
    else document.body.prepend(strip);

    document.getElementById("tphSectorSyncBtn").addEventListener("click", async () => {
      const ok = await syncState(loadState());
      alert(ok ? "Google Sheets-এর সাথে সিঙ্ক হয়েছে।" : "লোকালি সিঙ্ক হয়েছে।");
    });
  }
})();
