import { useEffect, useRef } from 'react'
import Icono from './Icono'

// Ventana de confirmación del panel (reemplaza al window.confirm del navegador).
// El padre decide cuándo se muestra: `abierto` y las dos acciones. Esc o un clic fuera de la tarjeta cancelan.
function ModalConfirmar({ abierto, icono = 'sello', titulo, texto, children, etiquetaConfirmar = 'Confirmar', onConfirmar, onCancelar }) {
  const botonConfirmar = useRef(null)

  useEffect(() => {
    if (!abierto) return undefined
    const alTeclear = (e) => { if (e.key === 'Escape') onCancelar() }
    document.addEventListener('keydown', alTeclear)
    botonConfirmar.current?.focus()
    return () => document.removeEventListener('keydown', alTeclear)
  }, [abierto, onCancelar])

  if (!abierto) return null

  return (
    <div className="modal-fondo" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancelar() }}>
      <div className="modal-tarjeta" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
        <div className="modal-icono"><Icono nombre={icono} tam={26} /></div>
        <h2 id="modal-titulo" className="modal-titulo">{titulo}</h2>
        {texto && <p className="modal-texto">{texto}</p>}
        {children}
        <div className="modal-acciones">
          <button type="button" className="btn btn-borde" onClick={onCancelar}>Cancelar</button>
          <button type="button" className="btn btn-primario" ref={botonConfirmar} onClick={onConfirmar}>
            <Icono nombre="check" tam={16} />
            {etiquetaConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ModalConfirmar
