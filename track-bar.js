(function () {
  if (window.__TPH_TRACK_BAR_LOADED__) return;
  window.__TPH_TRACK_BAR_LOADED__ = true;

  const API_URL =
    "https://script.google.com/macros/s/AKfycbzZoNWvsAuona01bYbJsfC3hUwwh85xQoG2FF6r4DHQw5A5JQBCqo_Xoe69ngkCinby/exec";

  if (!document.getElementById("tphTrackStyle")) {
    const st = document.createElement("style");
    st.id = "tphTrackStyle";
    st.textContent = `
      .tph-track-fab {
        position: fixed;
        bottom: 24px;
        left: 24px;
        z-index: 998;
        background: #0f172a;
        color: #fff;
        border: 1px solid #334155;
        padding: 11px 16px;
        border-radius: 999px;
        font-family: "Inter", "Hind Siliguri", sans-serif;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(15, 23, 42, 0.28);
        transition: transform 0.15s ease, background 0.15s ease;
      }
      .tph-track-fab:hover {
        background: #0f766e;
        transform: translateY(-1px);
      }
      .tph-track-modal {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 3000;
        background: rgba(15, 23, 42, 0.65);
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .tph-track-modal.open {
        display: flex;
      }
      .tph-track-card {
        width: 100%;
        max-width: 470px;
        background: #fff;
        color: #0f172a;
        border-radius: 16px;
        padding: 22px;
        box-shadow: 0 20px 45px rgba(0, 0, 0, 0.3);
        font-family: "Inter", "Hind Siliguri", sans-serif;
      }
      .tph-track-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .tph-track-close {
        background: none;
        border: none;
        font-size: 20px;
        line-height: 1;
        color: #475569;
        cursor: pointer;
      }
      .tph-track-row {
        display: flex;
        gap: 8px;
        margin-top: 12px;
      }
      .tph-track-row input {
        flex: 1;
        min-width: 0;
        padding: 10px 12px;
        border: 1px solid #cbd5e1;
        border-radius: 9px;
        font-size: 14px;
        outline: none;
      }
      .tph-track-row input:focus {
        border-color: #0f766e;
      }
      .tph-track-btn {
        background: #0f766e;
        color: #fff;
        border: none;
        padding: 10px 16px;
        border-radius: 9px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .tph-track-btn:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .tph-track-result {
        margin-top: 14px;
        padding: 13px 14px;
        border-radius: 10px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        font-size: 13.5px;
        line-height: 1.65;
        display: none;
      }
      .tph-track-badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        background: #ccfbf1;
        color: #0f766e;
        font-weight: 700;
        font-size: 12.5px;
      }
      @media (max-width: 640px) {
        .tph-track-fab {
          bottom: 16px;
          left: 16px;
          padding: 10px 14px;
          font-size: 13px;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function mount() {
    if (document.getElementById("tphTrackFab")) return;

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "tphTrackFab";
    fab.className = "tph-track-fab";
    fab.textContent = "🔍 Track Application";

    const modal = document.createElement("div");
    modal.id = "tphTrackModal";
    modal.className = "tph-track-modal";
    modal.innerHTML = `
      <div class="tph-track-card" role="dialog" aria-modal="true" aria-label="Track Application">
        <div class="tph-track-head">
          <strong style="font-size:16px;">আবেদন স্ট্যাটাস ট্র্যাক করুন</strong>
          <button type="button" class="tph-track-close" id="tphTrackClose" aria-label="Close">✕</button>
        </div>
        <p style="font-size:13px;color:#475569;margin-top:4px;">
          আপনার <strong>Ticket No</strong> (যেমন <code>TPH-00001</code>) বা মোবাইল নম্বর দিন।
        </p>
        <div class="tph-track-row">
          <input type="text" id="tphTrackInput" placeholder="e.g. TPH-00001 বা 017XXXXXXXX" />
          <button type="button" class="tph-track-btn" id="tphTrackGo">Search</button>
        </div>
        <div class="tph-track-result" id="tphTrackResult"></div>
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(modal);

    const input = modal.querySelector("#tphTrackInput");
    const goBtn = modal.querySelector("#tphTrackGo");
    const closeBtn = modal.querySelector("#tphTrackClose");
    const resBox = modal.querySelector("#tphTrackResult");

    const closeModal = () => modal.classList.remove("open");

    fab.addEventListener("click", () => {
      modal.classList.add("open");
      const pageInput = document.getElementById("trackCode") || document.getElementById("trackInput");
      if (pageInput && pageInput.value.trim() && !input.value.trim()) {
        input.value = pageInput.value.trim();
      }
      setTimeout(() => input.focus(), 50);
    });

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    closeBtn.addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    });

    async function runSearch() {
      const q = input.value.trim();
      if (!q) return;

      goBtn.disabled = true;
      resBox.style.display = "block";
      resBox.style.borderColor = "#e2e8f0";
      resBox.style.background = "#f8fafc";
      resBox.textContent = "খোঁজা হচ্ছে...";

      try {
        const resp = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "track_ticket", query: q })
        });
        const data = await resp.json();

        if (!data || !data.ok || !data.record) {
          resBox.style.borderColor = "#fecaca";
          resBox.style.background = "#fef2f2";
          resBox.innerHTML = `<span style="color:#b91c1c;font-weight:600;">${escapeHtml(data?.error || "কোনো আবেদন পাওয়া যায়নি।")}</span>`;
          return;
        }

        const r = data.record;
        const total = Number(r.amountTotal || 0);
        const paid = Number(r.amountPaid || 0);
        const due = r.amountDue !== undefined ? Number(r.amountDue || 0) : Math.max(0, total - paid);

        resBox.style.borderColor = "#99f6e4";
        resBox.style.background = "#f0fdfa";
        resBox.innerHTML = `
          <div><strong>Ticket No:</strong> ${escapeHtml(r.ticketNo || q)}</div>
          <div><strong>নাম:</strong> ${escapeHtml(r.name || "-")}</div>
          <div><strong>সেবা:</strong> ${escapeHtml(r.mainCategory || "")}${r.service ? " — " + escapeHtml(r.service) : ""}</div>
          <div><strong>স্ট্যাটাস:</strong> <span class="tph-track-badge">${escapeHtml(r.status || "অপেক্ষমাণ")}</span></div>
          <div><strong>টাকার হিসাব:</strong> Total ${escapeHtml(total)} ৳ | Paid ${escapeHtml(paid)} ৳ | Due ${escapeHtml(due)} ৳</div>
          ${r.updatedBy ? `<div><strong>আপডেট করেছেন:</strong> ${escapeHtml(r.updatedBy)}</div>` : ""}
          <div style="font-size:12px;color:#64748b;margin-top:4px;">সর্বশেষ আপডেট: ${escapeHtml(r.lastUpdated || "-")}</div>
        `;
      } catch (_) {
        resBox.style.borderColor = "#fecaca";
        resBox.style.background = "#fef2f2";
        resBox.innerHTML = `<span style="color:#b91c1c;font-weight:600;">সার্ভারে সংযোগ করা যাচ্ছে না।</span>`;
      } finally {
        goBtn.disabled = false;
      }
    }

    goBtn.addEventListener("click", runSearch);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runSearch();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
