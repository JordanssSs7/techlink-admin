import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/authContext'
import useApi from '../hooks/useApi'
import { GRUPOS, INICIO } from '../menu'
import { iniciarVivo } from '../vivo'
import BienvenidaAdmin from './BienvenidaAdmin'
import EstadoVivo from './EstadoVivo'
import FotoUsuario from './FotoUsuario'
import Sidebar from './Sidebar'

// La pantalla actual y su grupo, para la ruta de la barra superior (Grupo › Pantalla).
function ubicacion(pathname) {
  for (const g of GRUPOS) {
    const e = g.enlaces.find((x) => pathname === x.ruta || pathname.startsWith(`${x.ruta}/`))
    if (e) return { grupo: g.titulo, pagina: e.texto }
  }
  return { grupo: null, pagina: INICIO.texto }
}

// Estructura de todas las pantallas del panel: menú a la izquierda y, a la derecha, la barra superior y la pantalla elegida (Outlet).
// Aquí se abre la conexión en tiempo real, que dura mientras el panel esté abierto.
function LayoutAdmin() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { pathname } = useLocation()
  const { usuario } = useAuth()
  const { grupo, pagina } = ubicacion(pathname)
  // Los datos de la propia cuenta, para mostrar la foto del administrador.
  const { datos: yo } = useApi(`/usuarios/${usuario.id}/`, {}, { vivo: false })

  useEffect(() => iniciarVivo(), [])

  return (
    <div className="app">
      <BienvenidaAdmin />
      <Sidebar abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} foto={yo?.foto} />
      {menuAbierto && <div className="velo" onClick={() => setMenuAbierto(false)} aria-hidden="true" />}

      <div className="contenido">
        <header className="barra-superior">
          <button type="button" className="barra-menu" onClick={() => setMenuAbierto(true)} aria-label="Abrir el menú">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <nav className="migas" aria-label="Ubicación">
            <Link to="/" className="migas-marca">
              <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 3h8l-3 9H3z" fill="currentColor" />
                <path d="M13 3h8v9h-5l-3 9H9z" fill="currentColor" />
              </svg>
              techlink.admin
            </Link>
            <span className="migas-sep" aria-hidden="true">›</span>
            {grupo && <span className="migas-pildora">{grupo}</span>}
            <strong className="migas-pildora actual" aria-current="page">{pagina}</strong>
          </nav>
          <div className="barra-derecha">
            <EstadoVivo />
            <FotoUsuario id={usuario.id} nombres={usuario.nombres} apellidos={usuario.apellidos} version={yo?.foto} tam={36} className="barra-foto" />
          </div>
        </header>
        {/* La clave reinicia la animación de entrada cada vez que cambia la pantalla. */}
        <main key={pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default LayoutAdmin
