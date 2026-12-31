export interface SignalSweepTheme {
  background: string
  foreground: string
  effect?: 'thermal' | 'price-chart' | 'beauty-chat' | 'sign-language'
}

export interface SignalSweepNavigation {
  destinationPath: string
  currentPath: string
  hasModifier: boolean
  target: string
  download: boolean
}

export interface SignalSweepPaint extends SignalSweepTheme {
  label: string
  origin?: { x: number; y: number }
}

export interface SignalSweepPresentation {
  theme: SignalSweepTheme
  label: string
}

const studioTheme: SignalSweepTheme = { background: '#ddf46a', foreground: '#080907' }
const laylaTheme: SignalSweepTheme = { background: '#003b32', foreground: '#fff8ed', effect: 'beauty-chat' }
const qeematTheme: SignalSweepTheme = { background: '#0047ff', foreground: '#ffffff', effect: 'price-chart' }
const fortyGuardTheme: SignalSweepTheme = { background: '#101724', foreground: '#fff3eb', effect: 'thermal' }
const synaeraTheme: SignalSweepTheme = { background: '#203d36', foreground: '#f5eee2', effect: 'sign-language' }
const salahTheme: SignalSweepTheme = { background: '#102d2b', foreground: '#edfff2' }
const travelTheme: SignalSweepTheme = { background: '#0e2721', foreground: '#f4efe4' }
const chinaTheme: SignalSweepTheme = { background: '#b7341f', foreground: '#f5eee1' }

/**
 * Single route table for the transition overlay: the destination palette and the
 * label shown while the page is covered. The page CSS still owns each page's own
 * look, so add a row here when a new top-level route family or project ships.
 */
const presentations: ReadonlyArray<{ prefix: string; presentation: SignalSweepPresentation }> = [
  { prefix: '/projects/layla-ai', presentation: { theme: laylaTheme, label: 'Layla AI' } },
  { prefix: '/projects/qeemat', presentation: { theme: qeematTheme, label: 'Qeemat' } },
  { prefix: '/projects/fortyguard', presentation: { theme: fortyGuardTheme, label: 'FortyGuard' } },
  { prefix: '/projects/synaera', presentation: { theme: synaeraTheme, label: 'Synaera' } },
  { prefix: '/projects/track-my-salah', presentation: { theme: salahTheme, label: 'Track My Salah' } },
  { prefix: '/projects/obsidian-templates', presentation: { theme: studioTheme, label: 'Obsidian Templates' } },
  { prefix: '/projects', presentation: { theme: studioTheme, label: 'Projects' } },
  { prefix: '/travel/almaty', presentation: { theme: travelTheme, label: 'Almaty' } },
  { prefix: '/travel/china/costs', presentation: { theme: chinaTheme, label: 'What my China trip cost' } },
  { prefix: '/travel/china', presentation: { theme: chinaTheme, label: 'China' } },
  { prefix: '/travel/new-york', presentation: { theme: travelTheme, label: 'New York City' } },
  { prefix: '/travel', presentation: { theme: travelTheme, label: 'Travel' } },
  { prefix: '/writing', presentation: { theme: studioTheme, label: 'Commentary' } },
  { prefix: '/about', presentation: { theme: studioTheme, label: 'About' } },
  { prefix: '/contact', presentation: { theme: studioTheme, label: 'Contact' } },
  { prefix: '/qeemat-privacy-policy', presentation: { theme: studioTheme, label: 'Qeemat Privacy Policy' } },
  { prefix: '/track-my-salah-privacy-policy', presentation: { theme: studioTheme, label: 'Track My Salah Privacy Policy' } },
]

const homePresentation: SignalSweepPresentation = { theme: studioTheme, label: 'Home' }
const fallbackPresentation: SignalSweepPresentation = { theme: studioTheme, label: 'Adam Ahsan' }

