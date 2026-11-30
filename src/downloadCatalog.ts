export const DOWNLOAD_CENTER_PATH = '/descargas'

type PublishedRelease = {
  version: string
  file: string
  bytes: number
}

type DownloadGame = {
  id: string
  name: string
  repository: string
  cover: string
  description: string
  executable: string
  releases: readonly PublishedRelease[]
}

export const downloadGames: readonly DownloadGame[] = [
  {
    id: 'spidocode',
    name: 'SPIDOCODE',
    repository: 'SpidoCode/spido-code',
    cover: '/images/spidocode/spidocode-cover.jpg',
    description: 'Programa a Spid con código escrito y automatiza misiones de exploración espacial.',
    executable: 'SpidoCode.exe',
    releases: [
      { version: 'v1.0.1-beta', file: 'SPIDOCODE-Windows-x64-v1.0.1-beta.zip', bytes: 104384484 },
      { version: 'v1.0.0-beta', file: 'SPIDOCODE-Windows-x64-v1.0.0-beta.zip', bytes: 104355151 },
    ],
  },
  {
    id: 'spidocode-0',
    name: 'SPIDOCODE 0',
    repository: 'SpidoCode/spido-code-0',
    cover: '/images/spidocode/spidocode-0-cover.jpg',
    description: 'Descubre la lógica de programación con bloques visuales y acertijos junto a Spid.',
    executable: 'SpidoCode0.exe',
    releases: [{ version: 'v0.1.0-beta', file: 'SPIDOCODE-0-Windows-x64-v0.1.0-beta.zip', bytes: 41261681 }],
  },
]

export function releaseLinks(game: DownloadGame, release: PublishedRelease) {
  const root = `https://github.com/${game.repository}/releases`
  const version = encodeURIComponent(release.version)
  return {
    notes: `${root}/tag/${version}`,
    download: `${root}/download/${version}/${encodeURIComponent(release.file)}`,
  }
}
