import CalificacionLista from '../components/CalificacionLista'
import EncabezadoPagina from '../components/EncabezadoPagina'
import Tarjeta from '../components/Tarjeta'

// Pantalla /moderacion — Calificaciones y comentarios de los mentores; se pueden ocultar con motivo (API /api/calificaciones/).
function ModeracionPage() {
  return (
    <>
      <EncabezadoPagina
        etiqueta="Moderación"
        titulo="Calificaciones y comentarios"
        intro="Aquí están las calificaciones con estrellas (y comentario opcional) que los estudiantes dejan a sus mentores al terminar una sesión. Solo se ocultan si el comentario es ofensivo o inapropiado; una oculta deja de contar en la reputación del mentor."
      />
      <Tarjeta>
        <CalificacionLista />
      </Tarjeta>
    </>
  )
}

export default ModeracionPage
