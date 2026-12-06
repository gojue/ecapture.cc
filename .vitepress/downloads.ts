import type { ReleaseProduct } from './githubReleases'

/** Keep product URLs separate; Chinese downloads share the existing CDN origin. */
export const DOWNLOAD_CDN = 'https://image.cnxct.com'

export type DownloadAsset = { name: string; browser_download_url: string; size?: number }

export function officialDownloadUrl(value: string): string | undefined {
  try {
    const url = new URL(value)
    if (url.origin !== 'https://github.com' || url.username || url.password || url.search || url.hash) return
    if (!/^\/gojue\/(?:ecapture|ecaptureQ)\/releases\/download\/[^/]+\/[^/]+$/.test(url.pathname)) return
    return url.href
  } catch { return }
}

export function downloadUrl(value: string, chinese: boolean): string | undefined {
  const official = officialDownloadUrl(value)
  return official && chinese ? official.replace('https://github.com', DOWNLOAD_CDN) : official
}

const platforms = ['Linux', 'Android', 'macOS', 'Windows'] as const
const architectures = ['x86_64', 'arm64', 'loong64', 'Universal'] as const
type Platform = typeof platforms[number]
type Architecture = typeof architectures[number]

export function browserDownloadPlatform(browser: Navigator & { userAgentData?: { platform?: string } }): Platform | undefined {
  const hint = browser.userAgentData?.platform
  if (hint) return platforms.find(platform => platform.toLowerCase() === hint.toLowerCase())

  const ua = browser.userAgent
  if (/Android/i.test(ua)) return 'Android'
  if (/Windows NT/i.test(ua)) return 'Windows'
  // iPadOS can send a Macintosh desktop user agent.
  if (/Macintosh/i.test(ua) && browser.maxTouchPoints < 2) return 'macOS'
  if (/Linux/i.test(ua) && !/CrOS/i.test(ua)) return 'Linux'
}

export type ReleasePackage = {
  edition: 'collector' | 'desktop' | 'web'
  platform: Platform
  arch: Architecture
  asset: DownloadAsset
}

function packageArchitecture(name: string): Architecture | undefined {
  const token = name.match(/[-_.](amd64|x86_64|x64|aarch64|arm64|loong64|universal)(?=[-_.]|$)/)?.[1]
  switch (token) {
    case 'amd64': case 'x86_64': case 'x64': return 'x86_64'
    case 'aarch64': case 'arm64': return 'arm64'
    case 'loong64': return 'loong64'
    case 'universal': return 'Universal'
  }
}

function packagePlatform(name: string, edition: ReleasePackage['edition']): Platform | undefined {
  const tokens = name.split(/[-_.]/)
  const explicit = platforms.find(platform => tokens.includes(platform.toLowerCase()))
  if (explicit) return explicit
  // Q's earlier desktop releases encode the platform only in the package extension.
  if (edition === 'desktop') {
    if (/\.(deb|rpm|appimage)$/.test(name)) return 'Linux'
    if (/\.(dmg|app\.tar\.gz)$/.test(name)) return 'macOS'
    if (/\.(exe|msi)$/.test(name)) return 'Windows'
  }
}

function releasePackage(product: ReleaseProduct, asset: DownloadAsset): ReleasePackage | undefined {
  const name = asset.name.toLowerCase()
  if (name.split(/[-_]/, 1)[0] !== product.toLowerCase()
    || !/\.(tar\.gz|deb|rpm|appimage|msi|exe|dmg|zip)$/.test(name)) return
  const edition = product === 'ecapture' ? 'collector' : name.startsWith('ecaptureq-web-') ? 'web' : 'desktop'
  const platform = packagePlatform(name, edition)
  const arch = packageArchitecture(name)
  if (platform && arch) return { edition, platform, arch, asset }
}

export function classifyReleaseAssets(product: ReleaseProduct, assets: DownloadAsset[]) {
  const packages: ReleasePackage[] = []
  const checksums: DownloadAsset[] = []
  const other: DownloadAsset[] = []
  for (const asset of assets) {
    if (/^(sha\d+sums?|checksum)|\.(sha256|sha512|sig)$/i.test(asset.name)) {
      checksums.push(asset)
      continue
    }
    const pkg = releasePackage(product, asset)
    if (pkg) packages.push(pkg)
    else other.push(asset)
  }
  packages.sort((a, b) => platforms.indexOf(a.platform) - platforms.indexOf(b.platform)
    || architectures.indexOf(a.arch) - architectures.indexOf(b.arch))
  return { packages, checksums, other }
}

export function minimumLinuxKernel(arch: string): string | undefined {
  switch (arch) {
    case 'x86_64': return '4.18'
    case 'arm64': return '5.5'
    case 'loong64': return '6.6'
  }
}
