import { useEffect, useState } from 'react'
import api from '../api'
import { useVivo } from '../vivo'

// Caché de fotos ya descargadas: "id@versión" → promesa con la dirección local (blob) de la imagen.
const cache = new Map()

function cargarFoto(id, version) {
  const clave = `${id}@${version}`
  if (!cache.has(clave)) {
    // La foto se pide con Axios porque Django exige el token y una etiqueta <img> no lo envía.
    const promesa = api
      .get(`/usuarios/${id}/foto/`, { params: { v: version }, responseType: 'blob', timeout: 15000 })
      .then((r) => URL.createObjectURL(r.data))
    promesa.catch(() => cache.delete(clave))
    cache.set(clave, promesa)
  }
  return cache.get(clave)
}

function iniciales(nombres = '', apellidos = '') {
  return `${nombres} ${apellidos}`
    .split(' ')
    .filter((p) => p && p !== '-')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}

// Foto de perfil de un usuario. Si no tiene foto (o mientras carga) se ven sus iniciales. La versión de la foto llega con
// el usuario (campo "foto") o en vivo, cuando la persona la cambia en la aplicación. Con enLinea, un punto verde indica
// que tiene la aplicación abierta ahora mismo.
function FotoUsuario({ id, nombres, apellidos, version, tam = 36, enLinea = false, className = '' }) {
  const vivo = useVivo()
  const v = id != null && Object.hasOwn(vivo.fotos, id) ? vivo.fotos[id] : version
  const [foto, setFoto] = useState({ clave: null, url: null })
  const clave = v ? `${id}@${v}` : null

  useEffect(() => {
    if (!clave) return undefined
    let vigente = true
    cargarFoto(id, v)
      .then((url) => vigente && setFoto({ clave, url }))
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [clave, id, v])

  const url = foto.clave === clave ? foto.url : null
  const conectado = enLinea && vivo.enLinea.has(id)

  return (
    <span className={`foto-usuario ${className}`} style={{ '--tam': `${tam}px` }}>
      {url ? <img src={url} alt="" /> : <span className="foto-iniciales">{iniciales(nombres, apellidos)}</span>}
      {conectado && <span className="foto-en-linea" title="En línea ahora" />}
    </span>
  )
}

export default FotoUsuario
