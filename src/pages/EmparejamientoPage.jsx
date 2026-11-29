import CriteriosIA from '../components/CriteriosIA'
import EncabezadoPagina from '../components/EncabezadoPagina'
import Tarjeta from '../components/Tarjeta'

// Pantalla /emparejamiento — Criterios con los que la IA ordena a los mentores (API del backend de usuario, /api/admin/emparejamiento).
function EmparejamientoPage() {
  return (
    <>
      <EncabezadoPagina
        etiqueta="Inteligencia artificial"
        titulo="Criterios de emparejamiento"
        intro="Cuando un estudiante pide ayuda, la IA ordena a los mentores según cuántos de sus cursos domina, su calificación y su horario libre. Aquí decides cuánto pesa cada factor y pruebas con un caso antes de guardar."
      />
      <Tarjeta>
        <CriteriosIA />
      </Tarjeta>
    </>
  )
}

export default EmparejamientoPage
