export interface SignalSweepTheme {
  background: string
  foreground: string
  effect?: 'thermal' | 'price-chart' | 'beauty-chat'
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
  /** Click position, in percent of the viewport, where the sweep starts. */
  x: number
  y: number
}

export interface SignalSweepPresentation {
  theme: SignalSweepTheme
  label: string
}

const studioTheme: SignalSweepTheme = { background: '#ddf46a', foreground: '#080907' }
const laylaTheme: SignalSweepTheme = { background: '#003b32', foreground: '#fff8ed', effect: 'beauty-chat' }
const qeematTheme: SignalSweepTheme = { background: '#0047ff', foreground: '#ffffff', effect: 'price-chart' }
const fortyGuardTheme: SignalSweepTheme = { background: '#101724', foreground: '#fff3eb', effect: 'thermal' }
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
  { prefix: '/projects', presentation: { theme: studioTheme, label: 'Projects' } },
  { prefix: '/travel/almaty', presentation: { theme: travelTheme, label: 'Almaty' } },
  { prefix: '/travel/china', presentation: { theme: chinaTheme, label: 'China' } },
  { prefix: '/travel', presentation: { theme: travelTheme, label: 'Travel' } },
  { prefix: '/writing', presentation: { theme: studioTheme, label: 'Commentary' } },
  { prefix: '/about', presentation: { theme: studioTheme, label: 'About' } },
  { prefix: '/contact', presentation: { theme: studioTheme, label: 'Contact' } },
]

const homePresentation: SignalSweepPresentation = { theme: studioTheme, label: 'Adam Ahsan' }

export function getSignalSweepPresentation(pathname: string): SignalSweepPresentation {
  const match = presentations.find(({ prefix }) => pathname.startsWith(prefix))
  return match?.presentation ?? homePresentation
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
  /** Navigation destination the sweep is waiting to commit; null for in-place replays. */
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
  | { type: 'replay-start'; paint: SignalSweepPaint }
  | { type: 'cover-finished' }
  | { type: 'pathname'; pathname: string }
  | { type: 'finish' }

/** Keep in sync with the .signal-sweep clip-path transition in globals.css. */
export const SIGNAL_SWEEP_COVER_MS = 780
export const SIGNAL_SWEEP_REVEAL_MS = 950

export function getSignalSweepCoverMs(effect: SignalSweepTheme['effect']) {
  if (effect === 'beauty-chat') return 1280
  if (effect === 'thermal') return 1190
  return SIGNAL_SWEEP_COVER_MS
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
    case 'replay-start':
      // Do not interrupt a real navigation that is already covering the screen.
      if (state.status === 'covering' && state.target !== null) return state
      return {
        status: 'covering',
        target: null,
        destination: null,
        paint: event.paint,
        staleTargets: state.staleTargets,
      }
    case 'cover-finished':
      if (state.status !== 'covering') return state
      // Navigation sweeps wait for the route change; replays reveal themselves.
      return state.target === null
        ? { ...state, status: 'revealing', staleTargets: [] }
        : state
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
