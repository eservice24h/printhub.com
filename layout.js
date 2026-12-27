(function () {
  if (window.__tphLayoutLoaded) return;
  window.__tphLayoutLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    header.tph-header-3d {
      background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
      color: #fff;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 6px 18px rgba(9, 14, 26, 0.35);
      border-bottom: 1px solid rgba(251, 191, 36, 0.25);
    }
    .tph-nav-container {
      max-width: 1160px;
      margin: auto;
      padding: 0 16px;
      min-height: 58px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      position: relative;
    }
    .tph-brand { display: flex; flex-direction: column; text-decoration: none; color: #fff; flex-shrink: 0; }
    .tph-brand h1 { font-size: 19px; font-weight: 700; line-height: 1.1; margin: 0; }
    .tph-brand span { font-size: 10.5px; color: #fbbf24; margin-top: 1px; font-weight: 600; }

    .tph-nav-links {
      display: flex;
      gap: 7px;
      align-items: center;
      list-style: none;
      flex-wrap: nowrap;
      margin: 0 0 0 auto;
      padding: 0;
    }
    .tph-nav-links a {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #e2e8f0;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      padding: 6px 11px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 3px 0 rgba(2, 6, 23, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.16);
      transition: transform 0.14s ease, background 0.14s ease;
      white-space: nowrap;
    }
    .tph-nav-links a:hover {
      transform: translateY(-1px);
      background: rgba(37, 99, 235, 0.35);
      color: #fff;
    }
    .tph-nav-links a.active {
      background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
      border-color: #93c5fd;
      color: #fff;
    }

    /* Hamburger Button & Menu */
    .tph-menu-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      z-index: 1200;
    }
    .tph-hamburger-btn {
      width: 38px;
      height: 38px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.22);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .tph-hamburger-btn:hover { background: rgba(255, 255, 255, 0.22); }

    /* Unified Footer */
    .bopp-footer {
      width: 100%;
      background: #090e1a;
      color: #cbd5e1;
      margin-top: auto;
      border-top: 1px solid rgba(148, 163, 184, 0.16);
    }
    .bopp-footer-inner { max-width: 1160px; margin: auto; padding: 28px 20px 22px; }
    .bopp-footer-brand { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
    .bopp-footer-icon {
      width: 34px; height: 34px; border-radius: 8px;
      background: #f59e0b; color: #090e1a;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 16px; flex-shrink: 0;
    }
    .bopp-footer-brand h4 { margin: 0; color: #fff; font-size: 18px; font-weight: 700; }
    .bopp-footer-tagline { margin: 0 0 22px; color: #94a3b8; font-size: 13.5px; line-height: 1.6; }
    .bopp-footer-section { margin-bottom: 20px; }
    .bopp-footer-section h5 { margin: 0 0 10px; color: #fff; font-size: 15px; font-weight: 700; }
    .bopp-footer-contact, .bopp-footer-links { list-style: none; margin: 0; padding: 0; }
    .bopp-footer-contact li { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 9px; font-size: 13.5px; line-height: 1.5; color: #cbd5e1; }
    .bopp-footer-contact .ico { color: #f59e0b; flex-shrink: 0; }
    .bopp-footer-links li { margin-bottom: 8px; font-size: 13.5px; }
    .bopp-footer a { color: #cbd5e1; text-decoration: none; }
    .bopp-footer a:hover { color: #fbbf24; }
    .bopp-footer-email-highlight {
      margin-top: 16px; padding: 14px 16px; border-radius: 12px;
      background: linear-gradient(135deg, rgba(37, 99, 235, 0.18), rgba(245, 158, 11, 0.16));
      border: 1px solid rgba(251, 191, 36, 0.55);
      border-left: 4px solid #f59e0b;
      display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;
    }
    .bopp-footer-email-tag {
      display: inline-block; font-size: 11px; font-weight: 700; color: #090e1a;
      background: #fbbf24; padding: 2px 8px; border-radius: 999px; margin-bottom: 6px;
    }
    .bopp-footer-email-copy p { margin: 0; color: #f8fafc; font-size: 13.5px; font-weight: 600; }
    .bopp-footer-email-btn {
      display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px; border-radius: 8px;
      background: #f59e0b; color: #090e1a !important; font-size: 13px; font-weight: 700;
      text-decoration: none; white-space: nowrap;
    }
    .bopp-footer-email-btn:hover { background: #fbbf24; }
    .bopp-footer-bottom {
      margin-top: 22px; padding-top: 16px; border-top: 1px solid rgba(148, 163, 184, 0.16);
      text-align: center; font-size: 12.5px; color: #94a3b8; display: flex; flex-direction: column; gap: 6px;
    }
    .bopp-footer-owner { color: #fbbf24; font-weight: 600; }

    @media (min-width: 900px) {
      .bopp-footer-inner { display: grid; grid-template-columns: 1.2fr 1.2fr 1fr; gap: 20px 32px; align-items: start; }
      .bopp-footer-brand { grid-column: 1; margin-bottom: 6px; }
      .bopp-footer-tagline { grid-column: 1; grid-row: 2; margin-bottom: 0; }
      .bopp-footer-section:nth-of-type(1) { grid-column: 2; grid-row: 1 / span 2; margin-bottom: 0; }
      .bopp-footer-section:nth-of-type(2) { grid-column: 3; grid-row: 1 / span 2; margin-bottom: 0; }
      .bopp-footer-email-highlight { grid-column: 1 / -1; margin-top: 4px; }
      .bopp-footer-bottom { grid-column: 1 / -1; margin-top: 8px; }
    }
    @media (max-width: 768px) {
      .tph-nav-links { display: none !important; }
      .bopp-footer-email-btn { width: 100%; justify-content: center; }
    }
    @media print { .bopp-footer { display: none !important; } }
  `;
  document.head.appendChild(style);

  const currentPage = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isActive = (href) => (currentPage === href.toLowerCase() ? 'class="active"' : '');

  const hamburgerSVG = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <line x1="3" y1="12" x2="21" y2="12"></line>
      <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  `;

  const headerHTML = `
    <header class="tph-header-3d">
      <div class="tph-nav-container">
        <a href="index.html" class="tph-brand">
          <h1>Tech &amp; Print Hub</h1>
          <span>Graphic Studio</span>
        </a>
        <ul class="tph-nav-links" id="navLinks">
          <li><a href="index.html" ${isActive('index.html')}><span>Home</span></a></li>
          <li><a href="digital-eservice.html" ${isActive('digital-eservice.html')}><span>e-services</span></a></li>
          <li><a href="design-printing.html" ${isActive('design-printing.html')}><span>Graphic Section</span></a></li>
          <li><a href="tools.html" ${isActive('tools.html')}><span>Tools</span></a></li>
        </ul>
      </div>
    </header>
  `;

  const footerHTML = `
    <footer class="bopp-footer">
      <div class="bopp-footer-inner">
        <div class="bopp-footer-brand">
          <span class="bopp-footer-icon" aria-hidden="true">🖨️</span>
          <h4>Tech &amp; Print Hub</h4>
        </div>
        <p class="bopp-footer-tagline">প্রয়োজনীয় সকল প্রকার ডকুমেন্ট প্রস্তুত ও সরবরাহকারী—ডিজিটাল ই-সেবা, গ্রাফিক্স ডিজাইন ও প্রিন্টিংয়ের নির্ভরযোগ্য প্ল্যাটফর্ম।</p>

        <div class="bopp-footer-section">
          <h5>যোগাযোগ</h5>
          <ul class="bopp-footer-contact">
            <li><span class="ico">📞</span><a href="tel:+8809638457046">+8809638457046</a></li>
            <li><span class="ico">💬</span><a href="https://wa.me/8801781230028" target="_blank" rel="noopener">WhatsApp: +880 1781-230028</a></li>
            <li><span class="ico">✉️</span><a href="mailto:techprinthub2022@gmail.com">techprinthub2022@gmail.com</a></li>
            <li><span class="ico">📍</span><span>South Side Of BIDC more, Vagger Para, Palash-1610, Narsingdi.</span></li>
          </ul>
        </div>

        <div class="bopp-footer-section">
          <h5>দ্রুত লিংক</h5>
          <ul class="bopp-footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="digital-eservice.html">e-services</a></li>
            <li><a href="design-printing.html">Graphic Section</a></li>
            <li><a href="tools.html">Tools</a></li>
            <li><a href="apply.html">Application / Tracking</a></li>
            <li><a href="contact.html">Contact</a></li>
            <li><a href="admin-login.html">অ্যাডমিন লগইন</a></li>
          </ul>
        </div>

        <div class="bopp-footer-email-highlight">
          <div class="bopp-footer-email-copy">
            <span class="bopp-footer-email-tag">ডেডিকেটেড ডকুমেন্ট ডেস্ক</span>
            <p>দ্রুত ডকুমেন্ট প্রস্তুত, ফাইল পাঠানো ও ডেলিভারির জন্য আমাদের ডেডিকেটেড ইমেইলে যোগাযোগ করুন।</p>
          </div>
          <a href="mailto:techprinthub2022@gmail.com" class="bopp-footer-email-btn">✉️ techprinthub2022@gmail.com</a>
        </div>

        <div class="bopp-footer-bottom">
          <div>&copy; 2026 Tech &amp; Print Hub (Graphic Studio)</div>
          <div class="bopp-footer-owner">Operated by Istiake Mahin</div>
        </div>
      </div>
    </footer>
  `;

  function replaceDotsIconWithHamburger() {
    const dotsBtn = document.querySelector('.tph-dots-btn');
    if (dotsBtn) {
      dotsBtn.setAttribute('aria-label', 'Menu');
      dotsBtn.innerHTML = hamburgerSVG;
    }
  }

  function injectLayout() {
    const hdrSpot = document.getElementById('tph-header');
    if (hdrSpot) hdrSpot.innerHTML = headerHTML;
    else if (!document.querySelector('header.tph-header-3d')) {
      document.body.insertAdjacentHTML('afterbegin', headerHTML);
    }

    const ftrSpot = document.getElementById('tph-footer');
    if (ftrSpot) ftrSpot.innerHTML = footerHTML;
    else if (!document.querySelector('footer.bopp-footer')) {
      document.body.insertAdjacentHTML('beforeend', footerHTML);
    }

    replaceDotsIconWithHamburger();
    setTimeout(replaceDotsIconWithHamburger, 120);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectLayout);
  } else {
    injectLayout();
  }
})();
