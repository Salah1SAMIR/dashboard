const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.json');

const COLLECTIONS = [
  'patients', 'doctors', 'clinics', 'appointments',
  'invoices', 'inventory', 'records', 'notifications', 'users'
];

function defaultData() {
  const d = {};
  COLLECTIONS.forEach(c => d[c] = []);
  d._meta = { nextId: {} };
  COLLECTIONS.forEach(c => d._meta.nextId[c] = 1);
  return d;
}

function load() {
  if (!fs.existsSync(DB_PATH)) {
    save(defaultData());
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch (e) {
    const fresh = defaultData();
    save(fresh);
    return fresh;
  }
}

function save(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data), 'utf-8');
}

// In-memory cache with write-through to disk.
let cache = load();
let writeQueued = false;

function persist() {
  if (writeQueued) return;
  writeQueued = true;
  setImmediate(() => {
    save(cache);
    writeQueued = false;
  });
}

function nextId(collection) {
  const id = cache._meta.nextId[collection] || 1;
  cache._meta.nextId[collection] = id + 1;
  return id;
}

function all(collection) {
  return cache[collection] || [];
}

function getById(collection, id) {
  return (cache[collection] || []).find(x => x.id === Number(id));
}

function insert(collection, item) {
  if (!cache[collection]) cache[collection] = [];
  const id = nextId(collection);
  const record = { id, ...item, createdAt: new Date().toISOString() };
  cache[collection].push(record);
  persist();
  return record;
}

function insertMany(collection, items) {
  if (!cache[collection]) cache[collection] = [];
  const records = items.map(item => {
    const id = nextId(collection);
    return { id, ...item, createdAt: new Date().toISOString() };
  });
  cache[collection].push(...records);
  persist();
  return records;
}

function update(collection, id, patch) {
  const arr = cache[collection] || [];
  const idx = arr.findIndex(x => x.id === Number(id));
  if (idx === -1) return null;
  arr[idx] = { ...arr[idx], ...patch, id: arr[idx].id, updatedAt: new Date().toISOString() };
  persist();
  return arr[idx];
}

function remove(collection, id) {
  const arr = cache[collection] || [];
  const idx = arr.findIndex(x => x.id === Number(id));
  if (idx === -1) return false;
  arr.splice(idx, 1);
  persist();
  return true;
}

function clearAll() {
  cache = defaultData();
  persist();
}

module.exports = {
  all, getById, insert, insertMany, update, remove, clearAll,
};
