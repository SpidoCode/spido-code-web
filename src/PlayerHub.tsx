import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { learningGuides } from './learningGuides'
import './PlayerHub.css'

type Progress = {
  current_mission_id: string | null
  completed_missions: unknown
  unlocked_knowledge: unknown
  minerals_ship: number | null
  minerals_spid: number | null
  map_tier: number | null
  updated_at: string | null
}
const safeList = (value: unknown): string[] => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
const readable = (id: string) => id.replace(/_/g, ' ')

const iconPaths = {
  account: 'M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  mission: 'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  completed: 'm5 12 4 4L19 6M4 21h16',
  ship: 'm12 3 7 4v8l-7 6-7-6V7Z m-7 4 7 5 7-5m-7 5v9',
  spid: 'm12 3 8 9-8 9-8-9Z M4 12h16m-8-9v18',
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z M9 3v15m6-12v15',
  guides: 'M4 4h6a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H4Zm16 0h-6a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h5Z',
  unlocked: 'M8 11V7a4 4 0 0 1 8 0 M6 11h12v10H6Zm6 4v2',
  locked: 'M8 11V7a4 4 0 0 1 8 0v4 M6 11h12v10H6Zm6 4v2',
}

function HubIcon({ name }: { name: keyof typeof iconPaths }) {
  return <span className="spido-hub-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <path d={iconPaths[name]} />
    </svg>
  </span>
}

export default function PlayerHub() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!supabase) { setChecking(false); return }
    const client = supabase
    let active = true
    let sessionChanged = false
    void client.auth.getUser().then(({ data, error }) => {
      if (active && !sessionChanged) { setUser(error ? null : data.user); setChecking(false) }
    }).catch(() => { if (active && !sessionChanged) { setUser(null); setChecking(false) } })
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (!active || event === "INITIAL_SESSION") return
      sessionChanged = true
      setUser(session?.user ?? null)
      setChecking(false)
    })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || authBusy) return
    setAuthBusy(true); setNotice('')
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      setPassword('')
      if (error) setNotice('No se pudo iniciar sesión. Revisa tus credenciales.')
    } catch { setNotice('No se pudo conectar con el servicio de autenticación.') }
    finally { setAuthBusy(false) }
  }

  async function signOut() {
    if (!supabase || authBusy) return
    setAuthBusy(true)
    const { error } = await supabase.auth.signOut()
    setAuthBusy(false)
    if (error) setNotice('No se pudo cerrar sesión. Inténtalo nuevamente.')
    else { setUser(null); setNotice('Sesión cerrada.') }
  }

  return <div className="spido-hub">
    <a className="spido-hub-skip" href="#hub-content">Saltar al contenido</a>
    <header className="spido-hub-header"><div className="spido-hub-container spido-hub-nav">
      <a href="/" className="spido-hub-logo">SPIDO<span>CODE</span></a>
      <nav aria-label="Navegación"><a href="/">Inicio</a></nav>
    </div></header>
    <main id="hub-content" className="spido-hub-container spido-hub-main">
      <section className="spido-hub-hero" aria-labelledby="hub-title">
        <div>
          <p className="spido-hub-kicker">PERFIL DEL JUGADOR</p>
          <h1 id="hub-title">Tu aventura, <span>tu progreso.</span></h1>
          <p className="spido-hub-lead">Consulta tus partidas de SpidoCode 0 y SpidoCode Original con una sola cuenta.</p>
        </div>
        <img src="/images/spidocode/spid-smile.png" alt="" width="1024" height="788" />
      </section>
      {!supabase ? <section className="spido-hub-panel" role="status"><h2>Configuración pendiente</h2><p>El portal aún no tiene configuradas sus variables públicas de Supabase. No se puede acceder al perfil.</p></section>
      : checking ? <p className="spido-hub-panel" role="status">Comprobando sesión…</p>
      : !user ? <section className="spido-hub-panel spido-hub-auth">
          <h2>Inicia sesión</h2><p>Usa la misma cuenta que utilizas en los videojuegos.</p>
          <form onSubmit={signIn}>
            <label>Correo electrónico<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Contraseña<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button type="submit" disabled={authBusy}>{authBusy ? 'Ingresando…' : 'Entrar a mi perfil'}</button>
          </form>
          <p className="spido-hub-note">Las credenciales se procesan mediante Supabase Auth. Nunca aparecen en la URL ni se registran en esta página.</p>
        </section>
      : <section aria-label="Progreso del jugador">
          <div className="spido-hub-account"><HubIcon name="account" /><div><small>CUENTA CONECTADA</small><strong>{user.email ?? 'Cuenta de jugador'}</strong></div><button type="button" disabled={authBusy} onClick={signOut}>Cerrar sesión</button></div>
          <GameProgress key={user.id} userId={user.id} />
        </section>}
      {notice && <p role="status" className="spido-hub-notice">{notice}</p>}
    </main>
    <footer className="spido-hub-footer"><div className="spido-hub-container"><span>© 2026 SPIDOCODE</span><a href="/">Volver al inicio ↑</a></div></footer>
  </div>
}

