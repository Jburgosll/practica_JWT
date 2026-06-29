# Documentación completa — JWT Auth App

## Índice

1. [Descripción general](#1-descripción-general)
2. [Arquitectura del proyecto](#2-arquitectura-del-proyecto)
3. [Estructura de carpetas](#3-estructura-de-carpetas)
4. [Dependencias](#4-dependencias)
5. [Variables de entorno — `.env`](#5-variables-de-entorno--env)
6. [Backend — `index.js`](#6-backend--indexjs)
7. [Frontend — `vite.config.js`](#7-frontend--viteconfigjs)
8. [Frontend — `index.html`](#8-frontend--indexhtml)
9. [Frontend — `main.jsx`](#9-frontend--mainjsx)
10. [Frontend — `App.jsx`](#10-frontend--appjsx)
11. [Frontend — `App.css`](#11-frontend--appcss)
12. [Frontend — `RegisterForm.jsx`](#12-frontend--registerformjsx)
13. [Frontend — `LoginForm.jsx`](#13-frontend--loginformjsx)
14. [Frontend — `UserList.jsx`](#14-frontend--userlistjsx)
15. [Flujo completo de autenticación](#15-flujo-completo-de-autenticación)
16. [Cómo ejecutar el proyecto](#16-cómo-ejecutar-el-proyecto)
17. [Endpoints disponibles](#17-endpoints-disponibles)
18. [Preguntas frecuentes](#18-preguntas-frecuentes)

---

## 1. Descripción general

Esta aplicación demuestra autenticación con **JSON Web Tokens (JWT)** usando:

- **Backend**: Node.js + Express — genera y verifica tokens JWT, persiste usuarios en MongoDB.
- **Frontend**: React + Vite — formularios de registro y login, muestra el token en pantalla y en consola.

Cuando un usuario se registra o inicia sesión, el servidor genera un JWT firmado con una clave secreta, lo devuelve al cliente, y ese token es usado en las siguientes peticiones para acceder a rutas protegidas.

---

## 2. Arquitectura del proyecto

```
Navegador (React)                Servidor (Node/Express)           Base de datos (MongoDB)
─────────────────                ───────────────────────           ──────────────────────
  RegisterForm  ──POST /auth/register──▶  genera JWT  ──inserta usuario──▶  colección usuarios
  LoginForm     ──POST /auth/login────▶  genera JWT  ──busca usuario───▶  colección usuarios
  UserList      ──GET  /usuarios──────▶  verifica JWT ──lista usuarios──▶  colección usuarios
                  (Bearer token)
```

- El frontend corre en el **puerto 5173** (Vite).
- El backend corre en el **puerto 4000** (Express).
- Vite tiene un **proxy** configurado que redirige `/auth`, `/usuarios` y `/me` al puerto 4000, evitando problemas de CORS durante el desarrollo.

---

## 3. Estructura de carpetas

```
jwt-auth-app/
├── backend/
│   ├── .env          ← variables de entorno (secretos, URLs)
│   ├── index.js      ← servidor completo: Express + JWT + MongoDB
│   ├── package.json  ← dependencias del backend
│   └── node_modules/ ← paquetes instalados (npm install)
│
└── frontend/
    ├── index.html            ← HTML base que carga React
    ├── vite.config.js        ← configuración de Vite y proxy
    ├── package.json          ← dependencias del frontend
    ├── node_modules/         ← paquetes instalados (npm install)
    └── src/
        ├── main.jsx          ← punto de entrada de React
        ├── App.jsx           ← componente raíz con estado global
        ├── App.css           ← estilos globales de toda la app
        └── components/
            ├── RegisterForm.jsx  ← formulario de registro
            ├── LoginForm.jsx     ← formulario de login
            └── UserList.jsx      ← tabla de usuarios desde MongoDB
```

---

## 4. Dependencias

### Backend (`backend/package.json`)

```json
{
  "name": "jwt-auth-backend",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "jsonwebtoken": "^9.0.2",
    "mongodb": "^6.12.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.9"
  }
}
```

| Paquete | Para qué sirve |
|---|---|
| `express` | Framework HTTP — maneja rutas, peticiones y respuestas |
| `mongodb` | Driver oficial para conectarse y operar con MongoDB |
| `jsonwebtoken` | Genera (`sign`) y verifica (`verify`) tokens JWT |
| `bcryptjs` | Hashea contraseñas antes de guardarlas y las compara al login |
| `cors` | Permite peticiones desde otros orígenes (el frontend en otro puerto) |
| `dotenv` | Lee el archivo `.env` y carga las variables en `process.env` |
| `nodemon` | (dev) Reinicia el servidor automáticamente al guardar cambios |

**Scripts:**
- `npm start` → ejecuta `node index.js` (producción).
- `npm run dev` → ejecuta `nodemon index.js` (desarrollo con recarga automática).

---

### Frontend (`frontend/package.json`)

```json
{
  "name": "jwt-auth-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.3.5"
  }
}
```

| Paquete | Para qué sirve |
|---|---|
| `react` | Librería principal — componentes, hooks, estado |
| `react-dom` | Renderiza componentes React en el DOM del navegador |
| `vite` | Servidor de desarrollo y bundler ultrarrápido |
| `@vitejs/plugin-react` | Plugin que le enseña a Vite a procesar archivos `.jsx` |

`"type": "module"` indica que todos los archivos `.js` usan `import/export` (ESModules) en vez de `require`.

**Scripts:**
- `npm run dev` → levanta el servidor de desarrollo en `localhost:5173`.
- `npm run build` → genera los archivos estáticos optimizados en `/dist`.
- `npm run preview` → previsualiza el build de producción.

---

## 5. Variables de entorno — `.env`

```env
MONGO_URI=mongodb://localhost:27017
JWT_SECRET=clave_super_secreta_jwt_2024
PORT=4000
```

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `MONGO_URI` | `mongodb://localhost:27017` | Cadena de conexión a MongoDB. En producción sería una URL de Atlas. |
| `JWT_SECRET` | `clave_super_secreta_jwt_2024` | Clave privada para firmar y verificar tokens. Nunca debe exponerse. |
| `PORT` | `4000` | Puerto en el que escucha el servidor Express. |

`dotenv` lee este archivo al arrancar el servidor con `require('dotenv').config()` y carga cada variable en `process.env.NOMBRE`.

---

## 6. Backend — `index.js`

Archivo único que contiene toda la lógica del servidor.

```js
require('dotenv').config();
```
Carga las variables del archivo `.env` en `process.env` antes de que cualquier otro código las necesite. Debe ser la primera línea.

```js
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { MongoClient, ObjectId } = require('mongodb');
```
Importa todos los módulos necesarios:
- `MongoClient` — cliente para conectarse a MongoDB.
- `ObjectId` — convierte un string de ID a formato BSON que MongoDB entiende.

```js
const app = express();
app.use(express.json());
app.use(cors());
```
- `express()` crea la aplicación.
- `express.json()` es un middleware que parsea el cuerpo de las peticiones en formato JSON y lo deja disponible en `req.body`.
- `cors()` añade las cabeceras HTTP necesarias para que el navegador permita peticiones desde `localhost:5173` hacia `localhost:4000`.

```js
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const JWT_SECRET = process.env.JWT_SECRET || 'secreto_por_defecto';
const PORT = process.env.PORT || 4000;
```
Lee las variables de entorno. El operador `||` provee un valor de respaldo si la variable no existe.

```js
const client = new MongoClient(MONGO_URI);
let col;
```
- `client` es la instancia de conexión a MongoDB. Se crea aquí pero la conexión real ocurre dentro de `conectarDB()`.
- `col` se declara con `let` porque se asigna después de conectar. Se usa en todas las rutas.

---

### Función `conectarDB()`

```js
async function conectarDB() {
  await client.connect();
  col = client.db('jwt_app').collection('usuarios');
  console.log('✓ Conectado a MongoDB — base de datos: jwt_app');
}
```
- `client.connect()` abre la conexión TCP con MongoDB (es asíncrono).
- `.db('jwt_app')` selecciona (o crea si no existe) la base de datos llamada `jwt_app`.
- `.collection('usuarios')` selecciona (o crea) la colección `usuarios`.
- La referencia se guarda en la variable global `col` para usarla en los handlers de rutas.

---

### Middleware `verificarToken`

```js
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
```

- `req.headers.authorization` contiene la cabecera HTTP que el cliente envía: `"Bearer eyJhbG..."`.
- Si no existe o no empieza con `"Bearer "`, responde 401 (no autorizado) y corta la ejecución.
- `auth.split(' ')[1]` extrae solo el token (la parte después de `"Bearer "`).
- `jwt.verify(token, JWT_SECRET)` verifica la firma del token y lo decodifica. Si el token es inválido, fue alterado, o expiró, lanza una excepción que el `catch` captura.
- Si el token es válido, el payload decodificado (que contiene `id`, `nombre`, `email`) se guarda en `req.usuario` para que la ruta que sigue pueda usarlo.
- `next()` transfiere el control a la función siguiente en la cadena de middlewares (el handler de la ruta).

---

### Ruta `POST /auth/register`

```js
app.post('/auth/register', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
```
Desestructura los tres campos del cuerpo JSON de la petición.

```js
    if (!nombre || !email || !password)
      return res.status(400).json({ mensaje: 'Faltan campos: nombre, email, password' });
```
Validación básica. HTTP 400 = Bad Request (petición malformada).

```js
    const existe = await col.findOne({ email });
    if (existe)
      return res.status(409).json({ mensaje: 'El email ya está registrado' });
```
Busca en MongoDB si ya hay un documento con ese email. HTTP 409 = Conflict.

```js
    const hash = await bcrypt.hash(password, 10);
```
Hashea la contraseña. El `10` es el número de "salt rounds" — cuántas veces se aplica el algoritmo. Más rounds = más seguro pero más lento. 10 es el valor estándar recomendado.

```js
    const resultado = await col.insertOne({ nombre, email, password: hash, creadoEn: new Date() });
```
Inserta el nuevo usuario en MongoDB. Se guarda el hash, nunca la contraseña en texto plano. `creadoEn` guarda la fecha y hora exacta de registro.

```js
    const payload = { id: resultado.insertedId.toString(), nombre, email };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });
```
- `payload` es el objeto que se codifica dentro del token. Contiene el ID del usuario en MongoDB, su nombre y email.
- `jwt.sign()` firma el payload con `JWT_SECRET` y genera el token.
- `expiresIn: '2h'` añade el campo `exp` al token: expira 2 horas después de su creación.

```js
    console.log('\n════════════════════════════════════════════════════════');
    console.log('🔑  TOKEN JWT GENERADO  (registro de usuario)');
    console.log('────────────────────────────────────────────────────────');
    console.log('  Usuario :', nombre, `<${email}>`);
    console.log('  Token   :', token);
    console.log('════════════════════════════════════════════════════════\n');
```
Imprime el token en la consola del servidor de forma legible.

```js
    res.status(201).json({ token, usuario: { id: resultado.insertedId, nombre, email } });
```
HTTP 201 = Created. Devuelve el token y los datos básicos del usuario (sin la contraseña hasheada).

```js
  } catch (err) {
    console.error('Error en /auth/register:', err);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});
```
Captura cualquier error inesperado (fallo de conexión, error de MongoDB, etc.) y responde 500.

---

### Ruta `POST /auth/login`

```js
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ mensaje: 'Faltan campos: email, password' });
```
Valida que vengan ambos campos.

```js
    const usuario = await col.findOne({ email });
    if (!usuario)
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
```
Busca el usuario por email. Si no existe, responde 401. Se usa el mismo mensaje genérico "Credenciales inválidas" tanto si el email no existe como si la contraseña es incorrecta — esto evita que un atacante sepa si el email está registrado.

```js
    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido)
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
```
`bcrypt.compare` hashea la contraseña ingresada con el mismo salt que se usó al registrar y compara. Devuelve `true` si coinciden, `false` si no.

```js
    const payload = { id: usuario._id.toString(), nombre: usuario.nombre, email: usuario.email };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });
```
Genera un token nuevo. Aunque sea el mismo usuario, el token será diferente porque el timestamp `iat` cambia.

```js
    console.log('\n════════════════════════════════════════════════════════');
    console.log('🔑  TOKEN JWT GENERADO  (login)');
    console.log('────────────────────────────────────────────────────────');
    console.log('  Usuario :', usuario.nombre, `<${usuario.email}>`);
    console.log('  Token   :', token);
    console.log('════════════════════════════════════════════════════════\n');
```
Imprime en consola del servidor.

```js
    res.json({ token, usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email } });
```
HTTP 200 por defecto. Devuelve el token y datos del usuario sin el campo `password`.

---

### Ruta `GET /usuarios` (protegida)

```js
app.get('/usuarios', verificarToken, async (req, res) => {
  try {
    const usuarios = await col.find({}, { projection: { password: 0 } }).toArray();
    console.log(`\n📋 GET /usuarios — solicitado por: ${req.usuario.email} — total: ${usuarios.length}`);
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener usuarios' });
  }
});
```
- `verificarToken` es el segundo argumento — se ejecuta antes del handler. Si falla, el handler nunca se llega a ejecutar.
- `col.find({})` busca todos los documentos. El `{}` vacío como filtro significa "sin condición = todos".
- `{ projection: { password: 0 } }` excluye el campo `password` de cada documento devuelto. El `0` significa "excluir".
- `.toArray()` convierte el cursor de MongoDB en un array de JavaScript.
- `req.usuario.email` viene del payload decodificado en `verificarToken`.

---

### Ruta `GET /me` (protegida)

```js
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
```
- Busca el usuario por su `_id` de MongoDB.
- `new ObjectId(req.usuario.id)` convierte el string del ID (que viajó en el payload del JWT) al tipo `ObjectId` que MongoDB requiere para buscar por `_id`.
- Devuelve el perfil del usuario autenticado sin su contraseña.

---

### Función `iniciar()`

```js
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
```
- Primero espera que la conexión a MongoDB se establezca (`await conectarDB()`). Si el servidor empezara a escuchar antes, las rutas fallarían porque `col` sería `undefined`.
- `app.listen(PORT, callback)` pone el servidor a escuchar peticiones HTTP en el puerto indicado. El callback se ejecuta cuando ya está listo.
- `.catch(err => process.exit(1))` — si `conectarDB()` lanza un error (MongoDB no disponible), el proceso termina con código 1 (error) en vez de quedar corriendo en un estado inválido.

---

## 7. Frontend — `vite.config.js`

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:4000',
      '/usuarios': 'http://localhost:4000',
      '/me': 'http://localhost:4000',
    },
  },
})
```

- `plugins: [react()]` habilita el soporte para JSX y el fast-refresh (actualización instantánea sin recargar la página).
- `server.port: 5173` establece el puerto del servidor de desarrollo.
- `proxy` es la clave del funcionamiento en desarrollo: cualquier petición `fetch('/auth/register')` que haga el navegador hacia `localhost:5173/auth/register` es redirigida internamente por Vite a `localhost:4000/auth/register`. Esto evita el error CORS que ocurriría si el navegador hiciera la petición directamente al puerto 4000 desde el origen 5173.

---

## 8. Frontend — `index.html`

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>JWT Auth App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- Es el único archivo HTML de la aplicación. React se inserta completamente dentro de `<div id="root">`.
- `<script type="module">` carga `main.jsx` como un módulo ES. Vite lo intercepta en desarrollo y lo transforma.
- `meta charset="UTF-8"` permite caracteres especiales como tildes y ñ.
- `meta viewport` hace que la página se vea bien en dispositivos móviles.

---

## 9. Frontend — `main.jsx`

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './App.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- `createRoot` es la API moderna de React 18 para montar la aplicación.
- `document.getElementById('root')` apunta al `<div id="root">` del HTML.
- `.render()` inserta el árbol de componentes React dentro de ese div.
- `<StrictMode>` es un componente especial de React que en desarrollo activa advertencias adicionales y ejecuta algunos efectos dos veces para detectar problemas. No afecta la producción.
- `import './App.css'` carga los estilos globales. Se importa aquí para que estén disponibles desde el primer render.

---

## 10. Frontend — `App.jsx`

Componente raíz. Gestiona el estado global de autenticación.

```jsx
import { useState } from 'react'
import RegisterForm from './components/RegisterForm'
import LoginForm from './components/LoginForm'
import UserList from './components/UserList'
```
Importa el hook `useState` y los tres componentes hijos.

```jsx
export default function App() {
  const [token, setToken] = useState(null)
  const [usuario, setUsuario] = useState(null)
  const [tab, setTab] = useState('register')
```
- `token` — almacena el JWT recibido del servidor. `null` significa que no hay sesión activa.
- `usuario` — objeto con `{ id, nombre, email }` del usuario autenticado.
- `tab` — controla qué formulario se muestra: `'register'` o `'login'`.

```jsx
  const handleAuth = (data) => {
    setToken(data.token)
    setUsuario(data.usuario)
    console.log('\n════════════════════════════════════════════════════════')
    console.log('🔑  TOKEN JWT recibido en el FRONTEND')
    console.log('────────────────────────────────────────────────────────')
    console.log('  Token   :', data.token)
    console.log('  Usuario :', data.usuario)
    console.log('════════════════════════════════════════════════════════\n')
  }
```
Función que recibe `{ token, usuario }` desde `RegisterForm` o `LoginForm` cuando el servidor responde con éxito. Actualiza el estado e imprime el token en la consola del navegador (F12 → Console).

```jsx
  const handleLogout = () => {
    setToken(null)
    setUsuario(null)
    console.log('🚪 Sesión cerrada — token eliminado del estado')
  }
```
Cierra la sesión limpiando el estado. Al no haber almacenamiento persistente (localStorage, cookies), el token se pierde al hacer logout o al recargar la página.

```jsx
  if (token) {
    return (
      <div className="container">
        <header>
          <h1>JWT Auth App</h1>
          <div className="user-info">
            <span>Hola, <strong>{usuario.nombre}</strong></span>
            <button onClick={handleLogout} className="btn-logout">Cerrar sesión</button>
          </div>
        </header>

        <div className="token-box">
          <span className="token-label">Token JWT activo <em>(también en consola del navegador)</em></span>
          <code className="token-value">{token}</code>
        </div>

        <UserList token={token} />
      </div>
    )
  }
```
Si hay un token en el estado, renderiza la vista autenticada: cabecera con nombre del usuario, botón de logout, caja con el token visible, y la lista de usuarios.

```jsx
  return (
    <div className="container">
      <header>
        <h1>JWT Auth App</h1>
        <p className="subtitle">Registro y login con token JWT + MongoDB</p>
      </header>

      <div className="tabs">
        <button
          className={tab === 'register' ? 'active' : ''}
          onClick={() => setTab('register')}
        >
          Registro
        </button>
        <button
          className={tab === 'login' ? 'active' : ''}
          onClick={() => setTab('login')}
        >
          Login
        </button>
      </div>

      {tab === 'register'
        ? <RegisterForm onAuth={handleAuth} />
        : <LoginForm onAuth={handleAuth} />
      }
    </div>
  )
}
```
Si no hay token, renderiza la vista pública: tabs para cambiar entre formularios, y el formulario activo. `onAuth={handleAuth}` pasa la función como prop para que los hijos la llamen cuando reciban el token del servidor.

---

## 11. Frontend — `App.css`

Estilos globales con tema oscuro inspirado en GitHub.

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
```
Reset básico. `box-sizing: border-box` hace que el padding y border se incluyan en el ancho/alto del elemento en vez de sumarse, lo que simplifica el diseño.

```css
body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #0d1117;
  color: #c9d1d9;
  min-height: 100vh;
}
```
Fondo casi negro (`#0d1117`) y texto gris claro (`#c9d1d9`). `min-height: 100vh` asegura que el fondo cubra toda la pantalla incluso si el contenido es corto.

```css
.container {
  max-width: 820px;
  margin: 0 auto;
  padding: 2rem 1.25rem;
}
```
Limita el ancho del contenido y lo centra horizontalmente con `margin: 0 auto`.

**Secciones de estilos:**

| Clase | Propósito |
|---|---|
| `header` | Flexbox horizontal, borde inferior separador |
| `h1` | Título azul claro `#58a6ff` |
| `.subtitle` | Texto descriptivo en gris suave |
| `.user-info` | Nombre del usuario y botón logout alineados |
| `.btn-logout` | Botón rojo para cerrar sesión |
| `.tabs` | Dos botones que actúan como pestañas |
| `.tabs button.active` | Pestaña activa en azul sólido |
| `.form` | Tarjeta oscura con borde y borde redondeado |
| `.field` | Agrupa label + input con espaciado inferior |
| `.field input` | Input oscuro, borde sutil, cambia a azul en focus |
| `button[type="submit"]` | Botón verde, deshabilitado con opacidad reducida |
| `.error` | Texto rojo con fondo rojo translúcido y borde izquierdo |
| `.hint` | Texto pequeño informativo en gris oscuro |
| `.token-box` | Contenedor del token JWT |
| `.token-value` | El token en fuente monospace y color verde |
| `.user-list` | Tarjeta que contiene la tabla de usuarios |
| `.list-header` | Título y botón actualizar en fila |
| `.btn-refresh` | Botón transparente con borde, se ilumina en hover |
| `table, th, td` | Tabla con bordes horizontales y hover suave en filas |

---

## 12. Frontend — `RegisterForm.jsx`

```jsx
import { useState } from 'react'

export default function RegisterForm({ onAuth }) {
```
Recibe `onAuth` como prop — es la función `handleAuth` de `App.jsx`.

```jsx
  const [form, setForm] = useState({ nombre: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
```
- `form` — objeto controlado que sincroniza los valores de los tres inputs.
- `error` — mensaje de error a mostrar al usuario.
- `loading` — indica si hay una petición en curso para deshabilitar el botón y evitar doble envío.

```jsx
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
```
Un solo handler para los tres inputs. `e.target.name` identifica qué campo cambió (porque los inputs tienen `name="nombre"`, `name="email"`, etc.) y el spread `...form` preserva los valores de los otros campos.

```jsx
  const handleSubmit = async (e) => {
    e.preventDefault()
```
`e.preventDefault()` evita que el formulario recargue la página (comportamiento nativo del navegador).

```jsx
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
```
- `fetch` hace la petición HTTP. Va a `/auth/register` que Vite redirige al backend.
- `Content-Type: application/json` le indica al servidor que el cuerpo es JSON.
- `JSON.stringify(form)` serializa el objeto `{ nombre, email, password }` a texto JSON.

```jsx
      const data = await res.json()
      if (!res.ok) return setError(data.mensaje)
```
`res.ok` es `true` si el código HTTP es 200-299. Si el servidor responde 400, 409, 500, etc., `res.ok` es `false` y se muestra el mensaje de error.

```jsx
      onAuth(data)
```
Si todo salió bien, llama a `handleAuth` de `App.jsx` con `{ token, usuario }` — esto actualiza el estado global y cambia la vista.

```jsx
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }
```
- `catch` captura errores de red (servidor apagado, sin internet).
- `finally` siempre se ejecuta, restaurando `loading` a `false`.

```jsx
  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Crear cuenta</h2>

      <div className="field">
        <label>Nombre</label>
        <input
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
          placeholder="Tu nombre completo"
          required
        />
      </div>
      ...
      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={loading}>
        {loading ? 'Registrando...' : 'Registrarse'}
      </button>

      <p className="hint">El token JWT se mostrará en consola del servidor y del navegador.</p>
    </form>
  )
}
```
- `value={form.nombre}` + `onChange={handleChange}` convierten el input en un "componente controlado" — React controla su valor en todo momento.
- `required` es validación nativa del navegador antes de que se ejecute `handleSubmit`.
- `disabled={loading}` bloquea el botón mientras espera la respuesta.
- `{loading ? 'Registrando...' : 'Registrarse'}` cambia el texto del botón para dar feedback visual.
- `{error && <p>}` — el párrafo de error solo se renderiza si `error` tiene contenido (string no vacío).

---

## 13. Frontend — `LoginForm.jsx`

Estructura idéntica a `RegisterForm` pero con solo dos campos (`email` y `password`) y apuntando a `/auth/login`.

```jsx
import { useState } from 'react'

export default function LoginForm({ onAuth }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) return setError(data.mensaje)
      onAuth(data)
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Iniciar sesión</h2>
      <div className="field">
        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange}
          placeholder="tu@email.com" required />
      </div>
      <div className="field">
        <label>Contraseña</label>
        <input name="password" type="password" value={form.password} onChange={handleChange}
          placeholder="Tu contraseña" required />
      </div>
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? 'Entrando...' : 'Iniciar sesión'}
      </button>
      <p className="hint">El token JWT se mostrará en consola del servidor y del navegador.</p>
    </form>
  )
}
```

La única diferencia respecto a `RegisterForm` es:
- Sin el campo `nombre`.
- `fetch('/auth/login', ...)` en vez de `/auth/register`.
- Texto del botón diferente.

---

## 14. Frontend — `UserList.jsx`

```jsx
import { useState, useEffect } from 'react'

export default function UserList({ token }) {
```
Recibe el token como prop para incluirlo en la cabecera de autorización.

```jsx
  const [usuarios, setUsuarios] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
```
- `usuarios` — array de objetos de usuario desde MongoDB.
- `loading` inicia en `true` porque la petición ocurre inmediatamente al montar.

```jsx
  const cargarUsuarios = () => {
    setLoading(true)
    fetch('/usuarios', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setUsuarios(data)
          setError('')
        } else {
          setError(data.mensaje)
        }
      })
      .catch(() => setError('Error al cargar usuarios'))
      .finally(() => setLoading(false))
  }
```
- La cabecera `Authorization: Bearer <token>` es el estándar para enviar JWTs en HTTP.
- Si la respuesta es un array, son los usuarios. Si es un objeto, es un error del servidor.
- `.catch()` captura errores de red.
- `.finally()` siempre desactiva el loading.

```jsx
  useEffect(() => {
    cargarUsuarios()
  }, [token])
```
`useEffect` ejecuta `cargarUsuarios` cuando el componente se monta por primera vez. El array `[token]` es la lista de dependencias: si el token cambiara (relogin), se volvería a ejecutar automáticamente.

```jsx
  return (
    <div className="user-list">
      <div className="list-header">
        <h2>Usuarios en MongoDB</h2>
        <button onClick={cargarUsuarios} className="btn-refresh">Actualizar</button>
      </div>

      {loading && <p className="loading">Cargando...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Creado</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: '#718096' }}>
                  Sin usuarios aún
                </td>
              </tr>
            ) : (
              usuarios.map((u, i) => (
                <tr key={u._id}>
                  <td>{i + 1}</td>
                  <td>{u.nombre}</td>
                  <td>{u.email}</td>
                  <td>{u.creadoEn ? new Date(u.creadoEn).toLocaleString('es-ES') : '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}
```
- La tabla solo se renderiza cuando `!loading && !error`.
- `key={u._id}` — React necesita un identificador único por cada elemento de una lista para rastrear cambios eficientemente.
- `colSpan="4"` hace que la celda "Sin usuarios aún" ocupe las 4 columnas.
- `new Date(u.creadoEn).toLocaleString('es-ES')` formatea la fecha al locale español: `28/6/2026, 15:30:00`.
- El `?` en `u.creadoEn ?` es un guard por si algún documento antiguo no tiene ese campo.

---

## 15. Flujo completo de autenticación

### Registro de usuario

```
1. Usuario llena el formulario (nombre, email, password) y hace clic en "Registrarse"
2. RegisterForm.jsx hace POST /auth/register con los datos en JSON
3. Vite proxy redirige la petición a localhost:4000/auth/register
4. El servidor valida que vengan todos los campos
5. Verifica que el email no esté registrado ya en MongoDB
6. Hashea la contraseña con bcrypt (10 rounds)
7. Inserta el documento { nombre, email, password: hash, creadoEn } en MongoDB
8. Genera el JWT: jwt.sign({ id, nombre, email }, SECRET, { expiresIn: '2h' })
9. Imprime el token en la consola del servidor
10. Responde con { token, usuario: { id, nombre, email } }
11. RegisterForm llama a onAuth(data)
12. App.jsx ejecuta handleAuth: guarda token y usuario en el estado
13. App.jsx imprime el token en la consola del navegador (F12)
14. React re-renderiza mostrando la vista autenticada con el token visible
```

### Login

```
1. Usuario ingresa email y password, hace clic en "Iniciar sesión"
2. LoginForm.jsx hace POST /auth/login
3. El servidor busca el usuario por email
4. Compara la contraseña ingresada contra el hash con bcrypt.compare
5. Si coinciden, genera un nuevo JWT con los mismos datos
6. Imprime el token en consola del servidor
7. Responde con { token, usuario }
8. Igual que el registro desde el paso 11
```

### Consulta de usuarios (ruta protegida)

```
1. UserList.jsx se monta (después del login/registro)
2. Hace GET /usuarios con la cabecera: Authorization: Bearer <token>
3. El middleware verificarToken extrae el token de la cabecera
4. jwt.verify lo decodifica y verifica la firma con JWT_SECRET
5. Si es válido, guarda el payload en req.usuario y llama a next()
6. El handler obtiene todos los usuarios de MongoDB (sin el campo password)
7. Imprime en consola del servidor quién hizo la consulta y cuántos resultados hay
8. Responde con el array de usuarios
9. UserList.jsx los muestra en la tabla
```

---

## 16. Cómo ejecutar el proyecto

### Requisitos previos

- Node.js 18 o superior instalado.
- MongoDB corriendo en `localhost:27017`. Puede ser la instalación local o [MongoDB Community Server](https://www.mongodb.com/try/download/community).

### Paso 1 — Instalar dependencias (solo la primera vez)

```bash
# Backend
cd jwt-auth-app/backend
npm install

# Frontend
cd jwt-auth-app/frontend
npm install
```

### Paso 2 — Iniciar el backend

```bash
cd jwt-auth-app/backend
npm run dev
```

Salida esperada en consola:
```
✓ Conectado a MongoDB — base de datos: jwt_app
✓ Servidor corriendo en http://localhost:4000
  Endpoints disponibles:
    POST /auth/register  → registra usuario y devuelve JWT
    POST /auth/login     → login y devuelve JWT
    GET  /usuarios       → lista usuarios (requiere JWT)
    GET  /me             → perfil propio (requiere JWT)
```

### Paso 3 — Iniciar el frontend

Abrir otra terminal:

```bash
cd jwt-auth-app/frontend
npm run dev
```

Salida esperada:
```
  VITE v6.x.x  ready in Xms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

### Paso 4 — Usar la aplicación

1. Abrir `http://localhost:5173` en el navegador.
2. Llenar el formulario de registro.
3. Revisar la consola del servidor — verá el token impreso.
4. Revisar la consola del navegador (F12) — verá el token impreso.
5. El token también aparece en pantalla en verde.
6. La tabla de usuarios carga automáticamente.

---

## 17. Endpoints disponibles

| Método | Ruta | Auth | Body | Respuesta exitosa |
|---|---|---|---|---|
| `POST` | `/auth/register` | No | `{ nombre, email, password }` | `201 { token, usuario }` |
| `POST` | `/auth/login` | No | `{ email, password }` | `200 { token, usuario }` |
| `GET` | `/usuarios` | Bearer JWT | — | `200 [{ _id, nombre, email, creadoEn }]` |
| `GET` | `/me` | Bearer JWT | — | `200 { _id, nombre, email, creadoEn }` |

**Ejemplo de token JWT decodificado (payload):**
```json
{
  "id": "6765abc123def456789012",
  "nombre": "Juan",
  "email": "juan@email.com",
  "iat": 1735400000,
  "exp": 1735407200
}
```
- `iat` (issued at) — timestamp Unix de cuando fue creado.
- `exp` (expiration) — timestamp Unix de cuando expira (iat + 7200 segundos = 2 horas).

---

## 18. Preguntas frecuentes

**¿El token cambia si hago login dos veces con el mismo usuario?**
Sí. Cada vez que se llama a `jwt.sign()` se genera un token diferente porque el campo `iat` (timestamp de creación) siempre es distinto.

**¿Qué pasa si el token expira?**
La función `jwt.verify()` lanza una excepción `TokenExpiredError` que el middleware `verificarToken` captura y responde con `401 Token inválido o expirado`. El usuario tendría que hacer login nuevamente.

**¿Por qué no se guarda el token en localStorage?**
Por simplicidad del ejemplo. En producción se suele guardar en `localStorage` (menos seguro, vulnerable a XSS) o en una cookie `httpOnly` (más seguro, no accesible desde JavaScript).

**¿La contraseña se guarda en texto plano en MongoDB?**
No. Se guarda el hash de bcrypt, que se ve así: `$2a$10$N9qo8uLOickgx2ZMRZoMy...`. Es irreversible — bcrypt no se puede "desencriptar".

**¿Qué es `JWT_SECRET` y por qué es importante?**
Es la clave privada del servidor usada para firmar todos los tokens. Si alguien la conoce, puede generar tokens falsos con cualquier identidad. Nunca debe estar en el código fuente ni en el repositorio.

**¿Por qué se necesita el proxy de Vite?**
Sin el proxy, el navegador haría `fetch('http://localhost:4000/auth/register')` desde el origen `http://localhost:5173`. El navegador bloquea esto por la política de Same-Origin a menos que el servidor envíe las cabeceras CORS correctas. El proxy evita este problema redirigiendo la petición desde el servidor de Vite (mismo origen que la app).
