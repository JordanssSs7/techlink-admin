import { useEffect, useState } from 'react'
import fondo from '../assets/fondo-textura.webp'
import { useAuth } from '../auth/authContext'

const CLAVE = 'techlink-admin-bienvenida'
const DURACION = 3000 // cuánto se ve la pantalla de bienvenida
const SALIDA = 600 // lo que tarda en desvanecerse

function yaSeVio() {
  try {
    return sessionStorage.getItem(CLAVE) === '1'
  } catch {
    return false
  }
}

// Pantalla de bienvenida al entrar al panel: la textura de fondo, el saludo y los puntos que giran (los mismos del resto de la
// aplicación). Se muestra una vez por inicio de sesión, unos 3 segundos, y se puede saltar con un clic.
function BienvenidaAdmin() {
  const { usuario } = useAuth()
  const [fase, setFase] = useState(() => (yaSeVio() ? 'fuera' : 'dentro'))

  useEffect(() => {
    if (fase !== 'dentro') return undefined
    try {
      sessionStorage.setItem(CLAVE, '1')
    } catch {
      // Sin almacenamiento: se vuelve a mostrar al recargar, no pasa nada.
    }
    const t = setTimeout(() => setFase('saliendo'), DURACION)
    return () => clearTimeout(t)
  }, [fase])

  useEffect(() => {
    if (fase !== 'saliendo') return undefined
    const t = setTimeout(() => setFase('fuera'), SALIDA)
    return () => clearTimeout(t)
  }, [fase])

  if (fase === 'fuera') return null
  const nombre = (usuario?.nombres || '').split(' ')[0]

  return (
    <div className={`bienvenida${fase === 'saliendo' ? ' saliendo' : ''}`} role="status" aria-live="polite" onClick={() => setFase('saliendo')}>
      <img className="bienvenida-fondo" src={fondo} alt="" />
      <div className="bienvenida-centro">
        <svg className="bienvenida-logo" width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 3h8l-3 9H3z" fill="currentColor" />
          <path d="M13 3h8v9h-5l-3 9H9z" fill="currentColor" />
        </svg>
        <p className="bienvenida-eyebrow">Panel de administración</p>
        <h1>Bienvenido{nombre ? `, ${nombre}` : ''}.</h1>
        <p className="bienvenida-sub">Preparando tu panel…</p>
        <span className="cargando-orbita" aria-hidden="true"><i /><i /><i /></span>
      </div>
    </div>
  )
}

export default BienvenidaAdmin