function OriginalProgress({ progress }: { progress: Progress }) {
  return <>
    <div className="spido-hub-stats">
      <article><HubIcon name="mission" /><small>MISIÓN ACTUAL</small><strong>{progress.current_mission_id ? readable(progress.current_mission_id) : 'Sin datos'}</strong></article>
      <article><HubIcon name="completed" /><small>MISIONES COMPLETADAS</small><strong>{safeList(progress.completed_missions).length}</strong></article>
      <article><HubIcon name="ship" /><small>MINERALES EN NAVE</small><strong>{progress.minerals_ship ?? 'Sin datos'}</strong></article>
      <article><HubIcon name="spid" /><small>MINERALES DE SPID</small><strong>{progress.minerals_spid ?? 'Sin datos'}</strong></article>
      <article><HubIcon name="map" /><small>NIVEL DEL MAPA</small><strong>{progress.map_tier ?? 'Sin datos'}</strong></article>
      <article><HubIcon name="guides" /><small>CONOCIMIENTOS</small><strong>{safeList(progress.unlocked_knowledge).length}</strong></article>
    </div>
    <section className="spido-hub-panel" aria-labelledby="hub-codex-heading">
      <div className="spido-hub-codex-heading">
        <div><p className="spido-hub-kicker">CONOCIMIENTOS // SINCRONIZADO</p><h2 id="hub-codex-heading">Tu Códice de programación</h2></div>
        <span className="spido-hub-codex-total">{learningGuides.filter((guide) => safeList(progress.unlocked_knowledge).includes(guide.id)).length} / {learningGuides.length} guías disponibles</span>
      </div>
      <p>Los conocimientos desbloqueados se leen de tu partida sin modificar el progreso del juego.</p>
      <div className="spido-hub-codex-grid">
        {learningGuides.map((guide) => {
          const unlocked = safeList(progress.unlocked_knowledge).includes(guide.id)
          return <article key={guide.id} className={`spido-hub-codex-card ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
            <span><HubIcon name={unlocked ? 'unlocked' : 'locked'} />{guide.group} · {unlocked ? 'Desbloqueado' : 'Pendiente en el juego'}</span>
            <h3>{guide.title}</h3>
            <p>{unlocked ? guide.summary : 'Continúa avanzando en SpidoCode para desbloquear este conocimiento.'}</p>
          </article>
        })}
      </div>
      {safeList(progress.unlocked_knowledge).some((id) => !learningGuides.some((guide) => guide.id === id)) &&
        <p className="spido-hub-note">Otros conocimientos registrados: {safeList(progress.unlocked_knowledge).filter((id) => !learningGuides.some((guide) => guide.id === id)).map(readable).join(', ')}. Todavía no tienen guía web publicada.</p>}
    </section>
    <p className="spido-hub-note">Última sincronización registrada: {progress.updated_at ? new Date(progress.updated_at).toLocaleString('es-CL') : 'Sin datos'}. Solo lectura.</p>
  </>
}

type ZeroProgress = {
  credits: number
  current_milestone_id: string
  completed_milestones: unknown
  unlocked_blocks: unknown
  unlocked_astronauts: unknown
  unlocked_stations: unknown
  hardware_upgrades: unknown
  sector_size: number
  updated_at: string
}

const zeroMilestones = new Map([
  ['PRIMEROS_PASOS', { name: 'Abastecedor', phase: 1 }],
  ['FRICCION_Y_REPETICION', { name: 'Fabricación base: segunda entrega', phase: 1 }],
  ['BUCLE_FARMEO', { name: 'Automatización continua: el bucle', phase: 1 }],
  ['OPERADOR_CINTA_5X5', { name: 'Operador de cinta automática', phase: 2 }],
  ['ENSAMBLADOR_FINAL_7X7', { name: 'Ensamblador final de Spido', phase: 3 }],
  ['DESPACHO_CONTINUO_COMPUERTA', { name: 'Despacho continuo por compuerta', phase: 3 }],
])

const blockNames = new Map([
  ['BUCLE', 'Bucle'], ['GIRO_180', 'Giro de 180°'], ['AVANZAR_3', 'Avanzar tres casillas'],
])
const stationNames = new Map([
  ['MESON_PATAS', 'Mesa de fabricación inicial'], ['MESON_SENSORES', 'Mesón de sensores ópticos'],
  ['MAQUINA_CINTA', 'Cinta automática'], ['BANDEJA_INTERMEDIA', 'Bandeja intermedia'],
  ['MESA_SPIDO', 'Mesa de ensamble final'], ['COMPUERTA_ENTREGA', 'Compuerta de entrega'],
])
const hardwareNames = new Map([
  ['MEJORA_VELOCIDAD', 'Propulsores rápidos'], ['MEJORA_CINTA', 'Aceleración de cinta'],
])

const originalFields = 'current_mission_id,completed_missions,unlocked_knowledge,minerals_ship,minerals_spid,map_tier,updated_at'
const zeroFields = 'credits,current_milestone_id,completed_milestones,unlocked_blocks,unlocked_astronauts,unlocked_stations,hardware_upgrades,sector_size,updated_at'

type ProgressState<T> = { status: 'loading' | 'error' | 'empty' } | { status: 'ready'; data: T }

function useGameProgress<T>(userId: string, table: 'player_progress' | 'player_progress_zero', fields: string) {
  const [state, setState] = useState<ProgressState<T>>({ status: 'loading' })
  const [request, setRequest] = useState(0)

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    const controller = new AbortController()
    async function load() {
      try {
        const { data, error } = await client.from(table)
          .select(fields).eq('user_id', userId).abortSignal(controller.signal).maybeSingle()
        if (controller.signal.aborted) return
        if (error) setState({ status: 'error' })
        else if (data) setState({ status: 'ready', data: data as T })
        else setState({ status: 'empty' })
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' })
      }
    }
    void load()
    return () => controller.abort()
  }, [userId, table, fields, request])

  function refresh() {
    setState({ status: 'loading' })
    setRequest((value) => value + 1)
  }

  return { state, refresh }
}

const games = [
  { id: 'zero', name: 'SpidoCode 0' },
  { id: 'original', name: 'SpidoCode Original' },
] as const

function GameProgress({ userId }: { userId: string }) {
  const original = useGameProgress<Progress>(userId, 'player_progress', originalFields)
  const zero = useGameProgress<ZeroProgress>(userId, 'player_progress_zero', zeroFields)
  const [selected, setSelected] = useState<(typeof games)[number]['id']>('zero')

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % games.length; break
      case 'ArrowLeft': next = (index + games.length - 1) % games.length; break
      case 'Home': next = 0; break
      case 'End': next = games.length - 1; break
      default: return
    }
    event.preventDefault()
    setSelected(games[next].id)
    document.getElementById('hub-tab-' + games[next].id)?.focus()
  }

  return <>
    <div className="spido-hub-games" role="tablist" aria-label="Videojuegos">
      {games.map(({ id, name }, index) => <button key={id} type="button" role="tab"
        id={'hub-tab-' + id} aria-controls={'hub-game-' + id} aria-selected={selected === id}
        tabIndex={selected === id ? 0 : -1} onClick={() => setSelected(id)}
        onKeyDown={(event) => navigateTabs(event, index)}>{name}</button>)}
    </div>
    {games.map(({ id, name }) => {
      const { state, refresh } = id === 'zero' ? zero : original
      const loading = state.status === 'loading'
      return <section key={id} role="tabpanel" id={'hub-game-' + id} aria-labelledby={'hub-tab-' + id}
        tabIndex={0} hidden={selected !== id} className="spido-hub-game">
        <div className="spido-hub-game-heading">
          <h2>{name}</h2>
          <button type="button" onClick={refresh} disabled={loading} className="spido-hub-refresh">
            {state.status === 'error' ? 'Reintentar consulta' : 'Actualizar progreso'}
          </button>
        </div>
        {loading && <p className="spido-hub-panel" role="status">Cargando progreso…</p>}
        {state.status === 'error' && <div className="spido-hub-panel" role="alert">
          <h3>Progreso no disponible</h3><p>No pudimos consultar esta partida. Revisa tu conexión e inténtalo de nuevo.</p>
        </div>}
        {state.status === 'empty' && <div className="spido-hub-panel" role="status">
          <h3>Sin partida registrada</h3><p>Abre {name} con esta cuenta para guardar tu progreso.</p>
        </div>}
        {id === 'zero' && zero.state.status === 'ready' && <ZeroProgressPanel progress={zero.state.data} />}
        {id === 'original' && original.state.status === 'ready' && <OriginalProgress progress={original.state.data} />}
      </section>
    })}
  </>
}

function inventoryNames(values: unknown, names: Map<string, string>) {
  return Array.from(new Set(safeList(values))).flatMap((value) => names.get(value) ?? [])
}

function ZeroProgressPanel({ progress }: { progress: ZeroProgress }) {
  const milestone = zeroMilestones.get(progress.current_milestone_id)
  const completed = new Set(safeList(progress.completed_milestones).filter((id) => zeroMilestones.has(id))).size
  const total = zeroMilestones.size
  const percentage = Math.round(completed / total * 100)
  const astronauts = Array.isArray(progress.unlocked_astronauts)
    ? Array.from(new Set(progress.unlocked_astronauts.filter((id): id is number =>
        typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= 5))).sort().map((id) => 'Astro ' + id)
    : []
  const inventory = [
    { name: 'Bloques adquiridos', icon: 'guides', values: inventoryNames(progress.unlocked_blocks, blockNames) },
    { name: 'Astronautas desbloqueados', icon: 'account', values: astronauts },
    { name: 'Estaciones adquiridas', icon: 'ship', values: inventoryNames(progress.unlocked_stations, stationNames) },
    { name: 'Mejoras de hardware', icon: 'unlocked', values: inventoryNames(progress.hardware_upgrades, hardwareNames) },
  ] as const
  const synced = new Date(progress.updated_at)

  return <>
    <section className="spido-hub-panel spido-hub-campaign" aria-labelledby="hub-campaign-title">
      <div className="spido-hub-codex-heading">
        <h3 id="hub-campaign-title">Progreso de campaña</h3>
        <strong>{percentage}%</strong>
      </div>
      <progress aria-label="Hitos completados" value={completed} max={total} />
      <p>{completed} de {total} hitos completados</p>
    </section>
    <div className="spido-hub-stats spido-hub-zero-stats">
      <article><HubIcon name="mission" /><small>HITO ACTUAL</small><strong>{milestone?.name ?? 'Sin datos'}</strong></article>
      <article><HubIcon name="completed" /><small>FASE ACTUAL</small><strong>{milestone ? 'Fase ' + milestone.phase : 'Sin datos'}</strong></article>
      <article><HubIcon name="spid" /><small>TUERCAS ACUMULADAS</small><strong>{progress.credits ?? 'Sin datos'}</strong></article>
      <article><HubIcon name="map" /><small>TAMAÑO DEL SECTOR</small><strong>{progress.sector_size} × {progress.sector_size}</strong></article>
    </div>
    <div className="spido-hub-stats spido-hub-zero-stats spido-hub-inventory">
      {inventory.map(({ name, icon, values }) => <article key={name}>
        <HubIcon name={icon} /><h3>{name}</h3>
        {values.length ? <ul>{values.map((value) => <li key={value}>{value}</li>)}</ul> : <p>Ninguno registrado</p>}
      </article>)}
    </div>
    <p className="spido-hub-note">Última sincronización registrada: {progress.updated_at && Number.isFinite(synced.getTime()) ? <time dateTime={progress.updated_at}>{synced.toLocaleString('es-CL')}</time> : 'Sin datos'}. Solo lectura.</p>
  </>
}
