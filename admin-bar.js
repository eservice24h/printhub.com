(function () {
  const SESSION_KEY = "tph_admin_session_v1";
  const STATE_KEY = "tph_admin_state_v1";

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.loggedIn) return null;
      if (data.expiresAt && Date.now() > Number(data.expiresAt)) return null;
      return data;
    } catch (_) {
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  }

  function syncNavLinks(session) {
    const nav = document.getElementById("mainNav");
    if (!nav) return;

    const existingPanel = nav.querySelector('a[data-admin-nav="panel"]');
    const existingLogout = nav.querySelector('a[data-admin-nav="logout"]');
    const loginLink = nav.querySelector('a.admin-link, a[href*="admin-login.html"], a[href*="admin.html"]');

    if (!session) {
      if (existingPanel) existingPanel.remove();
      if (existingLogout) existingLogout.remove();
      if (loginLink) {
        loginLink.href = "admin-login.html";
        loginLink.textContent = "Admin Login";
      }
      return;
    }

    // লগইন থাকলে: Admin Panel + Admin Login (অথবা Logout) পাশাপাশি থাকবে
    let targetAnchor = loginLink || nav.lastElementChild;

    let panelLink = existingPanel;
    if (!panelLink) {
      panelLink = document.createElement("a");
      panelLink.href = "admin.html";
      panelLink.dataset.adminNav = "panel";
      panelLink.className = "admin-link";
      panelLink.textContent = "Admin Panel";
      if (targetAnchor && targetAnchor.parentNode === nav) {
        nav.insertBefore(panelLink, targetAnchor);
      } else {
        nav.appendChild(panelLink);
      }
    }

    if (loginLink) {
      loginLink.href = "admin-login.html";
      loginLink.textContent = "Admin Login";
      loginLink.classList.add("admin-link");
    }

    if (!existingLogout) {
      const logoutLink = document.createElement("a");
      logoutLink.href = "#logout";
      logoutLink.dataset.adminNav = "logout";
      logoutLink.textContent = "Logout";
      logoutLink.style.background = "rgba(239, 68, 68, 0.22)";
      logoutLink.style.border = "1px solid rgba(248, 113, 113, 0.6)";
      logoutLink.style.color = "#fecaca";
      logoutLink.addEventListener("click", function (e) {
        e.preventDefault();
        clearSession();
        window.location.href = "admin-login.html";
      });
      nav.appendChild(logoutLink);
    }
  }

  function mountAdminControlBar(session) {
    if (!session || document.getElementById("tphAdminControlBar")) return;

    const bar = document.createElement("div");
    bar.id = "tphAdminControlBar";
    bar.style.cssText = [
      "position:fixed",
      "left:16px",
      "bottom:20px",
      "z-index:1200",
      "background:#0f172a",
      "color:#f8fafc",
      "border:1px solid #0f766e",
      "border-radius:12px",
      "padding:10px 14px",
      "box-shadow:0 8px 24px rgba(15,23,42,0.3)",
      "display:flex",
      "align-items:center",
      "gap:10px",
      "font-size:13px"
    ].join(";");

    const label = document.createElement("span");
    label.innerHTML = `<strong style="color:#2dd4bf;">ADMIN MODE</strong> (${session.user || "Admin"})`;

    const dashBtn = document.createElement("a");
    dashBtn.href = "admin.html";
    dashBtn.textContent = "Open Panel";
    dashBtn.style.cssText = "background:#0f766e;color:#fff;text-decoration:none;padding:5px 10px;border-radius:8px;font-weight:600;";

    const noticeBtn = document.createElement("button");
    noticeBtn.type = "button";
    noticeBtn.textContent = "Edit Notice";
    noticeBtn.style.cssText = "background:#1e293b;color:#e2e8f0;border:1px solid #475569;padding:5px 10px;border-radius:8px;cursor:pointer;font-weight:600;";
    noticeBtn.addEventListener("click", function () {
      const noticeEl = document.querySelector("[data-admin-notice]") || document.getElementById("noticeText");
      const current = noticeEl ? noticeEl.textContent : "";
      const next = prompt("নতুন নোটিশ লিখুন:", current);
      if (next === null) return;
      const trimmed = next.trim();
      if (!trimmed) return;
      if (noticeEl) noticeEl.textContent = trimmed;
      try {
        const st = JSON.parse(localStorage.getItem(STATE_KEY) || "{}");
        st.notice = trimmed;
        localStorage.setItem(STATE_KEY, JSON.stringify(st));
      } catch (_) {}
    });

    bar.appendChild(label);
    bar.appendChild(dashBtn);
    bar.appendChild(noticeBtn);
    document.body.appendChild(bar);
  }

  const session = getSession();
  syncNavLinks(session);
  mountAdminControlBar(session);
})();
