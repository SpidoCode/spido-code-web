import { Footer } from './SimpleLanding'
import { downloadGames, releaseLinks } from './downloadCatalog'
import './DownloadCenter.css'

const formatMB = (bytes: number) => new Intl.NumberFormat('es', { maximumFractionDigits: 1 }).format(bytes / 1_000_000)

export default function DownloadCenter() {
  return (
    <div className="simple-site download-center">
      <header className="download-center-header">
        <div className="simple-container">
          <a className="simple-brand" href="/" aria-label="SPIDOCODE, inicio">SPIDO<span>CODE</span></a>
          <a className="simple-btn-ghost" href="/">← Volver al inicio</a>
        </div>
      </header>
      <main className="simple-container download-center-main">
        <div className="download-center-intro">
          <h1 className="sec-section-title">Descarga los juegos</h1>
          <p className="sec-section-desc">Elige tu siguiente misión. Aquí encontrarás las versiones oficiales para Windows.</p>
        </div>
        <div className="download-center-grid">
          {downloadGames.map((game) => {
            const latest = game.releases[0]
            return (
              <article id={game.id} className="download-center-card" key={game.id} aria-labelledby={game.id + '-title'}>
                <img src={game.cover} alt="" width="1024" height="576" />
                <div className="download-center-content">
                  <p className="download-center-status">{latest ? 'Beta disponible' : 'Beta próximamente'}</p>
                  <h2 id={game.id + '-title'}>{game.name}</h2>
                  <p>{game.description}</p>
                  <p className="download-center-meta">
                    Windows x64{latest && ` · ${latest.version} · ZIP de ${formatMB(latest.bytes)} MB`}
                  </p>
                  {latest ? (
                    <div className="download-center-actions">
                      <a className="btn-download-hero" href={releaseLinks(game, latest).download} aria-label={`Descargar ${game.name} para Windows x64`}>Descargar Beta ↓</a>
                      <a className="btn-download-release" href={releaseLinks(game, latest).notes}>Ver Release</a>
                    </div>
                  ) : <p>La primera descarga estará disponible cuando se publique su Release oficial.</p>}
                  <details>
                    <summary>Historial de versiones</summary>
                    {game.releases.length ? (
                      <ul>{game.releases.map((release) => (
                        <li key={release.version}>
                          <strong>{release.version}</strong> · <a href={releaseLinks(game, release).download}>Descargar ZIP</a> · <a href={releaseLinks(game, release).notes}>Ver notas</a>
                        </li>
                      ))}</ul>
                    ) : <p>Todavía no hay versiones publicadas.</p>}
                  </details>
                </div>
              </article>
            )
          })}
        </div>
        <section className="download-center-install" aria-labelledby="install-title">
          <h2 id="install-title">Cómo instalar</h2>
          <ol>
            <li>Descarga el ZIP del juego para Windows x64.</li>
            <li>Extrae la carpeta completa en tu equipo.</li>
            <li>Abre la carpeta y ejecuta <code>{downloadGames[0].executable}</code> o <code>{downloadGames[1].executable}</code>, según el juego. Conserva el PCK junto al ejecutable.</li>
          </ol>
        </section>
      </main>
      <Footer />
    </div>
  )
}
