import EncabezadoPagina from '../components/EncabezadoPagina'
import ReporteLista from '../components/ReporteLista'
import Tarjeta from '../components/Tarjeta'

// Pantalla /reportes — Reportes de usuarios y sesiones enviados por estudiantes y mentores (API /api/reportes/).
function ReportesPage() {
  return (
    <>
      <EncabezadoPagina
        etiqueta="Moderación"
        titulo="Reportes"
        intro="Denuncias que envían los usuarios desde el foro, sus sesiones o el ranking de mentores. Revisa cada una y ciérrala con una nota de lo que decidiste."
      />
      <Tarjeta>
        <ReporteLista />
      </Tarjeta>
    </>
  )
}

export default ReportesPage
