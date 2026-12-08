require('dotenv').config({ quiet: true });
const express = require('express');
const mongoose = require('mongoose');
const path = require('node:path');
const connectDatabase = require('./config/database');
const studentRoutes = require('./routes/Student');
const teacherRoutes = require('./routes/Teacher');
const auth = require('./middleware/auth');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by');
// Both JSON requests and regular HTML form data are available in req.body.
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));
app.post('/auth/login', auth.login);
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.use(auth.requireAuth);
// The same API is available at /students and /api/students.
app.use(['/students', '/api/students'], studentRoutes);
app.use(['/teachers', '/api/teachers'], teacherRoutes);
app.post('/auth/logout', auth.logout);
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    if (process.env.NODE_ENV === 'production' &&
        (!process.env.AUTH_SECRET || !process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD)) {
      throw new Error('Set AUTH_SECRET, ADMIN_USERNAME, and ADMIN_PASSWORD in the production environment.');
    }
    await connectDatabase();
    // Older installations required a school ID. Remove that obsolete unique
    // index so multiple records can be created without the former field.
    try {
      await require('./models/Student').collection.dropIndex('studentId_1');
    } catch (error) {
      if (![26, 27].includes(error.code)) throw error;
    }
    await require('./models/Student').init();
    await require('./models/Teacher').init();
    const server = app.listen(process.env.PORT || 3000, () => {
      console.log(`Connected to MongoDB. Open http://localhost:${server.address().port}`);
    });
    server.on('error', async error => {
      console.error('Unable to start server:', error.message);
      await mongoose.disconnect();
      process.exitCode = 1;
    });
    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.once(signal, () => server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      }));
    }
  } catch (error) {
    console.error('Startup failed. Check that MongoDB is running and MONGODB_URI is correct:', error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
}

if (require.main === module) start();
module.exports = app;
