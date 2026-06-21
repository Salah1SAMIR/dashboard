const express = require('express');
const db = require('./db');

function crudRouter(collection) {
  const router = express.Router();

  // GET /api/<collection>?search=&page=&limit=&sort=&status=&department=...
  router.get('/', (req, res) => {
    let items = db.all(collection);

    const { search, page, limit, sort, status, department, category, type } = req.query;

    if (status) items = items.filter(x => x.status === status);
    if (department) items = items.filter(x => x.department === department || x.specialty === department);
    if (category) items = items.filter(x => x.category === category);
    if (type) items = items.filter(x => x.type === type);

    if (search) {
      const s = search.toLowerCase();
      items = items.filter(x => JSON.stringify(x).toLowerCase().includes(s));
    }

    if (sort) {
      const [field, dir] = sort.split(':');
      items = [...items].sort((a, b) => {
        if (a[field] < b[field]) return dir === 'desc' ? 1 : -1;
        if (a[field] > b[field]) return dir === 'desc' ? -1 : 1;
        return 0;
      });
    } else {
      items = [...items].sort((a, b) => b.id - a.id);
    }

    const total = items.length;
    const p = Math.max(1, parseInt(page) || 1);
    const l = Math.min(500, Math.max(1, parseInt(limit) || 50));
    const start = (p - 1) * l;
    const paged = items.slice(start, start + l);

    res.json({ data: paged, total, page: p, limit: l, pages: Math.ceil(total / l) });
  });

  router.get('/:id', (req, res) => {
    const item = db.getById(collection, req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  });

  router.post('/', (req, res) => {
    const created = db.insert(collection, req.body || {});
    res.status(201).json(created);
  });

  router.put('/:id', (req, res) => {
    const updated = db.update(collection, req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  });

  router.patch('/:id', (req, res) => {
    const updated = db.update(collection, req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  });

  router.delete('/:id', (req, res) => {
    const ok = db.remove(collection, req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  });

  return router;
}

module.exports = crudRouter;
