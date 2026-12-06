export interface SignalSweepTheme {
  background: string
  foreground: string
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
const laylaTheme: SignalSweepTheme = { background: '#003b32', foreground: '#fff8ed' }
const qeematTheme: SignalSweepTheme = { background: '#0047ff', foreground: '#ffffff' }
const travelTheme: SignalSweepTheme = { background: '#0e2721', foreground: '#f4efe4' }

/**
 * Single route table for the transition overlay: the destination palette and the
 * label shown while the page is covered. The page CSS still owns each page's own
 * look, so add a row here when a new top-level route family or project ships.
 */
const presentations: ReadonlyArray<{ prefix: string; presentation: SignalSweepPresentation }> = [
  { prefix: '/projects/layla-ai', presentation: { theme: laylaTheme, label: 'Layla AI' } },
  { prefix: '/projects/qeemat', presentation: { theme: qeematTheme, label: 'Qeemat' } },
  { prefix: '/projects', presentation: { theme: studioTheme, label: 'Projects' } },
  { prefix: '/travel/almaty', presentation: { theme: travelTheme, label: 'Almaty' } },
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
  paint: SignalSweepPaint | null
}

export type SignalSweepEvent =
  | { type: 'navigation-start'; path: string; paint: SignalSweepPaint }
  | { type: 'replay-start'; paint: SignalSweepPaint }
  | { type: 'cover-finished' }
  | { type: 'pathname'; pathname: string }
  | { type: 'finish' }

/** Keep in sync with the .signal-sweep clip-path transition in globals.css. */
export const SIGNAL_SWEEP_COVER_MS = 780
export const SIGNAL_SWEEP_REVEAL_MS = 950

export const initialSignalSweepState: SignalSweepState = {
  status: 'idle',
  target: null,
  paint: null,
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
    case 'navigation-start':
      // A new navigation intent always wins over an in-flight sweep.
      return { status: 'covering', target: event.path, paint: event.paint }
    case 'replay-start':
      // Do not interrupt a real navigation that is already covering the screen.
      if (state.status === 'covering' && state.target !== null) return state
      return { status: 'covering', target: null, paint: event.paint }
    case 'cover-finished':
      if (state.status !== 'covering') return state
      // Navigation sweeps wait for the route change; replays reveal themselves.
      return state.target === null ? { ...state, status: 'revealing' } : state
    case 'pathname':
      if (state.status === 'covering') {
        return state.target !== null && state.target === event.pathname
          ? { ...state, status: 'revealing' }
          : idleState
      }
      // Any route change while revealing means another navigation took over.
      return state.status === 'revealing' ? idleState : state
    case 'finish':
      // Ignore finish events fired by a timer that belonged to an interrupted sweep.
      return state.status === 'revealing' ? idleState : state
  }
}
