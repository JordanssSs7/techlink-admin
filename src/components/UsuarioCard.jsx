import { useState } from 'react'
import { useVivo } from '../vivo'
import FotoUsuario from './FotoUsuario'
import Icono from './Icono'
import Seleccion from './Seleccion'

const ROLES = { ESTUDIANTE: 'Estudiante', MENTOR: 'Mentor', ADMIN: 'Administrador' }

// Fila compacta de un usuario: se ve el nombre, el correo, el rol y el estado. Al hacer clic se abre el detalle,
// donde se cambia el rol o se activa y desactiva la cuenta; el padre se entera con onCambiarRol y onCambiarEstado.
function UsuarioCard({ usuario, error, onCambiarRol, onCambiarEstado }) {
  const [abierto, setAbierto] = useState(false)
  const { enLinea } = useVivo()
  const conectado = enLinea.has(usuario.id)
  const activo = usuario.estado === 'ACTIVO'
  const detalle = [
    usuario.ciclo ? `Ciclo ${usuario.ciclo}` : null,
    usuario.especialidad,
    usuario.proveedor === 'GOOGLE' ? 'Entra con Google' : 'Entra con contraseña',
  ].filter(Boolean)

  return (
    <article className={`fila-plegable${abierto ? ' abierta' : ''}${activo ? '' : ' inactiva'}`}>
      <button type="button" className="fila-resumen" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <FotoUsuario id={usuario.id} nombres={usuario.nombres} apellidos={usuario.apellidos} version={usuario.foto} tam={38} enLinea />
        <span className="fila-titulo">
          <strong>
            {usuario.nombre_completo}
            {conectado && <span className="en-linea-texto">En línea</span>}
          </strong>
          <small>{usuario.correo}</small>
        </span>
        <span className="etiqueta neutra fila-rol">{ROLES[usuario.rol] ?? usuario.rol}</span>
        <span className={activo ? 'estado-punto activo' : 'estado-punto'} title={activo ? 'Activo' : 'Inactivo'}>{activo ? 'Activo' : 'Inactivo'}</span>
        <span className="fila-flecha"><Icono nombre="flecha" tam={16} /></span>
      </button>

      <div className="fila-detalle"><div>
        <p className="texto-suave">{detalle.join(' · ')}</p>
        {usuario.bloqueado && <span className="etiqueta ambar">Bloqueada por intentos fallidos</span>}
        <div className="fila-controles">
          <label className="campo">
            Rol
            <Seleccion value={usuario.rol} onChange={(e) => onCambiarRol(e.target.value)}>
              {Object.entries(ROLES).map(([valor, texto]) => (
                <option key={valor} value={valor}>{texto}</option>
              ))}
            </Seleccion>
          </label>
          <button type="button" className="btn btn-borde" onClick={onCambiarEstado}>
            {activo ? 'Desactivar cuenta' : 'Activar cuenta'}
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </div></div>
    </article>
  )
}

export default UsuarioCard
