/**
 * Tech & Print Hub - Shared Window-Style QR Ticket Card
 * Usage: <script src="ticket-card.js?v=20261228" defer></script>
 */
(function () {
  if (window.TPHRenderTicketCard) return;

  const STYLE_ID = 'tph-window-ticket-card-style';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .tph-win-card-wrap {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 10px;
      }
      .tph-win-card {
        width: 100%;
        max-width: 470px;
        border-radius: 18px;
        background: #072947;
        color: #ffffff;
        overflow: hidden;
        box-shadow: 0 14px 30px rgba(7, 41, 71, 0.28);
        border: 1px solid rgba(255, 255, 255, 0.14);
        font-family: 'Inter', 'Hind Siliguri', sans-serif;
      }
      .tph-win-topbar {
        background: #020617;
        padding: 11px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .tph-win-dots {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .tph-win-dot {
        width: 12px;
        height: 12px;
        border-radius: 999px;
        display: inline-block;
      }
      .tph-win-dot.red { background: #ef4444; }
      .tph-win-dot.yellow { background: #eab308; }
      .tph-win-dot.green { background: #22c55e; }
      .tph-win-status {
        font-size: 13px;
        font-weight: 700;
        color: #f8fafc;
        white-space: nowrap;
      }
      .tph-win-body {
        padding: 18px;
        display: grid;
        grid-template-columns: 126px 1fr;
        gap: 18px;
        align-items: center;
      }
      .tph-win-qr-box {
        width: 126px;
        height: 126px;
        background: #ffffff;
        border-radius: 10px;
        padding: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: inset 0 0 0 1px #cbd5e1;
      }
      .tph-win-qr-box img,
      .tph-win-qr-box canvas {
        width: 100% !important;
        height: 100% !important;
        object-fit: contain;
        display: block;
      }
      .tph-win-meta {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
      }
      .tph-win-field-label {
        font-size: 12.5px;
        font-weight: 700;
        color: #cbd5e1;
        line-height: 1.2;
      }
      .tph-win-field-val {
        font-size: 14px;
        font-weight: 700;
        color: #ffffff;
        word-break: break-word;
        line-height: 1.35;
      }
      .tph-win-ticket-val {
        font-size: 15px;
        font-weight: 800;
        color: #5eead4;
        letter-spacing: 0.3px;
      }
      .tph-win-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .tph-win-btn {
        border: none;
        border-radius: 8px;
        padding: 7px 12px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        background: #0f766e;
        color: #ffffff;
      }
      .tph-win-btn.secondary {
        background: #0f172a;
        border: 1px solid #cbd5e1;
      }
      @media (max-width: 480px) {
        .tph-win-body {
          grid-template-columns: 1fr;
          justify-items: center;
          text-align: center;
        }
      }
      @media print {
        .tph-win-actions { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function formatTicketTPH(raw) {
    const s = String(raw || '').trim().toUpperCase();
    if (!s) return 'TPH-00000';
    const m = s.match(/TPH[\s-]*(\d+)/);
    if (m) return `TPH-${m[1]}`;
    const digits = s.replace(/\D/g, '');
    return digits ? `TPH-${digits}` : s;
  }

  function buildQrPayload(record, ticketNo) {
    const origin = location.origin && location.origin !== 'null' ? location.origin : '';
    const trackUrl = origin
      ? `${origin}/apply.html?ticket=${encodeURIComponent(ticketNo)}`
      : `apply.html?ticket=${encodeURIComponent(ticketNo)}`;

    return JSON.stringify({
      brand: 'Tech & Print Hub',
      ticketNo,
      status: record.status || 'Submitted',
      name: record.name || record.nameBn || record.nameEn || '-',
      mobile: record.mobile || '-',
      service: record.service || '',
      url: trackUrl
    });
  }

  function renderQrIntoBox(boxEl, payloadText) {
    boxEl.innerHTML = '';
    const encoded = encodeURIComponent(payloadText);

    if (typeof window.QRCode === 'function') {
      const holder = document.createElement('div');
      boxEl.appendChild(holder);
      try {
        new window.QRCode(holder, {
          text: payloadText,
          width: 110,
          height: 110,
          correctLevel: window.QRCode.CorrectLevel.M
        });
        return;
      } catch (_) {
        boxEl.innerHTML = '';
      }
    }

    const img = document.createElement('img');
    img.alt = 'Ticket QR Code';
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encoded}`;
    boxEl.appendChild(img);
  }

  function downloadCardPng(record, ticketNo, qrBoxEl) {
    const canvas = document.createElement('canvas');
    canvas.width = 940;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#072947';
    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, 36);
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, canvas.width, 96);

    const dots = [
      { x: 46, c: '#ef4444' },
      { x: 84, c: '#eab308' },
      { x: 122, c: '#22c55e' }
    ];
    dots.forEach((d) => {
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(d.x, 48, 14, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 30px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Status : ${record.status || 'Submitted'}`, 896, 58);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(48, 152, 260, 260, 22);
    ctx.fill();

    const qrImg = qrBoxEl.querySelector('img');
    const qrCanvas = qrBoxEl.querySelector('canvas');
    const drawTextAndSave = () => {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 28px Inter, sans-serif';
      ctx.fillText('Name', 356, 185);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 34px Hind Siliguri, Inter, sans-serif';
      ctx.fillText(String(record.name || record.nameBn || record.nameEn || '-').slice(0, 28), 356, 232);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 26px Inter, sans-serif';
      ctx.fillText('Mobile', 356, 288);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 30px Inter, sans-serif';
      ctx.fillText(String(record.mobile || '-'), 356, 328);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 26px Inter, sans-serif';
      ctx.fillText('Ticket No -', 356, 382);

      ctx.fillStyle = '#5eead4';
      ctx.font = '800 36px Inter, sans-serif';
      ctx.fillText(ticketNo, 356, 426);

      const link = document.createElement('a');
      link.download = `${ticketNo.replace(/\s+/g, '')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    if (qrCanvas) {
      ctx.drawImage(qrCanvas, 62, 166, 232, 232);
      drawTextAndSave();
    } else if (qrImg && qrImg.complete) {
      try {
        ctx.drawImage(qrImg, 62, 166, 232, 232);
      } catch (_) {}
      drawTextAndSave();
    } else if (qrImg) {
      qrImg.crossOrigin = 'anonymous';
      qrImg.onload = () => {
        try { ctx.drawImage(qrImg, 62, 166, 232, 232); } catch (_) {}
        drawTextAndSave();
      };
      qrImg.onerror = drawTextAndSave;
    } else {
      drawTextAndSave();
    }
  }

  window.TPHRenderTicketCard = function (container, record, options = {}) {
    if (!container || !record) return;
    injectStyles();

    const ticketNo = formatTicketTPH(record.ticketNo || record.ticket || '');
    const name = record.name || record.nameBn || record.nameEn || '-';
    const mobile = record.mobile || '-';
    const status = record.status || 'Submitted';

    container.innerHTML = `
      <div class="tph-win-card-wrap">
        <div class="tph-win-card">
          <div class="tph-win-topbar">
            <div class="tph-win-dots" aria-hidden="true">
              <span class="tph-win-dot red"></span>
              <span class="tph-win-dot yellow"></span>
              <span class="tph-win-dot green"></span>
            </div>
            <div class="tph-win-status">Status : ${esc(status)}</div>
          </div>
          <div class="tph-win-body">
            <div class="tph-win-qr-box" data-qr-box></div>
            <div class="tph-win-meta">
              <div>
                <div class="tph-win-field-label">Name</div>
                <div class="tph-win-field-val">${esc(name)}</div>
              </div>
              <div>
                <div class="tph-win-field-label">Mobile</div>
                <div class="tph-win-field-val">${esc(mobile)}</div>
              </div>
              <div>
                <div class="tph-win-field-label">Ticket No -</div>
                <div class="tph-win-ticket-val">${esc(ticketNo)}</div>
              </div>
            </div>
          </div>
        </div>
        ${options.hideActions ? '' : `
          <div class="tph-win-actions">
            <button type="button" class="tph-win-btn" data-dl-png>Download PNG</button>
            <button type="button" class="tph-win-btn secondary" onclick="window.print()">Print</button>
          </div>
        `}
      </div>
    `;

    const qrBox = container.querySelector('[data-qr-box]');
    const payload = buildQrPayload(record, ticketNo);
    renderQrIntoBox(qrBox, payload);

    const dlBtn = container.querySelector('[data-dl-png]');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => downloadCardPng(record, ticketNo, qrBox));
    }
  };
})();
