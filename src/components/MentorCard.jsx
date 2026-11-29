import { useState } from 'react'
import FotoUsuario from './FotoUsuario'
import Icono from './Icono'
import SesionItem from './SesionItem'

// Fila de un mentor: nombre, especialidad, sesiones y horas. Al hacer clic se abre su perfil con los cursos y las sesiones (relación 1:N).
function MentorCard({ mentor }) {
  const [abierto, setAbierto] = useState(false)
  const confirmadas = mentor.sesiones.filter((s) => s.estado === 'CONFIRMADA')
  const totalHoras = confirmadas.reduce((suma, s) => suma + s.horas, 0)

  return (
    <article className={`fila-plegable${abierto ? ' abierta' : ''}`}>
      <button type="button" className="fila-resumen" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <FotoUsuario id={mentor.usuario_id} nombres={mentor.nombre.split(' ')[0]} apellidos={mentor.nombre.split(' ').slice(1).join(' ')} version={mentor.foto} tam={38} enLinea />
        <span className="fila-titulo">
          <strong>{mentor.nombre}</strong>
          <small>{mentor.especialidad || 'Sin especialidad registrada'}</small>
        </span>
        <span className="fila-dato">{mentor.sesiones.length} {mentor.sesiones.length === 1 ? 'sesión' : 'sesiones'}</span>
        <span className="etiqueta neutra">{totalHoras} h</span>
        <span className="fila-flecha"><Icono nombre="flecha" tam={16} /></span>
      </button>

      <div className="fila-detalle"><div>
        {mentor.cursos.length > 0 && (
          <ul className="chips">
            {mentor.cursos.map((c) => <li key={c}>{c}</li>)}
          </ul>
        )}
        <p className="texto-suave">
          Fortalezas: {mentor.fortalezas.join(', ') || '—'} · {mentor.horarios_activos} horarios disponibles
        </p>
        {mentor.sesiones.length === 0 ? (
          <p className="texto-suave">Sin sesiones registradas.</p>
        ) : (
          <ul className="mentor-sesiones">
            {mentor.sesiones.map((s) => <SesionItem key={s.id} sesion={s} />)}
          </ul>
        )}
      </div></div>
    </article>
  )
}

export default MentorCard