export function getSignalSweepPresentation(pathname: string, linkLabel?: string): SignalSweepPresentation {
  const match = presentations.find(({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  const presentation = match?.presentation ?? (pathname === '/' ? homePresentation : fallbackPresentation)
  return linkLabel ? { ...presentation, label: linkLabel } : presentation
}

export function shouldSignalSweep({
  destinationPath,
  currentPath,
  hasModifier,
  target,
  download,
}: SignalSweepNavigation) {
  return destinationPath !== currentPath && !hasModifier && !target && !download
}

export type SignalSweepStatus = 'idle' | 'covering' | 'revealing'

export interface SignalSweepState {
  status: SignalSweepStatus
  /** Navigation destination the sweep is waiting to commit. */
  target: string | null
  /** Full href (path + search + hash) to push once the covering phase completes. */
  destination: string | null
  paint: SignalSweepPaint | null
  /**
   * Destinations from superseded navigation intents. Their `router.push` may
   * still be loading, so their route commits are ignored instead of dismissing
   * the newer intent the user queued behind them.
   */
  staleTargets: string[]
}

export type SignalSweepEvent =
  | { type: 'navigation-start'; path: string; href: string; paint: SignalSweepPaint }
  | { type: 'history-start'; path: string; paint: SignalSweepPaint }
  | { type: 'history-covered' }
  | { type: 'navigation-timeout' }
  | { type: 'pathname'; pathname: string }
  | { type: 'finish' }

export const SIGNAL_SWEEP_NAVIGATION_TIMEOUT_MS = 2400

/** Keep in sync with the overlay animations in globals.css. */
export function getSignalSweepRevealMs(effect: SignalSweepTheme['effect']) {
  if (!effect) return 760
  if (effect === 'thermal') return 480
  if (effect === 'beauty-chat') return 740
  if (effect === 'sign-language') return 540
  return 700
}

export function getSignalSweepCoverMs(effect: SignalSweepTheme['effect']) {
  if (effect === 'beauty-chat') return 1700
  if (effect === 'thermal') return 1040
  if (effect === 'sign-language') return 1500
  if (effect === 'price-chart') return 780
  return 800
}

export const initialSignalSweepState: SignalSweepState = {
  status: 'idle',
  target: null,
  destination: null,
  paint: null,
  staleTargets: [],
}

const idleState = initialSignalSweepState

/**
 * Pure transition function for the page transition overlay.
 *
 * The overlay is a small state machine: a sweep covers the screen, then either
 * commits (a navigation finished) or is dismissed (some other route change won),
 * reveals, and returns to idle. Keeping the transitions here means interruption
 * cases are unit-tested instead of inferred from effect ordering.
 */
export function reduceSignalSweep(
  state: SignalSweepState,
  event: SignalSweepEvent,
): SignalSweepState {
  switch (event.type) {
    case 'navigation-start': {
      // A new navigation intent wins over an in-flight sweep. If the superseded
      // sweep had already been pushed, its route commit is still queued; remember
      // it so that commit cannot dismiss the newer intent.
      const { status, target } = state
      const superseded = status === 'covering' && target !== null && target !== event.path
      const staleTargets = superseded
        ? [...state.staleTargets.filter(path => path !== target), target]
        : state.staleTargets
      return {
        status: 'covering',
        target: event.path,
        destination: event.href,
        paint: event.paint,
        staleTargets,
      }
    }
    case 'history-start':
      return { status: 'covering', target: event.path, destination: null, paint: event.paint, staleTargets: [] }
    case 'history-covered':
      return state.status === 'covering' && state.destination === null
        ? { ...state, status: 'revealing' }
        : state
    case 'navigation-timeout':
      return state.status === 'covering' ? idleState : state
    case 'pathname':
      if (state.status === 'covering') {
        if (state.target !== null && state.target === event.pathname) {
          return { ...state, status: 'revealing', destination: null, staleTargets: [] }
        }
        // A superseded push may commit while a newer intent is still queued. The
        // commit belongs to the old intent, so keep waiting for the new one.
        if (state.staleTargets.includes(event.pathname)) {
          return {
            ...state,
            staleTargets: state.staleTargets.filter(path => path !== event.pathname),
          }
        }
        return idleState
      }
      // Any other route change while revealing means another navigation took over.
      return state.status === 'revealing' ? idleState : state
    case 'finish':
      // Ignore finish events fired by a timer that belonged to an interrupted sweep.
      return state.status === 'revealing' ? idleState : state
  }
}
