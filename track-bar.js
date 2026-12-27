/**
 * Tech & Print Hub (Graphic Studio) - Global Ticket Tracking Bar
 * Usage: <script src="track-bar.js?v=20261228" defer></script>
 */
(function () {
  if (window.__tphTrackBarLoaded) return;
  window.__tphTrackBarLoaded = true;

  const path = (location.pathname || '').toLowerCase();
  if (
    path.endsWith('/admin.html') ||
    path.endsWith('/admin-login.html') ||
    path.endsWith('/profile.html')
  ) {
    return;
  }

  const API_URL =
    window.TPH_API_URL ||
    window.TPH_BACKEND_URL ||
    'https://script.google.com/macros/s/AKfycbzbuUO7tBoju7TOjWAI-IzoVRTnslmMvsIaucj-YJMXk5018-yJtI42oMW3K5wCMgrE/exec';

  const TICKET_PREFIX = 'TPH-';
  const APPS_CACHE_KEY = 'tph_customer_applications_v1';

  const style = document.createElement('style');
  style.textContent = `
    .tph-track-bar{background:#0f172a;color:#e2e8f0;border-bottom:1px solid rgba(148,163,184,.25);padding:8px 14px;font-family:'Inter','Hind Siliguri',system-ui,sans-serif;font-size:13px;position:relative;z-index:900;}
    .tph-track-inner{max-width:1160px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
    .tph-track-label{font-weight:700;color:#2dd4bf;white-space:nowrap;}
    .tph-track-form{display:flex;align-items:center;gap:6px;flex:1;min-width:250px;max-width:540px;}
    .tph-track-locked{display:flex;align-items:center;flex:1;min-width:180px;background:#1e293b;border:1px solid #334155;border-radius:7px;overflow:hidden;}
    .tph-track-locked:focus-within{border-color:#2dd4bf;}
    .tph-track-prefix{padding:6px 9px;background:#020617;color:#5eead4;font-weight:800;user-select:none;letter-spacing:.3px;}
    .tph-track-input{flex:1;min-width:110px;padding:6px 10px;border:none;background:transparent;color:#fff;font-size:13px;outline:none;}
    .tph-track-input::placeholder{color:#94a3b8;}
    .tph-track-btn{background:#0f766e;color:#fff;border:none;border-radius:7px;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;}
    .tph-track-btn:hover{background:#115e59;}
    .tph-track-btn:disabled{opacity:.65;cursor:not-allowed;}
    .tph-track-link{color:#cbd5e1;text-decoration:none;font-size:12.5px;white-space:nowrap;}
    .tph-track-link:hover{color:#fff;text-decoration:underline;}
    .tph-track-result{max-width:1160px;margin:8px auto 0;padding:10px 12px;border-radius:10px;background:#1e293b;border:1px solid rgba(45,212,191,.35);color:#f8fafc;font-size:12.5px;display:none;flex-direction:column;gap:8px;}
    .tph-track-result.err{border-color:#f87171;color:#fecaca;}
    .tph-track-meta-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
    .tph-st-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-weight:700;font-size:11.5px;background:#334155;color:#f8fafc;}
    .tph-st-pill.ok{background:#14532d;color:#bbf7d0;}
    .tph-st-pill.warn{background:#78350f;color:#fde68a;}
    .tph-st-pill.bad{background:#7f1d1d;color:#fecaca;}
    .tph-track-print{background:transparent;color:#2dd4bf;border:1px solid rgba(45,212,191,.45);border-radius:6px;padding:3px 9px;font-size:11.5px;font-weight:700;cursor:pointer;}
    .tph-track-print:hover{background:rgba(45,212,191,.14);}
    @media print{.tph-track-form,.tph-track-link,.tph-track-print,.tph-win-actions{display:none!important;}.tph-track-bar{background:#fff;color:#0f172a;border:none;}.tph-track-result{background:#fff;color:#0f172a;border:1px solid #cbd5e1;}}
  `;
  document.head.appendChild(style);

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function normalizeQuery(raw) {
    const s = String(raw || '').trim().toUpperCase();
    if (!s) return '';
    const digitsOnly = s.replace(/\D/g, '');
    if (/^01\d{8,9}$/.test(digitsOnly) && !s.includes('TPH')) return digitsOnly;
    const m = s.match(/TPH[\s-]*(\d+)/);
    if (m) return `${TICKET_PREFIX}${m[1]}`;
    if (digitsOnly) return `${TICKET_PREFIX}${digitsOnly}`;
    return s;
  }

  function setLockedInputValue(input, query) {
    if (!input) return;
    const norm = normalizeQuery(query);
    if (!norm) { input.value = ''; return; }
    input.value = norm.startsWith(TICKET_PREFIX) ? norm.slice(TICKET_PREFIX.length) : norm;
  }

  function statusClass(st) {
    const s = String(st || '');
    if (s.includes('সম্পূর্ণ') || s.toLowerCase().includes('completed') || s.toLowerCase().includes('paid')) return 'ok';
    if (s.includes('বাতিল') || s.toLowerCase().includes('cancel')) return 'bad';
    if (s.includes('প্রক্রিয়াধীন') || s.includes('যাচাই') || s.toLowerCase().includes('pending')) return 'warn';
    return '';
  }

  function mountBar() {
    if (document.getElementById('tphGlobalTrackBar')) return;
    const bar = document.createElement('div');
    bar.id = 'tphGlobalTrackBar';
    bar.className = 'tph-track-bar';
    bar.innerHTML = `
      <div class="tph-track-inner">
        <span class="tph-track-label">Live Track:</span>
        <form class="tph-track-form" id="tphTrackBarForm">
          <div class="tph-track-locked">
            <span class="tph-track-prefix" aria-hidden="true">TPH-</span>
            <input type="text" class="tph-track-input" id="tphTrackBarInput" inputmode="numeric" maxlength="11" placeholder="38808 বা 01XXXXXXXXX" autocomplete="off" />
          </div>
          <button type="submit" class="tph-track-btn" id="tphTrackBarBtn">খুঁজুন</button>
        </form>
        <a class="tph-track-link" href="apply.html">নতুন আবেদন →</a>
      </div>
      <div class="tph-track-result" id="tphTrackBarResult"></div>
    `;

    const header = document.querySelector('header');
    if (header && header.nextSibling) header.parentNode.insertBefore(bar, header.nextSibling);
    else if (header) header.insertAdjacentElement('afterend', bar);
    else document.body.prepend(bar);

    const params = new URLSearchParams(location.search);
    const preset = (params.get('ticket') || params.get('track') || '').trim();
    const input = document.getElementById('tphTrackBarInput');
    if (preset) {
      setLockedInputValue(input, preset);
      runLookup(preset);
    }

    document.getElementById('tphTrackBarForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runLookup(input.value.trim());
    });
  }

  function renderRecordResult(resBox, r, isOfflineFallback) {
    const status = r.status || 'Submitted';
    const total = Number(r.amountTotal ?? 0) || 0;
    const paid = Number(r.amountPaid ?? 0) || 0;
    const due = r.amountDue !== undefined && r.amountDue !== ''
      ? Number(r.amountDue)
      : Math.max(0, total - paid);

    resBox.className = 'tph-track-result';
    resBox.style.display = 'flex';
    resBox.innerHTML = `
      <div class="tph-track-meta-row">
        <div>
          <strong>${esc(r.ticketNo)}</strong> |
          নাম: <strong>${esc(r.name || r.nameBn || r.nameEn || '-')}</strong> |
          <span class="tph-st-pill ${statusClass(status)}">${esc(status)}</span> |
          Total: ৳${esc(total)} | Paid: ৳${esc(paid)} | Due: ৳${esc(due)}
          ${isOfflineFallback ? ' <span style="color:#fde68a;">(লোকাল ক্যাশ)</span>' : ''}
        </div>
        <button type="button" class="tph-track-print" onclick="window.print()">Print</button>
      </div>
      <div id="tphTrackBarCardMount"></div>
    `;

    const cardMount = resBox.querySelector('#tphTrackBarCardMount');
    if (cardMount && typeof window.TPHRenderTicketCard === 'function') {
      window.TPHRenderTicketCard(cardMount, r);
    }
  }

  async function runLookup(rawQuery) {
    const resBox = document.getElementById('tphTrackBarResult');
    const btn = document.getElementById('tphTrackBarBtn');
    const input = document.getElementById('tphTrackBarInput');
    const query = normalizeQuery(rawQuery);
    setLockedInputValue(input, query);

    if (!query) {
      resBox.className = 'tph-track-result err';
      resBox.textContent = 'অনুগ্রহ করে TPH- এর পর Ticket No (যেমন: 38808) বা মোবাইল নম্বর দিন।';
      resBox.style.display = 'flex';
      return;
    }

    btn.disabled = true;
    btn.textContent = '...';
    resBox.className = 'tph-track-result';
    resBox.textContent = 'তথ্য যাচাই করা হচ্ছে...';
    resBox.style.display = 'flex';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'track_ticket', query }),
        signal: controller.signal
      });
      const data = await resp.json();
      if (data && data.ok && data.record) {
        renderRecordResult(resBox, data.record, false);
        return;
      }

      const cached = JSON.parse(localStorage.getItem(APPS_CACHE_KEY) || '[]');
      const hit = Array.isArray(cached)
        ? cached.find((x) => normalizeQuery(x.ticketNo) === query || (x.mobile || '') === query)
        : null;
      if (hit) {
        renderRecordResult(resBox, hit, true);
      } else {
        resBox.className = 'tph-track-result err';
        resBox.textContent = 'কোনো আবেদন পাওয়া যায়নি। সঠিক Ticket No বা মোবাইল নম্বর যাচাই করুন।';
      }
    } catch (err) {
      const cached = JSON.parse(localStorage.getItem(APPS_CACHE_KEY) || '[]');
      const hit = Array.isArray(cached)
        ? cached.find((x) => normalizeQuery(x.ticketNo) === query || (x.mobile || '') === query)
        : null;
      if (hit) {
        renderRecordResult(resBox, hit, true);
      } else {
        resBox.className = 'tph-track-result err';
        resBox.textContent =
          err && err.name === 'AbortError'
            ? 'সার্ভার সাড়া দিতে দেরি করছে। আবার চেষ্টা করুন।'
            : 'সার্ভারের সাথে সংযোগ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।';
      }
    } finally {
      clearTimeout(timer);
      btn.disabled = false;
      btn.textContent = 'খুঁজুন';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar);
  else mountBar();
})();
