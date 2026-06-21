/* ══════════════════════════════════════════
   MEDSYNC — SHARED CORE (api + layout helpers)
══════════════════════════════════════════ */

const API_BASE = '/api';

const Api = {
  async list(collection, params = {}) {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/${collection}${qs ? '?' + qs : ''}`);
    if (!res.ok) throw new Error('Failed to load ' + collection);
    return res.json();
  },
  async get(collection, id) {
    const res = await fetch(`${API_BASE}/${collection}/${id}`);
    if (!res.ok) throw new Error('Not found');
    return res.json();
  },
  async create(collection, body) {
    const res = await fetch(`${API_BASE}/${collection}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Failed to create');
    return res.json();
  },
  async update(collection, id, body) {
    const res = await fetch(`${API_BASE}/${collection}/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Failed to update');
    return res.json();
  },
  async remove(collection, id) {
    const res = await fetch(`${API_BASE}/${collection}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete');
    return res.json();
  },
  async stats() {
    const res = await fetch(`${API_BASE}/stats`);
    return res.json();
  },
};

/* ── TOAST ── */
function toast(msg, icon = 'ti-check') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<i class="ti ${icon}"></i> ${msg}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/* ── BADGE / AVATAR HELPERS ── */
function badge(s) {
  const m = {
    active: 'badge-success Active', 'in-stock': 'badge-success In Stock',
    paid: 'badge-success Paid', confirmed: 'badge-success Confirmed', reviewed: 'badge-success Reviewed',
    completed: 'badge-success Completed', available: 'badge-success Available',
    'in-progress': 'badge-info In Progress', scheduled: 'badge-info Scheduled', 'on-call': 'badge-info On Call',
    'low-stock': 'badge-warning Low Stock', pending: 'badge-warning Pending', 'in-surgery': 'badge-warning In Surgery',
    'off-duty': 'badge-gray Off Duty', inactive: 'badge-gray Inactive',
    'out-of-stock': 'badge-danger Out of Stock', overdue: 'badge-danger Overdue',
    cancelled: 'badge-danger Cancelled', critical: 'badge-danger Critical', 'no-show': 'badge-danger No-show',
  };
  const [cls, ...lbl] = (m[s] || 'badge-gray ' + (s || 'Unknown')).split(' ');
  return `<span class="badge ${cls}">${lbl.join(' ')}</span>`;
}

function av(name, color = '#2563eb', size = 28) {
  const i = (name || '?').split(' ').map(w => w[0]).filter(Boolean).join('').slice(0, 2).toUpperCase();
  return `<div class="av" style="width:${size}px;height:${size}px;background:${color}18;color:${color};font-size:${Math.round(size * .4)}px">${i}</div>`;
}

function escapeHtml(s) {
  if (s === null || s === undefined) return '';
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtMoney(n) {
  return '$' + Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const PALETTE = ['#2563eb', '#059669', '#7c3aed', '#d97706', '#dc2626', '#0891b2', '#ec4899', '#ea580c'];
function colorFor(seed) {
  let h = 0;
  const s = String(seed || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

/* ── DEBOUNCE ── */
function debounce(fn, ms = 350) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/* ── DARK MODE (persists for the tab session via in-memory + html attribute) ── */
function initThemeToggle() {
  const btn = document.getElementById('themeBtn');
  if (!btn) return;
  let dark = document.documentElement.getAttribute('data-theme') === 'dark';
  btn.addEventListener('click', () => {
    dark = !dark;
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : '');
    btn.innerHTML = dark ? '<i class="ti ti-sun"></i>' : '<i class="ti ti-moon"></i>';
  });
}

/* ── MODAL HELPERS ── */
function openModal(id) { const m = document.getElementById(id); if (m) m.classList.add('open'); }
function closeModal(id) { const m = document.getElementById(id); if (m) m.classList.remove('open'); }
function initModalDismiss() {
  document.querySelectorAll('.modal-overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); });
}

/* ══════════════════════════════════════════
   LAYOUT — Topbar + Sidebar injected on every page
══════════════════════════════════════════ */
const NAV_ITEMS = [
  { section: 'Overview', items: [
    { href: '/pages/dashboard.html', icon: 'ti-layout-dashboard', label: 'Dashboard', key: 'dashboard' },
    { href: '/pages/analytics.html', icon: 'ti-chart-bar', label: 'Analytics', key: 'analytics' },
  ]},
  { section: 'Clinical', items: [
    { href: '/pages/patients.html', icon: 'ti-users', label: 'Patients', key: 'patients' },
    { href: '/pages/appointments.html', icon: 'ti-calendar', label: 'Appointments', key: 'appointments' },
    { href: '/pages/doctors.html', icon: 'ti-stethoscope', label: 'Doctors & Staff', key: 'doctors' },
    { href: '/pages/clinics.html', icon: 'ti-building-hospital', label: 'Clinics', key: 'clinics' },
    { href: '/pages/records.html', icon: 'ti-file-text', label: 'Medical Records', key: 'records' },
  ]},
  { section: 'Operations', items: [
    { href: '/pages/billing.html', icon: 'ti-receipt', label: 'Billing', key: 'billing' },
    { href: '/pages/inventory.html', icon: 'ti-package', label: 'Inventory', key: 'inventory' },
    { href: '/pages/crm.html', icon: 'ti-users-group', label: 'CRM', key: 'crm' },
    { href: '/pages/reports.html', icon: 'ti-report', label: 'Reports', key: 'reports' },
  ]},
  { section: 'System', items: [
    { href: '/pages/notifications.html', icon: 'ti-bell', label: 'Notifications', key: 'notifications' },
    { href: '/pages/settings.html', icon: 'ti-settings', label: 'Settings', key: 'settings' },
    { href: '/index.html', icon: 'ti-world', label: 'Landing Page', key: 'landing' },
  ]},
];

function renderLayout(activeKey) {
  const topbarHost = document.getElementById('layout-topbar');
  const sidebarHost = document.getElementById('layout-sidebar');
  if (topbarHost) {
    topbarHost.outerHTML = `
    <header class="topbar">
      <a class="logo" href="/index.html">
        <div class="logo-icon"><i class="ti ti-heartbeat"></i></div>
        <div><div class="logo-text">MedSync</div><div class="logo-sub">Healthcare Platform</div></div>
      </a>
      <div class="tb-search">
        <i class="ti ti-search"></i>
        <input type="text" placeholder="Search patients, doctors, appointments…" id="globalSearch">
      </div>
      <div class="tb-right">
        <button class="ib" id="themeBtn" title="Toggle dark mode"><i class="ti ti-moon"></i></button>
        <a class="ib" href="/pages/notifications.html" title="Notifications"><i class="ti ti-bell"></i><span class="notif-badge" id="notifCount">0</span></a>
        <a class="ib" href="/pages/settings.html" title="Help"><i class="ti ti-help-circle"></i></a>
        <a class="user-av" title="Dr. Roberts — Admin" href="/pages/settings.html">DR</a>
      </div>
    </header>`;
  }
  if (sidebarHost) {
    const sections = NAV_ITEMS.map(sec => `
      <div class="sb-section">${sec.section}</div>
      ${sec.items.map(it => `
        <a class="sb-item${it.key === activeKey ? ' active' : ''}" href="${it.href}">
          <i class="ti ${it.icon}"></i><span>${it.label}</span>
          ${it.key === 'patients' ? '<span class="sb-badge" id="navPatientCount"></span>' : ''}
          ${it.key === 'appointments' ? '<span class="sb-badge" id="navAptCount"></span>' : ''}
          ${it.key === 'inventory' ? '<span class="sb-badge warn" id="navLowStock"></span>' : ''}
          ${it.key === 'notifications' ? '<span class="sb-badge red" id="navNotifCount"></span>' : ''}
        </a>`).join('')}
    `).join('');
    sidebarHost.outerHTML = `
    <aside class="sidebar">
      ${sections}
      <div class="sb-bottom">
        <div class="sb-user">
          <div class="sb-user-av">DR</div>
          <div>
            <div style="font-size:12px;font-weight:600;color:var(--t)">Dr. Roberts</div>
            <div style="font-size:11px;color:var(--t3)">Admin · Cardiology</div>
          </div>
          <a class="ib btn-icon" href="/pages/login.html" title="Sign out" style="margin-left:auto;width:28px;height:28px;font-size:15px"><i class="ti ti-logout"></i></a>
        </div>
      </div>
    </aside>`;
  }
  initThemeToggle();
  populateNavBadges();
}

async function populateNavBadges() {
  try {
    const stats = await Api.stats();
    const pc = document.getElementById('navPatientCount');
    if (pc) pc.textContent = stats.totals.patients.toLocaleString();
    const ac = document.getElementById('navAptCount');
    if (ac) ac.textContent = stats.todayAppointments;
    const ls = document.getElementById('navLowStock');
    if (ls) ls.textContent = stats.lowStockCount + ' low';
    const notifRes = await Api.list('notifications', { limit: 500 });
    const unread = notifRes.data.filter(n => n.unread).length;
    const nc = document.getElementById('navNotifCount');
    if (nc) nc.textContent = unread;
    const topNotif = document.getElementById('notifCount');
    if (topNotif) topNotif.textContent = unread;
  } catch (e) { /* stats not critical */ }
}

document.addEventListener('DOMContentLoaded', initModalDismiss);
