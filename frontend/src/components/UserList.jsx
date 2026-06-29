import { useState, useEffect } from 'react'

export default function UserList({ token }) {
  const [usuarios, setUsuarios] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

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

  useEffect(() => {
    cargarUsuarios()
  }, [token])

  return (
    <div className="user-list">
      <div className="list-header">
        <h2>Usuarios en MongoDB</h2>
        <button onClick={cargarUsuarios} className="btn-refresh">
          Actualizar
        </button>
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
