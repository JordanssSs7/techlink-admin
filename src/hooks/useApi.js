import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import api from '../api'
import { alRefrescar, marcarActualizado } from '../vivo'

// Cada cuánto se vuelve a pedir un recurso en segundo plano para que el panel muestre al momento lo que hacen estudiantes y mentores.
const INTERVALO_VIVO = 5000

// Pide un recurso a la API de Django con GET y guarda la respuesta, la carga y el error.
// Vuelve a pedirlo cuando cambian los parámetros o cuando se llama a recargar().
// La limpieza cancela la petición pendiente si llega otra antes de que termine.
// En vivo (por defecto): lo vuelve a pedir en silencio cada 5 s mientras la pestaña está visible, al volver a ella y cuando
// llega un aviso en tiempo real. Si nada cambió, no se toca el estado (no hay parpadeos). { vivo: false } lo desactiva,
// por ejemplo en formularios que no deben cambiar mientras se editan.
export default function useApi(ruta, params = {}, { vivo = true } = {}) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  const clave = JSON.stringify(params)
  const ultimo = useRef('')

  useEffect(() => {
    const control = new AbortController()

    async function cargar() {
      setCargando(true)
      setError('')
      try {
        const respuesta = await api.get(ruta, { params: JSON.parse(clave), signal: control.signal })
        ultimo.current = JSON.stringify(respuesta.data)
        setDatos(respuesta.data)
      } catch (err) {
        if (axios.isCancel(err)) return
        setError('No se pudieron cargar los datos. Verifica que el servidor de Django esté encendido.')
      } finally {
        if (!control.signal.aborted) setCargando(false)
      }
    }

    cargar()
    return () => control.abort()
  }, [ruta, clave, intento])

  useEffect(() => {
    if (!vivo) return undefined
    const enCurso = { control: null } // la petición en segundo plano que está en camino, si hay una

    async function refrescar() {
      if (document.hidden || enCurso.control) return
      const control = new AbortController()
      enCurso.control = control
      try {
        const respuesta = await api.get(ruta, { params: JSON.parse(clave), signal: control.signal })
        const texto = JSON.stringify(respuesta.data)
        if (texto !== ultimo.current) {
          ultimo.current = texto
          setDatos(respuesta.data)
          setError('')
        }
        marcarActualizado()
      } catch {
        // Un fallo en segundo plano no borra lo que ya se ve; el siguiente intento lo corrige.
      } finally {
        enCurso.control = null
      }
    }

    const intervalo = setInterval(refrescar, INTERVALO_VIVO)
    const alVolver = () => !document.hidden && refrescar()
    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('focus', alVolver)
    const quitar = alRefrescar(refrescar)
    return () => {
      clearInterval(intervalo)
      document.removeEventListener('visibilitychange', alVolver)
      window.removeEventListener('focus', alVolver)
      quitar()
      enCurso.control?.abort()
    }
  }, [ruta, clave, vivo])

  // Cuando la pantalla cambia los datos a mano (setDatos tras un PATCH), se guarda como lo último visto.
  function cambiarDatos(valor) {
    setDatos((previo) => {
      const nuevo = typeof valor === 'function' ? valor(previo) : valor
      ultimo.current = JSON.stringify(nuevo)
      return nuevo
    })
  }

  return { datos, setDatos: cambiarDatos, cargando, error, recargar: () => setIntento((n) => n + 1) }
}
