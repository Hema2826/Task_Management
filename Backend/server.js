const express = require('express');
const cors = require('cors');
const db = require('./models/db');

const app = express();

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'] }));
app.use(express.json());

app.use((req, _res, next) => {
  console.log(`${new Date().toISOString().slice(11, 19)} ${req.method} ${req.path}`);
  next();
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 4000;

db.init
  .then(() => {
    app.listen(PORT, () => {
      console.log(`TaskFlow API running at http://localhost:${PORT}/api`);
      console.log('Demo users: admin / admin123  |  jane / jane456');
    });
  })
  .catch((err) => {
    console.error('DB init failed:', err);
    process.exit(1);
  });
