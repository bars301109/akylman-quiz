
/**
 * Improved Express backend for Akylman Quiz Bowl (demo)
 * - Passwords hashed with bcrypt
 * - JWT issued on login for team sessions
 * - Admin routes protected via X-ADMIN-TOKEN (env ADMIN_TOKEN)
 * - Notes: This is still a demo; for production improve config, HTTPS, validation, etc.
 */

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const upload = multer({ dest: path.join(__dirname, 'uploads') });

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'db.sqlite');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use('/', express.static(path.join(__dirname, '..', 'frontend', 'src')));

// Initialize DB if not exists
let initSql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
let dbExists = fs.existsSync(DB_FILE);
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) return console.error(err);
  console.log('Connected to SQLite DB');
  if (!dbExists) {
    console.log('Initializing DB...');
    db.exec(initSql, (e) => {
      if (e) console.error('DB init error:', e);
      else console.log('DB initialized');
    });
  }
});

// Simple helper for running SQL with Promise
function runAsync(sql, params=[]){
  return new Promise((res, rej)=>{
    db.run(sql, params, function(err){
      if (err) rej(err);
      else res(this);
    });
  });
}
function allAsync(sql, params=[]){
  return new Promise((res, rej)=>{
    db.all(sql, params, (err, rows)=>{
      if (err) rej(err);
      else res(rows);
    });
  });
}
function getAsync(sql, params=[]){
  return new Promise((res, rej)=>{
    db.get(sql, params, (err, row)=>{
      if (err) rej(err);
      else res(row);
    });
  });
}

// Utility: sign JWT for team
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';
function signTeamToken(team){
  // minimal payload: id, team_name, login
  return jwt.sign({ id: team.id, team_name: team.team_name, login: team.login }, JWT_SECRET, { expiresIn: '12h' });
}

// AUTH: register team (hash password)
app.post('/api/register', async (req, res) => {
  try {
    const data = req.body;
    if (!data.team_name || !data.login || !data.password) return res.status(400).json({error:'Missing required fields'});
    const exists = await getAsync('SELECT id FROM teams WHERE login = ?', [data.login]);
    if (exists) return res.status(400).json({error:'Login already exists'});
    const hashed = await bcrypt.hash(data.password, 10);
    const members_json = JSON.stringify(data.members || []);
    await runAsync('INSERT INTO teams (team_name, login, password, captain_name, captain_email, captain_phone, members, school, city, created_at) VALUES (?,?,?,?,?,?,?,?,datetime("now"))', [data.team_name, data.login, hashed, data.captain_name, data.captain_email, data.captain_phone, members_json, data.school, data.city]);
    return res.json({ok:true, message:'Registered'});
  } catch(e){ console.error(e); res.status(500).json({error:e.message}); }
});

// LOGIN: return JWT on success
app.post('/api/login', async (req, res) => {
  try {
    const { login, password } = req.body;
    const team = await getAsync('SELECT id, team_name, login, password, captain_name, captain_email FROM teams WHERE login = ?', [login]);
    if (!team) return res.status(401).json({error:'Invalid credentials'});
    const ok = await bcrypt.compare(password, team.password);
    if (!ok) return res.status(401).json({error:'Invalid credentials'});
    // Generate token
    const token = signTeamToken(team);
    // Return team info (without password) and token
    const resp = { id: team.id, team_name: team.team_name, login: team.login, captain_name: team.captain_name, captain_email: team.captain_email, token };
    return res.json({ok:true, team:resp});
  } catch(e){ res.status(500).json({error:e.message}); }
});

// ADMIN: middleware simple check using header X-ADMIN-TOKEN (demo)
function adminAuth(req,res,next){
  const token = req.headers['x-admin-token'] || '';
  const expected = process.env.ADMIN_TOKEN || 'super-secret-token';
  if (token !== expected) return res.status(403).json({error:'Forbidden: invalid admin token'});
  next();
}

// QUESTIONS CRUD (admin)
app.get('/api/questions', adminAuth, async (req,res)=>{
  try{
    const rows = await allAsync('SELECT * FROM questions ORDER BY id');
    rows.forEach(r => { try{ r.options = JSON.parse(r.options || '[]'); }catch{} });
    res.json(rows);
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.post('/api/questions', adminAuth, async (req,res)=>{
  try{
    const q = req.body;
    const options = q.options ? JSON.stringify(q.options) : null;
    const stmt = await runAsync('INSERT INTO questions (category, difficulty, text, options, answer, points, lang, created_at) VALUES (?,?,?,?,?,?,?,datetime("now"))', [q.category, q.difficulty, q.text, options, q.answer, q.points || 1, q.lang || 'ru']);
    res.json({ok:true, id:stmt.lastID});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.put('/api/questions/:id', adminAuth, async (req,res)=>{
  try{
    const id = req.params.id;
    const q = req.body;
    const options = q.options ? JSON.stringify(q.options) : null;
    await runAsync('UPDATE questions SET category=?, difficulty=?, text=?, options=?, answer=?, points=?, lang=? WHERE id=?', [q.category,q.difficulty,q.text,options,q.answer,q.points||1,q.lang||'ru', id]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.delete('/api/questions/:id', adminAuth, async (req,res)=>{
  try{
    const id = req.params.id;
    await runAsync('DELETE FROM questions WHERE id=?', [id]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

// Import CSV (admin) - same as before
app.post('/api/import-csv', adminAuth, upload.single('file'), async (req,res)=>{
  try{
    const file = req.file;
    if (!file) return res.status(400).json({error:'No file uploaded'});
    const content = fs.readFileSync(file.path, 'utf8');
    const lines = content.split(/\r?\n/).filter(Boolean);
    // Expect CSV: category,difficulty,text,options(json-array or empty),answer,points,lang
    for (let ln of lines){
      const parts = ln.split(',');
      if (parts.length < 6) continue;
      const category = parts[0];
      const difficulty = parts[1];
      const text = parts[2];
      const options = parts[3] && parts[3] !== 'null' ? parts[3] : null;
      const answer = parts[4];
      const points = parseInt(parts[5]) || 1;
      const lang = parts[6] || 'ru';
      await runAsync('INSERT INTO questions (category,difficulty,text,options,answer,points,lang,created_at) VALUES (?,?,?,?,?,?,?,datetime("now"))', [category,difficulty,text,options,answer,points,lang]);
    }
    res.json({ok:true, imported: lines.length});
  }catch(e){ res.status(500).json({error:e.message}); }
});

// Public: get active quiz (returns questions by lang)
app.get('/api/quiz', async (req,res)=>{
  try{
    const lang = req.query.lang || 'ru';
    const rows = await allAsync('SELECT id, category, difficulty, text, options, points FROM questions WHERE lang = ? ORDER BY id', [lang]);
    rows.forEach(r => { try{ r.options = JSON.parse(r.options || '[]'); }catch{} });
    res.json(rows);
  }catch(e){ res.status(500).json({error:e.message}); }
});

// Teams list (admin)
app.get('/api/teams', adminAuth, async (req,res)=>{
  try{
    const rows = await allAsync('SELECT id, team_name, login, captain_name, captain_email, captain_phone, school, city, created_at FROM teams ORDER BY created_at DESC');
    res.json(rows);
  }catch(e){ res.status(500).json({error:e.message}); }
});

// Simple ping
app.get('/api/ping', (req,res)=>res.json({ok:true, time: new Date().toISOString()}));

app.listen(PORT, ()=>console.log('Server running on port', PORT));
