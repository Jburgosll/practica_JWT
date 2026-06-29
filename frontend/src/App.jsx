import { useState, useEffect } from 'react'
import RegisterForm from './components/RegisterForm'
import LoginForm from './components/LoginForm'
import UserList from './components/UserList'

export default function App() {
  const [token, setToken] = useState(null)
  const [usuario, setUsuario] = useState(null)
  const [tab, setTab] = useState('register')
  const [cargando, setCargando] = useState(true) // ← Nuevo

  // ── Al montar, recupera el token de localStorage ──
  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      verificarToken(savedToken)
    } else {
      setCargando(false)
    }
  }, [])

  // ── Verifica si el token sigue siendo válido ──
  const verificarToken = async (t) => {
    try {
      const res = await fetch('/me', {
        headers: { 'Authorization': `Bearer ${t}` }
      })
      if (res.ok) {
        const data = await res.json()
        setToken(t)
        setUsuario(data)
        console.log('✓ Token recuperado de localStorage y verificado')
      } else {
        // Token expirado
        localStorage.removeItem('token')
        console.log('✗ Token expirado')
      }
    } catch (err) {
      localStorage.removeItem('token')
      console.error('Error verificando token:', err)
    } finally {
      setCargando(false)
    }
  }

  const handleAuth = (data) => {
    // ← AQUÍ: Guardar en localStorage
    localStorage.setItem('token', data.token)
    
    setToken(data.token)
    setUsuario(data.usuario)
    console.log('\n════════════════════════════════════════════════════════')
    console.log('🔑  TOKEN JWT recibido en el FRONTEND')
    console.log('────────────────────────────────────────────────────────')
    console.log('  Token   :', data.token)
    console.log('  Usuario :', data.usuario)
    console.log('════════════════════════════════════════════════════════\n')
  }

  const handleLogout = () => {
    // ← AQUÍ: Eliminar de localStorage
    localStorage.removeItem('token')
    
    setToken(null)
    setUsuario(null)
    console.log('🚪 Sesión cerrada — token eliminado')
  }

  // ← Mientras verifica el token, muestra loading
  if (cargando) {
    return <div className="container" style={{ textAlign: 'center', paddingTop: '50px' }}>Cargando...</div>
  }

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
