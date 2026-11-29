import { Link } from 'react-router-dom'
import { useAuth } from '../auth/authContext'
import useApi from '../hooks/useApi'
import ContadorAnimado from '../components/ContadorAnimado'
import FotoUsuario from '../components/FotoUsuario'
import GraficoBarras from '../components/GraficoBarras'
import Icono from '../components/Icono'
import { formatearFechaHora } from '../formatos'
import { useVivo } from '../vivo'

const ROLES = [
  { clave: 'estudiantes', texto: 'Estudiantes', color: '#000033' },
  { clave: 'mentores', texto: 'Mentores', color: '#8e90c4' },
  { clave: 'administradores', texto: 'Administradores', color: '#cfd0dc' },
]

// Variación de los registros de las últimas 4 semanas frente a las 4 anteriores.
function tendencia(semanas) {
  if (!semanas || semanas.length < 8) return null
  const suma = (lista) => lista.reduce((t, s) => t + s.total, 0)
  const antes = suma(semanas.slice(0, 4))
  const ahora = suma(semanas.slice(4))
  if (antes === 0) return ahora > 0 ? 100 : 0
  return Math.round(((ahora - antes) / antes) * 100)
}

// Gráfico de dona: cada rol es un arco del círculo, con su porcentaje en la leyenda.
function Dona({ datos }) {
  const total = ROLES.reduce((t, r) => t + (datos[r.clave] ?? 0), 0)
  const radio = 52
  const vuelta = 2 * Math.PI * radio
  // Dónde empieza cada arco: la suma de los arcos anteriores.
  const largos = ROLES.map((r) => (total ? ((datos[r.clave] ?? 0) / total) * vuelta : 0))
  const inicios = largos.map((_, i) => largos.slice(0, i).reduce((t, l) => t + l, 0))
  return (
    <div className="dona">
      <svg viewBox="0 0 140 140" role="img" aria-label="Usuarios por rol">
        <circle cx="70" cy="70" r={radio} fill="none" stroke="var(--plomo-100)" strokeWidth="18" />
        {total > 0 && ROLES.map((r, i) => (
          <circle key={r.clave} className="dona-arco" style={{ '--i': i }} cx="70" cy="70" r={radio} fill="none" stroke={r.color}
            strokeWidth="18" strokeDasharray={`${Math.max(largos[i] - 3, 0)} ${vuelta}`} strokeDashoffset={-inicios[i]}
            transform="rotate(-90 70 70)" strokeLinecap="round" />
        ))}
        <text x="70" y="68" textAnchor="middle" className="dona-total">{total}</text>
        <text x="70" y="86" textAnchor="middle" className="dona-sub">usuarios</text>
      </svg>
      <ul className="dona-leyenda">
        {ROLES.map((r) => (
          <li key={r.clave}>
            <span className="dona-color" style={{ background: r.color }} />
            {r.texto}
            <b>{total ? Math.round(((datos[r.clave] ?? 0) / total) * 100) : 0}%</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Pantalla / — Tablero del panel: comunidad, indicadores con tendencia, gráficos, quién está en línea, pendientes y últimos
// registros. Todo se actualiza solo (useApi en vivo y la conexión en tiempo real).
function ResumenPage() {
  const { usuario } = useAuth()
  const { enLinea, conectado } = useVivo()
  const { datos: metricas } = useApi('/metricas/resumen/')
  const { datos: constancias } = useApi('/constancias/resumen/')
  const { datos: reportes } = useApi('/reportes/resumen/')
  const { datos: postulaciones } = useApi('/postulaciones/', { estado: 'EN_REVISION' })
  const { datos: recientes } = useApi('/usuarios/', { ordering: '-fecha_registro', page_size: 5 })

  const primerNombre = (usuario.nombres || '').split(' ')[0]
  const m = metricas ?? {}
  const totalUsuarios = metricas ? m.estudiantes + m.mentores + m.administradores : '—'
  const cambio = tendencia(m.registros_semanales)
  const enRevision = Array.isArray(postulaciones) ? postulaciones.length : (postulaciones?.count ?? 0)

  const tareas = [
    { ruta: '/postulaciones', icono: 'archivo', texto: 'Postulaciones en revisión', valor: enRevision },
    { ruta: '/constancias', icono: 'sello', texto: 'Constancias por emitir', valor: constancias?.pendientes ?? 0 },
    { ruta: '/reportes', icono: 'alerta', texto: 'Reportes sin revisar', valor: reportes?.PENDIENTE ?? 0 },
  ]

  return (
    <>
      <header className="pagina-cabecera cabecera-fila">
        <div>
          <h1>Panel</h1>
          <p className="pagina-intro">Bienvenido de nuevo, {primerNombre}. Así está TechLink en este momento.</p>
        </div>
        <span className="pildora-periodo"><Icono nombre="reloj" tam={14} />Últimas 8 semanas</span>
      </header>

      <div className="tablero-grid">
        <article className="t-stat">
          <span className="t-stat-icono"><Icono nombre="usuarios" tam={16} /></span>
          <span className="t-stat-texto"><b><ContadorAnimado valor={totalUsuarios} /></b>Usuarios<small>{m.usuarios_inactivos ?? 0} inactivos</small></span>
        </article>
        <article className="t-stat">
          <span className="t-stat-icono"><Icono nombre="reloj" tam={16} /></span>
          <span className="t-stat-texto"><b><ContadorAnimado valor={metricas ? m.registros_ultimas_4_semanas : '—'} /></b>Nuevos registros
            {cambio !== null && <small className={cambio >= 0 ? 'sube' : 'baja'}>{cambio >= 0 ? '▲' : '▼'} {Math.abs(cambio)}% vs. 4 sem. antes</small>}</span>
        </article>
        <article className="t-stat">
          <span className="t-stat-icono"><Icono nombre="sello" tam={16} /></span>
          <span className="t-stat-texto"><b><ContadorAnimado valor={metricas ? m.mentores_activos : '—'} /></b>Mentores activos<small>de {m.mentores ?? 0} · {m.cursos_activos ?? 0} cursos</small></span>
        </article>
        <article className="t-stat t-stat-vivo">
          <span className="t-stat-icono"><span className={`t-punto${conectado ? ' on' : ''}`} /></span>
          <span className="t-stat-texto"><b><ContadorAnimado valor={enLinea.size} /></b>En línea ahora<small>{conectado ? 'En vivo' : 'Sin conexión'}</small></span>
        </article>

        <section className="t-tarjeta t-barras" aria-labelledby="t-registros">
          <header><h2 id="t-registros">Registros por semana</h2></header>
          {m.registros_semanales ? <GraficoBarras datos={m.registros_semanales} /> : <p className="vacio">Cargando…</p>}
        </section>

        <section className="t-tarjeta t-dona" aria-labelledby="t-roles">
          <header><h2 id="t-roles">Usuarios por rol</h2></header>
          {metricas ? <Dona datos={m} /> : <p className="vacio">Cargando…</p>}
        </section>

        <section className="t-tarjeta t-pendientes" aria-labelledby="t-pendientes">
          <header><h2 id="t-pendientes">Pendientes</h2><span className="texto-suave">Lo que necesita tu atención</span></header>
          <ul className="tareas">
            {tareas.map((t) => (
              <li key={t.ruta}>
                <Link to={t.ruta} className={t.valor > 0 ? 'tarea con-pendientes' : 'tarea'}>
                  <span className="tarea-icono"><Icono nombre={t.icono} tam={16} /></span>
                  <span className="tarea-texto">
                    {t.texto}
                    <small>{t.valor > 0 ? 'Requiere atención' : 'Al día'}</small>
                  </span>
                  <span className="tarea-valor">{t.valor}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="t-tarjeta t-recientes" aria-labelledby="t-recientes">
          <header><h2 id="t-recientes">Últimos registros</h2><Link to="/usuarios" className="ver-todo">Ver todos</Link></header>
          <ul className="recientes">
            {(recientes?.results ?? []).map((u) => (
              <li key={u.id}>
                <FotoUsuario id={u.id} nombres={u.nombres} apellidos={u.apellidos} version={u.foto} tam={34} enLinea />
                <span className="recientes-nombre">
                  <strong>{u.nombre_completo}</strong>
                  <small>{formatearFechaHora(u.fecha_registro)}</small>
                </span>
                <span className={`etiqueta ${u.rol === 'MENTOR' ? 'azul' : u.rol === 'ADMIN' ? 'neutra' : 'gris'}`}>
                  {u.rol === 'MENTOR' ? 'Mentor' : u.rol === 'ADMIN' ? 'Admin' : 'Estudiante'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

export default ResumenPage
