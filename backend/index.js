require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());
app.use(cors());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const JWT_SECRET = process.env.JWT_SECRET || 'secreto_por_defecto';
const PORT = process.env.PORT || 4000;

const client = new MongoClient(MONGO_URI);
let col;

async function conectarDB() {
  await client.connect();
  col = client.db('jwt_app').collection('usuarios');
  console.log('✓ Conectado a MongoDB — base de datos: jwt_app');
}

// ── Middleware: verificar JWT ──────────────────────────────────────────────────
function verificarToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ mensaje: 'Token requerido' });

  try {
    req.usuario = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
}

// ── POST /auth/register ────────────────────────────────────────────────────────
app.post('/auth/register', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password)
      return res.status(400).json({ mensaje: 'Faltan campos: nombre, email, password' });

    const existe = await col.findOne({ email });
    if (existe)
      return res.status(409).json({ mensaje: 'El email ya está registrado' });

    const hash = await bcrypt.hash(password, 10);
    const resultado = await col.insertOne({ nombre, email, password: hash, creadoEn: new Date() });

    const payload = { id: resultado.insertedId.toString(), nombre, email };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });

    console.log('\n════════════════════════════════════════════════════════');
    console.log('🔑  TOKEN JWT GENERADO  (registro de usuario)');
    console.log('────────────────────────────────────────────────────────');
    console.log('  Usuario :', nombre, `<${email}>`);
    console.log('  Token   :', token);
    console.log('════════════════════════════════════════════════════════\n');

    res.status(201).json({ token, usuario: { id: resultado.insertedId, nombre, email } });
  } catch (err) {
    console.error('Error en /auth/register:', err);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// ── POST /auth/login ───────────────────────────────────────────────────────────
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ mensaje: 'Faltan campos: email, password' });

    const usuario = await col.findOne({ email });
    if (!usuario)
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });

    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido)
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });

    const payload = { id: usuario._id.toString(), nombre: usuario.nombre, email: usuario.email };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });

    console.log('\n════════════════════════════════════════════════════════');
    console.log('🔑  TOKEN JWT GENERADO  (login)');
    console.log('────────────────────────────────────────────────────────');
    console.log('  Usuario :', usuario.nombre, `<${usuario.email}>`);
    console.log('  Token   :', token);
    console.log('════════════════════════════════════════════════════════\n');

    res.json({ token, usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email } });
  } catch (err) {
    console.error('Error en /auth/login:', err);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// ── GET /usuarios  (ruta protegida) ───────────────────────────────────────────
app.get('/usuarios', verificarToken, async (req, res) => {
  try {
    const usuarios = await col.find({}, { projection: { password: 0 } }).toArray();
    console.log(`\n📋 GET /usuarios — solicitado por: ${req.usuario.email} — total: ${usuarios.length}`);
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener usuarios' });
  }
});

// ── GET /me  (perfil del token) ────────────────────────────────────────────────
app.get('/me', verificarToken, async (req, res) => {
  try {
    const usuario = await col.findOne(
      { _id: new ObjectId(req.usuario.id) },
      { projection: { password: 0 } }
    );
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    res.json(usuario);
  } catch {
    res.status(400).json({ mensaje: 'Error al obtener perfil' });
  }
});

// ── Iniciar servidor ───────────────────────────────────────────────────────────
async function iniciar() {
  await conectarDB();
  app.listen(PORT, () => {
    console.log(`✓ Servidor corriendo en http://localhost:${PORT}`);
    console.log('  Endpoints disponibles:');
    console.log('    POST /auth/register  → registra usuario y devuelve JWT');
    console.log('    POST /auth/login     → login y devuelve JWT');
    console.log('    GET  /usuarios       → lista usuarios (requiere JWT)');
    console.log('    GET  /me             → perfil propio (requiere JWT)');
  });
}

iniciar().catch(err => {
  console.error('Error al iniciar:', err);
  process.exit(1);
});
