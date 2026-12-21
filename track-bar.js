/**
 * Tech & Print Hub (Graphic Studio) - Global Ticket Tracking Bar
 * Usage: <script src="track-bar.js?v=20261221" defer></script>
 */
(function () {
  if (window.__tphTrackBarLoaded) return;
  window.__tphTrackBarLoaded = true;

  const API_URL =
    window.TPH_API_URL ||
    window.TPH_BACKEND_URL ||
    "https://script.google.com/macros/s/AKfycbyC51-iRw6Q1z8PVOKZxe3tqSpROBhe4GKNVwWHSxEiVZX_b2pwzWEuBtW7ggQLUlo/exec";

  const style = document.createElement("style");
  style.textContent = `
    .tph-track-bar{
      background:#0f172a;
      color:#e2e8f0;
      border-bottom:1px solid rgba(148,163,184,.25);
      padding:8px 14px;
      font-family:'Inter','Hind Siliguri',system-ui,sans-serif;
      font-size:13px;
      position:relative;
      z-index:900;
    }
    .tph-track-inner{
      max-width:1160px;
      margin:0 auto;
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      flex-wrap:wrap;
    }
    .tph-track-label{
      font-weight:700;
      color:#2dd4bf;
      white-space:nowrap;
    }
    .tph-track-form{
      display:flex;
      align-items:center;
      gap:6px;
      flex:1;
      min-width:240px;
      max-width:520px;
    }
    .tph-track-input{
      flex:1;
      min-width:150px;
      padding:6px 10px;
      border-radius:7px;
      border:1px solid #334155;
      background:#1e293b;
      color:#fff;
      font-size:13px;
      outline:none;
    }
    .tph-track-input::placeholder{color:#94a3b8;}
    .tph-track-input:focus{border-color:#2dd4bf;}
    .tph-track-btn{
      background:#0f766e;
      color:#fff;
      border:none;
      border-radius:7px;
      padding:6px 12px;
      font-size:13px;
      font-weight:700;
      cursor:pointer;
      white-space:nowrap;
    }
    .tph-track-btn:hover{background:#115e59;}
    .tph-track-btn:disabled{opacity:.65;cursor:not-allowed;}
    .tph-track-link{
      color:#cbd5e1;
      text-decoration:none;
      font-size:12.5px;
      white-space:nowrap;
    }
    .tph-track-link:hover{color:#fff;text-decoration:underline;}
    .tph-track-result{
      max-width:1160px;
      margin:8px auto 0;
      padding:8px 12px;
      border-radius:8px;
      background:#1e293b;
      border:1px solid rgba(45,212,191,.35);
      color:#f8fafc;
      font-size:12.5px;
      display:none;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      flex-wrap:wrap;
    }
    .tph-track-result.err{
      border-color:#f87171;
      color:#fecaca;
    }
    .tph-st-pill{
      display:inline-block;
      padding:2px 8px;
      border-radius:999px;
      font-weight:700;
      font-size:11.5px;
      background:#334155;
      color:#f8fafc;
    }
    .tph-st-pill.ok{background:#14532d;color:#bbf7d0;}
    .tph-st-pill.warn{background:#78350f;color:#fde68a;}
    .tph-st-pill.bad{background:#7f1d1d;color:#fecaca;}
    .tph-track-print{
      background:transparent;
      color:#2dd4bf;
      border:1px solid rgba(45,212,191,.45);
      border-radius:6px;
      padding:3px 9px;
      font-size:11.5px;
      font-weight:700;
      cursor:pointer;
    }
    .tph-track-print:hover{background:rgba(45,212,191,.14);}
    @media print{
      .tph-track-form, .tph-track-link, .tph-track-print{display:none!important;}
      .tph-track-bar{background:#fff;color:#0f172a;border:none;}
      .tph-track-result{background:#fff;color:#0f172a;border:1px solid #cbd5e1;}
    }
  `;
  document.head.appendChild(style);

  function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }

  function statusClass(st) {
    const s = String(st || "");
    if (s.includes("সম্পূর্ণ") || s.toLowerCase().includes("completed")) return "ok";
    if (s.includes("বাতিল") || s.toLowerCase().includes("cancel")) return "bad";
    if (s.includes("প্রক্রিয়াধীন") || s.includes("যাচাই") || s.toLowerCase().includes("pending")) return "warn";
    return "";
  }

  function mountBar() {
    if (document.getElementById("tphGlobalTrackBar")) return;

    const bar = document.createElement("div");
    bar.id = "tphGlobalTrackBar";
    bar.className = "tph-track-bar";
    bar.innerHTML = `
      <div class="tph-track-inner">
        <span class="tph-track-label">Live Track:</span>
        <form class="tph-track-form" id="tphTrackBarForm">
          <input
            type="text"
            class="tph-track-input"
            id="tphTrackBarInput"
            placeholder="Ticket No (TPH-00001) বা মোবাইল নম্বর..."
            autocomplete="off"
          />
          <button type="submit" class="tph-track-btn" id="tphTrackBarBtn">খুঁজুন</button>
        </form>
        <a class="tph-track-link" href="apply.html">নতুন আবেদন →</a>
      </div>
      <div class="tph-track-result" id="tphTrackBarResult"></div>
    `;

    const header = document.querySelector("header");
    if (header && header.nextSibling) {
      header.parentNode.insertBefore(bar, header.nextSibling);
    } else if (header) {
      header.insertAdjacentElement("afterend", bar);
    } else {
      document.body.prepend(bar);
    }

    const params = new URLSearchParams(location.search);
    const preset = (params.get("ticket") || params.get("track") || "").trim();
    const input = document.getElementById("tphTrackBarInput");
    if (preset) {
      input.value = preset;
      runLookup(preset);
    }

    document.getElementById("tphTrackBarForm").addEventListener("submit", function (e) {
      e.preventDefault();
      runLookup(input.value.trim());
    });
  }

  async function runLookup(query) {
    const resBox = document.getElementById("tphTrackBarResult");
    const btn = document.getElementById("tphTrackBarBtn");
    if (!query) {
      resBox.className = "tph-track-result err";
      resBox.textContent = "অনুগ্রহ করে Ticket No (যেমন: TPH-00001) বা মোবাইল নম্বর দিন।";
      resBox.style.display = "flex";
      return;
    }

    btn.disabled = true;
    btn.textContent = "...";
    resBox.className = "tph-track-result";
    resBox.textContent = "তথ্য যাচাই করা হচ্ছে...";
    resBox.style.display = "flex";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const resp = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "track_ticket", query: query }),
        signal: controller.signal
      });
      const data = await resp.json();

      if (!data || !data.ok || !data.record) {
        resBox.className = "tph-track-result err";
        resBox.textContent = "কোনো আবেদন পাওয়া যায়নি। সঠিক Ticket No বা মোবাইল নম্বর যাচাই করুন।";
        return;
      }

      const r = data.record;
      const status = r.status || "অপেক্ষমাণ";
      const total = Number(r.amountTotal ?? 0) || 0;
      const paid = Number(r.amountPaid ?? 0) || 0;
      const due = r.amountDue !== undefined && r.amountDue !== "" ? Number(r.amountDue) : Math.max(0, total - paid);

      resBox.className = "tph-track-result";
      resBox.innerHTML =
        `<div>` +
        `<strong>${esc(r.ticketNo)}</strong> | ` +
        `নাম: <strong>${esc(r.name)}</strong> | ` +
        `সার্ভিস: ${esc(r.service)} | ` +
        `<span class="tph-st-pill ${statusClass(status)}">${esc(status)}</span> | ` +
        `Total: ৳${esc(total)} | Paid: ৳${esc(paid)} | Due: ৳${esc(due)}` +
        `</div>` +
        `<button type="button" class="tph-track-print" onclick="window.print()">Print</button>`;
    } catch (err) {
      resBox.className = "tph-track-result err";
      resBox.textContent =
        err && err.name === "AbortError"
          ? "সার্ভার সাড়া দিতে দেরি করছে। আবার চেষ্টা করুন।"
          : "সার্ভারের সাথে সংযোগ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।";
    } finally {
      clearTimeout(timer);
      btn.disabled = false;
      btn.textContent = "খুঁজুন";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountBar);
  } else {
    mountBar();
  }
})();
