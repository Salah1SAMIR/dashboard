const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const crudRouter = require('./crud');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// ── CRUD routes for each collection ──
const collections = ['patients', 'doctors', 'clinics', 'appointments', 'invoices', 'inventory', 'records', 'notifications', 'users'];
collections.forEach(c => app.use('/api/' + c, crudRouter(c)));

// ── Dashboard stats ──
app.get('/api/stats', (req, res) => {
  const patients = db.all('patients');
  const doctors = db.all('doctors');
  const clinics = db.all('clinics');
  const appointments = db.all('appointments');
  const invoices = db.all('invoices');
  const inventory = db.all('inventory');
  const records = db.all('records');

  const today = new Date().toISOString().slice(0, 10);
  const todayApts = appointments.filter(a => a.date === today);

  const totalRevenue = invoices.reduce((s, i) => s + (i.amount || 0), 0);
  const collected = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (i.amount || 0), 0);
  const outstanding = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + (i.amount || 0), 0);
  const overdue = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + (i.amount || 0), 0);

  const totalBeds = clinics.reduce((s, c) => s + (c.bedsTotal || 0), 0);
  const occBeds = clinics.reduce((s, c) => s + (c.bedsOccupied || 0), 0);

  const deptLoad = {};
  patients.forEach(p => { deptLoad[p.department] = (deptLoad[p.department] || 0) + 1; });

  res.json({
    totals: {
      patients: patients.length,
      doctors: doctors.length,
      clinics: clinics.length,
      appointments: appointments.length,
      invoices: invoices.length,
      inventory: inventory.length,
      records: records.length,
    },
    todayAppointments: todayApts.length,
    bedOccupancyPct: totalBeds ? Math.round((occBeds / totalBeds) * 100) : 0,
    revenue: {
      total: Math.round(totalRevenue),
      collected: Math.round(collected),
      outstanding: Math.round(outstanding),
      overdue: Math.round(overdue),
    },
    lowStockCount: inventory.filter(i => i.status === 'low-stock').length,
    deptLoad,
  });
});

// ── Re-seed endpoint (handy for demo resets) ──
app.post('/api/_reseed', (req, res) => {
  delete require.cache[require.resolve('./seed')];
  require('./seed');
  res.json({ success: true });
});

// ── Static frontend ──
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`MedSync server running on http://localhost:${PORT}`);
});
