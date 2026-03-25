// ============================================================
// server.js - Main Express Server for QuizCert Engine
// Run: node server.js
// Port: 3001
// ============================================================

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const bcrypt = require('bcrypt');
const db = require('./database');
const { generateCertificatePDF } = require('./certificate-generator');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// If frontend build exists, serve it from the same server/port.
const distPath = path.join(__dirname, '..', 'dist');
const servingClient = fs.existsSync(distPath);

if (!servingClient) {
  app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
}
app.use(express.json());
app.use(session({
  secret: 'quizcert_secret_key_2026',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
}));

// ---- Middleware ----
const requireUser = (req, res, next) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  next();
};
const requireAdmin = (req, res, next) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Admin access required' });
  next();
};

// ============================================================
// AUTH ROUTES
// ============================================================

// User Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  try {
    const [exists] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length > 0) return res.status(400).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashed]);
    req.session.userId = result.insertId;
    req.session.userName = name;
    res.json({ success: true, user: { id: result.insertId, name, email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    console.log(`[AUTH] Login attempt for: ${email}`);
    const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (!users.length) {
      console.log(`[AUTH] User not found: ${email}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, users[0].password);
    console.log(`[AUTH] Password valid: ${valid}`);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    req.session.userId = users[0].id;
    req.session.userName = users[0].name;
    res.json({ success: true, user: { id: users[0].id, name: users[0].name, email: users[0].email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    console.log(`[ADMIN] Login attempt for: ${username}`);
    const [admins] = await db.execute('SELECT * FROM admins WHERE username = ?', [username]);
    if (!admins.length) {
      console.log(`[ADMIN] Admin not found: ${username}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, admins[0].password);
    console.log(`[ADMIN] Password valid: ${valid}`);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    req.session.adminId = admins[0].id;
    req.session.adminName = admins[0].username;
    res.json({ success: true, admin: { id: admins[0].id, username: admins[0].username } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// ============================================================
// QUIZ ROUTES
// ============================================================

app.get('/api/quizzes', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM quizzes ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error('[API] GET /api/quizzes error:', err);
    res.status(500).json({ error: 'Failed to fetch quizzes' });
  }
});

app.get('/api/quizzes/:id', async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM quizzes WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Quiz not found' });
  res.json(rows[0]);
});

app.get('/api/quizzes/:id/questions', requireUser, async (req, res) => {
  try {
    // Return questions without correct_answer for quiz-taking
    const [rows] = await db.execute(
      'SELECT id, quiz_id, question, option_a, option_b, option_c, option_d FROM questions WHERE quiz_id = ?',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(`[API] GET /api/quizzes/${req.params.id}/questions error:`, err);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// Admin: Create Quiz
app.post('/api/admin/quizzes', requireAdmin, async (req, res) => {
  const { title, category, time_limit, pass_percentage, description } = req.body;
  const [result] = await db.execute(
    'INSERT INTO quizzes (title, category, time_limit, pass_percentage, description) VALUES (?,?,?,?,?)',
    [title, category, time_limit, pass_percentage, description]
  );
  res.json({ success: true, id: result.insertId });
});

// Admin: Update Quiz
app.put('/api/admin/quizzes/:id', requireAdmin, async (req, res) => {
  const { title, category, time_limit, pass_percentage, description } = req.body;
  await db.execute('UPDATE quizzes SET title=?, category=?, time_limit=?, pass_percentage=?, description=? WHERE id=?',
    [title, category, time_limit, pass_percentage, description, req.params.id]);
  res.json({ success: true });
});

// Admin: Delete Quiz
app.delete('/api/admin/quizzes/:id', requireAdmin, async (req, res) => {
  await db.execute('DELETE FROM quizzes WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// ============================================================
// QUESTIONS ROUTES
// ============================================================
 
app.get('/api/admin/questions/all', requireAdmin, async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM questions');
  res.json(rows);
});

app.get('/api/admin/questions/:quizId', requireAdmin, async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM questions WHERE quiz_id = ?', [req.params.quizId]);
  res.json(rows);
});

app.post('/api/admin/questions', requireAdmin, async (req, res) => {
  const { quiz_id, question, option_a, option_b, option_c, option_d, correct_answer } = req.body;
  const [result] = await db.execute(
    'INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES (?,?,?,?,?,?,?)',
    [quiz_id, question, option_a, option_b, option_c, option_d, correct_answer]
  );
  res.json({ success: true, id: result.insertId });
});

app.put('/api/admin/questions/:id', requireAdmin, async (req, res) => {
  const { question, option_a, option_b, option_c, option_d, correct_answer } = req.body;
  await db.execute('UPDATE questions SET question=?, option_a=?, option_b=?, option_c=?, option_d=?, correct_answer=? WHERE id=?',
    [question, option_a, option_b, option_c, option_d, correct_answer, req.params.id]);
  res.json({ success: true });
});

app.delete('/api/admin/questions/:id', requireAdmin, async (req, res) => {
  await db.execute('DELETE FROM questions WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// ============================================================
// QUIZ SUBMISSION & RESULTS
// ============================================================

app.post('/api/quizzes/:id/submit', requireUser, async (req, res) => {
  const { answers } = req.body; // { questionId: 'A'|'B'|'C'|'D' }
  const quizId = req.params.id;
  try {
    const [questions] = await db.execute('SELECT * FROM questions WHERE quiz_id = ?', [quizId]);
    const [quizRows] = await db.execute('SELECT * FROM quizzes WHERE id = ?', [quizId]);
    if (!quizRows.length) return res.status(404).json({ error: 'Quiz not found' });
    const quiz = quizRows[0];

    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct_answer) score++;
    });

    const pct = (score / questions.length) * 100;
    const passed = pct >= quiz.pass_percentage;

    let certId = null;
    if (passed) {
      certId = `CERT-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`;
      await db.execute('INSERT INTO certificates (certificate_id, user_id, quiz_id) VALUES (?,?,?)',
        [certId, req.session.userId, quizId]);
    }

    const [result] = await db.execute(
      'INSERT INTO results (user_id, quiz_id, score, total_questions, passed, certificate_id) VALUES (?,?,?,?,?,?)',
      [req.session.userId, quizId, score, questions.length, passed ? 1 : 0, certId]
    );

    res.json({ success: true, resultId: result.insertId, score, total: questions.length, passed, certificateId: certId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/results/:id', requireUser, async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM results WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Result not found' });
  res.json(rows[0]);
});

app.get('/api/my-results', requireUser, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT r.*, q.title as quiz_title FROM results r JOIN quizzes q ON r.quiz_id = q.id WHERE r.user_id = ? ORDER BY r.attempt_date DESC', [req.session.userId]);
    res.json(rows);
  } catch (err) {
    console.error('[API] GET /api/my-results error:', err);
    res.status(500).json({ error: 'Failed to fetch results' });
  }
});

// ============================================================
// CERTIFICATES
// ============================================================

app.get('/api/my-certificates', requireUser, async (req, res) => {
  try {
    console.log(`[API] Fetching certificates for user: ${req.session.userId}`);
    const [rows] = await db.execute('SELECT c.*, q.title as quiz_title FROM certificates c JOIN quizzes q ON c.quiz_id = q.id WHERE c.user_id = ?', [req.session.userId]);
    console.log(`[API] Found ${rows.length} certificates`);
    res.json(rows);
  } catch (err) {
    console.error('[API] GET /api/my-certificates error:', err);
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
});

app.get('/api/certificates/:certId/download', requireUser, async (req, res) => {
  const [rows] = await db.execute('SELECT c.*, u.name as user_name, q.title as quiz_title, r.score, r.total_questions FROM certificates c JOIN users u ON c.user_id = u.id JOIN quizzes q ON c.quiz_id = q.id LEFT JOIN results r ON r.certificate_id = c.certificate_id WHERE c.certificate_id = ?', [req.params.certId]);
  if (!rows.length) return res.status(404).json({ error: 'Certificate not found' });
  const cert = rows[0];
  const pdfBuffer = generateCertificatePDF({
    userName: cert.user_name,
    quizTitle: cert.quiz_title,
    score: cert.score,
    totalQuestions: cert.total_questions,
    completionDate: new Date(cert.issued_date).toLocaleDateString(),
    certificateId: cert.certificate_id,
  });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Certificate_${cert.certificate_id}.pdf`);
  res.send(pdfBuffer);
});

// ============================================================
// ADMIN ROUTES
// ============================================================

app.get('/api/admin/users', requireAdmin, async (req, res) => {
  const [rows] = await db.execute('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC');
  res.json(rows);
});

app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
  await db.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

app.get('/api/admin/results', requireAdmin, async (req, res) => {
  const [rows] = await db.execute(`
    SELECT r.*, u.name as user_name, u.email as user_email, q.title as quiz_title
    FROM results r
    JOIN users u ON r.user_id = u.id
    JOIN quizzes q ON r.quiz_id = q.id
    ORDER BY r.attempt_date DESC
  `);
  res.json(rows);
});

app.get('/api/admin/certificates', requireAdmin, async (req, res) => {
  const [rows] = await db.execute(`
    SELECT c.*, u.name as user_name, q.title as quiz_title
    FROM certificates c
    JOIN users u ON c.user_id = u.id
    JOIN quizzes q ON c.quiz_id = q.id
    ORDER BY c.issued_date DESC
  `);
  res.json(rows);
});

app.get('/api/admin/stats', requireAdmin, async (req, res) => {
  const [[{ totalUsers }]] = await db.execute('SELECT COUNT(*) as totalUsers FROM users');
  const [[{ totalQuizzes }]] = await db.execute('SELECT COUNT(*) as totalQuizzes FROM quizzes');
  const [[{ totalQuestions }]] = await db.execute('SELECT COUNT(*) as totalQuestions FROM questions');
  const [[{ totalAttempts }]] = await db.execute('SELECT COUNT(*) as totalAttempts FROM results');
  const [[{ totalCertificates }]] = await db.execute('SELECT COUNT(*) as totalCertificates FROM certificates');
  const [[{ passed }]] = await db.execute('SELECT COUNT(*) as passed FROM results WHERE passed = 1');
  const passRate = totalAttempts > 0 ? Math.round((passed / totalAttempts) * 100) : 0;
  res.json({ totalUsers, totalQuizzes, totalQuestions, totalAttempts, totalCertificates, passRate });
});

// Start server
// If built frontend exists, serve static files (ensure this is after API routes)
if (servingClient) {
  app.use(express.static(distPath));
  // Only serve SPA for non-API routes to avoid React Router catching /api paths
  app.get(/^(?!\/api).*$/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 QuizCert Engine running on http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  if (servingClient) console.log(`🌐 Serving frontend from ${distPath}`);
});
