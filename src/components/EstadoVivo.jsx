import { useEffect, useState } from 'react'
import { useVivo } from '../vivo'

function hace(ms) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 5) return 'ahora mismo'
  if (s < 60) return `hace ${s} s`
  return `hace ${Math.round(s / 60)} min`
}

// Indicador de la barra superior: "En vivo" con un punto que late cuando la conexión en tiempo real está abierta,
// cuántas personas tienen la aplicación abierta y cuándo llegaron los últimos datos.
function EstadoVivo() {
  const { conectado, enLinea, actualizado } = useVivo()
  const [ahora, setAhora] = useState(() => Date.now())

  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className={`estado-vivo${conectado ? ' conectado' : ''}`} title={`Datos actualizados ${hace(ahora - actualizado)}`}>
      <span className="estado-vivo-punto" aria-hidden="true" />
      <span className="estado-vivo-texto">{conectado ? 'En vivo' : 'Actualizando'}</span>
      {conectado && <span className="estado-vivo-cuenta">{enLinea.size} en línea</span>}
      <span className="estado-vivo-hace">{hace(ahora - actualizado)}</span>
    </div>
  )
}

export default EstadoVivo
