const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

const VALID_STATUSES   = ['Todo', 'In Progress', 'Done'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High'];

router.use(authMiddleware);

router.get('/', (req, res) => {
  const { status, priority, search, sort = 'createdAt', order = 'desc', page = 1, limit = 50 } = req.query;
  let tasks = db.tasks.filter(t => t.userId === req.userId);
  if (status   && VALID_STATUSES.includes(status))     tasks = tasks.filter(t => t.status === status);
  if (priority && VALID_PRIORITIES.includes(priority)) tasks = tasks.filter(t => t.priority === priority);
  if (search) {
    const q = search.toLowerCase();
    tasks = tasks.filter(t => t.title.toLowerCase().includes(q) || (t.description||'').toLowerCase().includes(q));
  }
  tasks.sort((a, b) => {
    let va = a[sort]||'', vb = b[sort]||'';
    if (sort === 'due') { va = va||'z'; vb = vb||'z'; }
    return order === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
  });
  const total = tasks.length;
  const p = parseInt(page), l = parseInt(limit);
  tasks = tasks.slice((p-1)*l, p*l);
  res.json({ tasks, total, page: p, pages: Math.ceil(total/l) });
});

router.get('/stats', (req, res) => {
  const all = db.tasks.filter(t => t.userId === req.userId);
  const now = new Date();
  res.json({
    total:      all.length,
    todo:       all.filter(t => t.status === 'Todo').length,
    inProgress: all.filter(t => t.status === 'In Progress').length,
    done:       all.filter(t => t.status === 'Done').length,
    overdue:    all.filter(t => t.due && new Date(t.due) < now && t.status !== 'Done').length,
  });
});

router.get('/:id', (req, res) => {
  const task = db.tasks.find(t => t.id === req.params.id && t.userId === req.userId);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  res.json({ task });
});

router.post('/', (req, res) => {
  const { title, description, status = 'Todo', priority = 'Medium', due } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: 'Title is required.' });
  if (status   && !VALID_STATUSES.includes(status))     return res.status(400).json({ error: 'Invalid status.' });
  if (priority && !VALID_PRIORITIES.includes(priority)) return res.status(400).json({ error: 'Invalid priority.' });
  const task = { id: uuidv4(), userId: req.userId, title: title.trim(), description: (description||'').trim(), status, priority, due: due||null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  db.tasks.push(task);
  res.status(201).json({ task });
});

router.patch('/:id', (req, res) => {
  const idx = db.tasks.findIndex(t => t.id === req.params.id && t.userId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'Task not found.' });
  const allowed = ['title','description','status','priority','due'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  if (updates.status   && !VALID_STATUSES.includes(updates.status))     return res.status(400).json({ error: 'Invalid status.' });
  if (updates.priority && !VALID_PRIORITIES.includes(updates.priority)) return res.status(400).json({ error: 'Invalid priority.' });
  db.tasks[idx] = { ...db.tasks[idx], ...updates, updatedAt: new Date().toISOString() };
  res.json({ task: db.tasks[idx] });
});

router.delete('/:id', (req, res) => {
  const idx = db.tasks.findIndex(t => t.id === req.params.id && t.userId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'Task not found.' });
  db.tasks.splice(idx, 1);
  res.json({ message: 'Task deleted.' });
});

router.delete('/', (req, res) => {
  const { status } = req.query;
  if (!status) return res.status(400).json({ error: 'status query param required.' });
  const before = db.tasks.length;
  db.tasks = db.tasks.filter(t => !(t.userId === req.userId && t.status === status));
  res.json({ deleted: before - db.tasks.length });
});

module.exports = router;