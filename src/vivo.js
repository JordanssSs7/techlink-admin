import { useSyncExternalStore } from 'react'
import { springApi } from './api'

// Tiempo real del panel.
//  1) Conexión WebSocket con el backend de usuario (/ws/eventos): avisa al instante quién entra o sale de línea y cuándo alguien
//     cambia su foto de perfil. Se entra con un ticket de un solo uso (POST /api/eventos/ticket) y se reconecta sola si se cae.
//  2) Las listas del panel se vuelven a pedir solas cada pocos segundos (ver useApi), y este módulo guarda la hora de la última
//     actualización para mostrarla en la barra superior.

let estado = {
  conectado: false, // el WebSocket está abierto
  enLinea: new Set(), // ids de las personas con la aplicación abierta
  fotos: {}, // id → versión de la foto recibida en vivo (null si la quitó)
  actualizado: Date.now(), // última vez que llegaron datos nuevos
}
const oyentes = new Set()
const oyentesRefresco = new Set()

function cambiar(parcial) {
  estado = { ...estado, ...parcial }
  oyentes.forEach((fn) => fn())
}

function suscribir(fn) {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}

export function useVivo() {
  return useSyncExternalStore(suscribir, () => estado)
}

export function marcarActualizado() {
  cambiar({ actualizado: Date.now() })
}

// Pide a todas las listas abiertas que se vuelvan a cargar ya (por ejemplo, cuando alguien cambia su foto).
export function pedirRefresco() {
  oyentesRefresco.forEach((fn) => fn())
}

export function alRefrescar(fn) {
  oyentesRefresco.add(fn)
  return () => oyentesRefresco.delete(fn)
}

// ---------- Conexión ----------
let socket = null
let reintentos = 0
let temporizador = null
let activo = false
let generacion = 0 // evita dos conexiones si se inicia dos veces seguidas (modo estricto de React)

function direccionWs(ticket) {
  const base = import.meta.env.VITE_AUTH_URL ?? '/spring'
  const url = new URL(base, window.location.href)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  url.pathname = `${url.pathname.replace(/\/$/, '')}/ws/eventos`
  url.search = `?ticket=${encodeURIComponent(ticket)}`
  return url.toString()
}

function alMensaje(evento) {
  let m
  try {
    m = JSON.parse(evento.data)
  } catch {
    return
  }
  if (m.t === 'presencia-inicial') {
    cambiar({ enLinea: new Set(m.enLinea) })
  } else if (m.t === 'presencia') {
    const enLinea = new Set(estado.enLinea)
    if (m.enLinea) enLinea.add(m.id)
    else enLinea.delete(m.id)
    cambiar({ enLinea })
  } else if (m.t === 'foto') {
    cambiar({ fotos: { ...estado.fotos, [m.id]: m.v } })
  } else if (m.t === 'notificacion') {
    pedirRefresco()
  }
}

function programarReconexion() {
  if (!activo) return
  clearTimeout(temporizador)
  // 1 s, 2 s, 4 s… hasta 30 s entre intentos.
  const espera = Math.min(30000, 1000 * 2 ** reintentos)
  reintentos += 1
  temporizador = setTimeout(conectar, espera)
}

async function conectar() {
  if (!activo || socket) return
  const mia = generacion
  try {
    const { data } = await springApi.post('/api/eventos/ticket')
    if (!activo || mia !== generacion || socket) return
    const ws = new WebSocket(direccionWs(data.ticket))
    socket = ws
    ws.onopen = () => {
      reintentos = 0
      cambiar({ conectado: true })
      // Lo que pasó mientras estaba desconectado se recupera pidiendo todo de nuevo.
      pedirRefresco()
    }
    ws.onmessage = alMensaje
    ws.onclose = () => {
      if (socket !== ws) return // una conexión vieja que se cerró a propósito
      socket = null
      cambiar({ conectado: false })
      programarReconexion()
    }
  } catch {
    // Spring apagado o sin permiso: las listas siguen actualizándose solas cada pocos segundos.
    if (mia === generacion) programarReconexion()
  }
}

export function iniciarVivo() {
  activo = true
  generacion += 1
  conectar()
  return () => {
    activo = false
    generacion += 1
    clearTimeout(temporizador)
    socket?.close()
    socket = null
  }
}
