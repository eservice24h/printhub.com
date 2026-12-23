<!-- admin.html-এর ভেতরে -->
<section id="notices" class="card" style="background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:18px;margin-top:16px;">
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
    <h3 style="font-size:17px;color:#0f172a;">Notice Management</h3>
    <button type="button" id="syncNoticesCloudBtn" style="background:#0f766e;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:700;cursor:pointer;">Cloud Sync Notices</button>
  </div>

  <form id="noticeManagerForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px;">
    <input type="hidden" id="noticeEditId" />
    <input type="text" id="noticeTitleInput" required placeholder="নোটিশের শিরোনাম" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;" />
    <select id="noticePriorityInput" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;">
      <option value="Normal">Normal</option>
      <option value="Urgent">Urgent</option>
    </select>
    <input type="text" id="noticeTextInput" required placeholder="নোটিশের বিস্তারিত বার্তা" style="grid-column:1/-1;padding:9px;border:1px solid #cbd5e1;border-radius:8px;" />

    <div id="noticeAudienceChecks" style="grid-column:1/-1;display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;">
      <label><input type="checkbox" value="All" /> All (Public)</label>
      <label><input type="checkbox" value="Super Admin" checked /> Super Admin</label>
      <label><input type="checkbox" value="Admin" checked /> Admin</label>
      <label><input type="checkbox" value="Graphic Designer" checked /> Graphic Designer</label>
      <label><input type="checkbox" value="Operator" checked /> Operator</label>
      <label><input type="checkbox" value="Accounts" checked /> Accounts</label>
    </div>

    <div style="grid-column:1/-1;display:flex;gap:8px;">
      <button type="submit" style="background:#0f172a;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer;">Save Notice</button>
      <button type="button" id="resetNoticeFormBtn" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer;">Clear</button>
    </div>
  </form>

  <div id="noticeManagerList" style="display:grid;gap:8px;"></div>
</section>

<script>
(function () {
  const KEY = 'tph_notices_v1';
  const API = window.TPH_BACKEND_URL || window.TPH_API_URL || '';

  function readNotices() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (_) { return []; }
  }
  function writeNotices(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }
  function getSelectedAudiences() {
    const vals = Array.from(document.querySelectorAll('#noticeAudienceChecks input:checked')).map(i => i.value);
    return vals.length ? vals : ['Super Admin', 'Admin', 'Graphic Designer', 'Operator', 'Accounts'];
  }

  async function syncCloud(list) {
    if (!API) return;
    try {
      await fetch(API, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'save_notices', notices: list })
      });
    } catch (_) {}
  }

  function renderList() {
    const list = readNotices();
    const box = document.getElementById('noticeManagerList');
    if (!box) return;
    box.innerHTML = list.map(n => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#f8fafc;">
        <div>
          <strong>${n.title}</strong> <span style="font-size:11px;color:#0f766e;">[${n.priority || 'Normal'}]</span>
          <div style="font-size:12.5px;color:#475569;">${n.text}</div>
          <div style="font-size:11px;color:#64748b;">Roles: ${(n.audiences || []).join(', ')} | Status: ${n.active === false ? 'Hidden' : 'Active'}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" data-act="toggle" data-id="${n.id}" style="padding:5px 9px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;">${n.active === false ? 'Show' : 'Hide'}</button>
          <button type="button" data-act="edit" data-id="${n.id}" style="padding:5px 9px;border-radius:6px;border:1px solid #0f766e;background:#ecfdf5;color:#0f766e;cursor:pointer;">Edit</button>
          <button type="button" data-act="del" data-id="${n.id}" style="padding:5px 9px;border-radius:6px;border:none;background:#dc2626;color:#fff;cursor:pointer;">Delete</button>
        </div>
      </div>
    `).join('') || '<div style="color:#64748b;font-size:13px;">কোনো নোটিশ নেই।</div>';
  }

  document.getElementById('noticeManagerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('noticeEditId').value.trim();
    const title = document.getElementById('noticeTitleInput').value.trim();
    const priority = document.getElementById('noticePriorityInput').value;
    const text = document.getElementById('noticeTextInput').value.trim();
    const audiences = getSelectedAudiences();
    if (!title || !text) return;

    const list = readNotices();
    if (editId) {
      const idx = list.findIndex(x => x.id === editId);
      if (idx >= 0) list[idx] = { ...list[idx], title, priority, text, audiences };
    } else {
      list.unshift({ id: 'N-' + Date.now().toString().slice(-6), title, priority, text, audiences, active: true });
    }
    writeNotices(list);
    syncCloud(list);
    e.target.reset();
    document.getElementById('noticeEditId').value = '';
    renderList();
  });

  document.getElementById('resetNoticeFormBtn')?.addEventListener('click', () => {
    document.getElementById('noticeManagerForm').reset();
    document.getElementById('noticeEditId').value = '';
  });

  document.getElementById('syncNoticesCloudBtn')?.addEventListener('click', () => syncCloud(readNotices()));

  document.getElementById('noticeManagerList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    const act = btn.dataset.act;
    let list = readNotices();
    const item = list.find(x => x.id === id);
    if (!item) return;

    if (act === 'toggle') item.active = item.active === false ? true : false;
    if (act === 'del') list = list.filter(x => x.id !== id);
    if (act === 'edit') {
      document.getElementById('noticeEditId').value = item.id;
      document.getElementById('noticeTitleInput').value = item.title;
      document.getElementById('noticePriorityInput').value = item.priority || 'Normal';
      document.getElementById('noticeTextInput').value = item.text;
      const set = new Set(item.audiences || []);
      document.querySelectorAll('#noticeAudienceChecks input').forEach(cb => { cb.checked = set.has(cb.value); });
      return;
    }
    writeNotices(list);
    syncCloud(list);
    renderList();
  });

  renderList();
})();
</script>
