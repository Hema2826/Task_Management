const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const db = { users: [], tasks: [], ready: false };

const seedUsers = async () => {
  const hash1 = await bcrypt.hash('admin123', 10);
  const hash2 = await bcrypt.hash('jane456', 10);

  db.users = [
    { id: uuidv4(), username: 'admin', password: hash1, name: 'Alex Johnson', email: 'alex@taskflow.dev', createdAt: new Date().toISOString() },
    { id: uuidv4(), username: 'jane',  password: hash2, name: 'Jane Smith',   email: 'jane@taskflow.dev', createdAt: new Date().toISOString() },
  ];

  const [u1, u2] = db.users;
  db.tasks = [
    { id: uuidv4(), userId: u1.id, title: 'Set up project structure',     description: 'Initialize repo and install dependencies.', status: 'Done',        priority: 'High',   due: '2026-06-15', createdAt: new Date(Date.now()-864e5*5).toISOString(), updatedAt: new Date().toISOString() },
    { id: uuidv4(), userId: u1.id, title: 'Design database schema',        description: 'Model users, tasks, sessions.',            status: 'Done',        priority: 'High',   due: '2026-06-20', createdAt: new Date(Date.now()-864e5*4).toISOString(), updatedAt: new Date().toISOString() },
    { id: uuidv4(), userId: u1.id, title: 'Build REST API endpoints',      description: 'CRUD for tasks with JWT auth.',             status: 'In Progress', priority: 'High',   due: '2026-07-05', createdAt: new Date(Date.now()-864e5*3).toISOString(), updatedAt: new Date().toISOString() },
    { id: uuidv4(), userId: u1.id, title: 'Implement responsive UI',       description: 'Mobile-first layout, board and list views.',status: 'In Progress', priority: 'Medium', due: '2026-07-10', createdAt: new Date(Date.now()-864e5*2).toISOString(), updatedAt: new Date().toISOString() },
    { id: uuidv4(), userId: u1.id, title: 'Write unit & integration tests',description: 'Cover auth routes, task CRUD, edge cases.', status: 'Todo',        priority: 'Medium', due: '2026-07-15', createdAt: new Date(Date.now()-864e5).toISOString(),   updatedAt: new Date().toISOString() },
    { id: uuidv4(), userId: u1.id, title: 'Add WebSocket real-time sync',  description: 'Broadcast task changes via socket.io.',     status: 'Todo',        priority: 'Low',    due: '2026-07-20', createdAt: new Date().toISOString(),                  updatedAt: new Date().toISOString() },
    { id: uuidv4(), userId: u2.id, title: 'Write API documentation',       description: 'Swagger/OpenAPI spec for all endpoints.',   status: 'Todo',        priority: 'Medium', due: '2026-07-12', createdAt: new Date().toISOString(),                  updatedAt: new Date().toISOString() },
  ];
  db.ready = true;
};

db.init = seedUsers();
module.exports = db;