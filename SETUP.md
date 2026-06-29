# Guía de instalación — practica-JWT

## Requisitos previos

Instalar en el dispositivo antes de continuar:

- [Node.js](https://nodejs.org/) v18 o superior
- [MongoDB](https://www.mongodb.com/try/download/community) (Community Edition) corriendo localmente en el puerto `27017`

---

## 1. Clonar el repositorio

```bash
git clone <URL-del-repositorio>
cd practica-JWT
```

---

## 2. Configurar el backend

```bash
cd backend
npm install
```

Crear el archivo de variables de entorno (este archivo **no** se sube al repositorio):

```bash
# Crear backend/.env con el siguiente contenido:
MONGO_URI=mongodb://localhost:27017
JWT_SECRET=clave_super_secreta_jwt_2024
PORT=4000
```

Iniciar el backend:

```bash
npm run dev       # modo desarrollo (con nodemon)
# o
npm start         # modo producción
```

El backend queda disponible en `http://localhost:4000`.

---

## 3. Configurar el frontend

Abrir una **nueva terminal**:

```bash
cd frontend
npm install
npm run dev
```

El frontend queda disponible en `http://localhost:5173`.

---

## Resumen rápido

| Paso | Comando |
|------|---------|
| Instalar backend | `cd backend && npm install` |
| Crear `.env` | Ver sección 2 |
| Arrancar backend | `npm run dev` (dentro de `/backend`) |
| Instalar frontend | `cd frontend && npm install` |
| Arrancar frontend | `npm run dev` (dentro de `/frontend`) |

> Tener MongoDB corriendo es obligatorio para que el backend funcione.
