'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import ThermalSweep from './ThermalSweep'
import {
  getSignalSweepPresentation,
  getSignalSweepCoverMs,
  initialSignalSweepState,
  reduceSignalSweep,
  shouldSignalSweep,
  SIGNAL_SWEEP_REVEAL_MS,
  type SignalSweepEvent,
  type SignalSweepState,
} from '@/lib/signal-sweep'

export default function SignalSweep() {
  const pathname = usePathname() ?? '/'
  const router = useRouter()
  // The transition state lives in a ref as well as React state: document and
  // window listeners are registered once and must observe the current machine.
  const [state, setState] = useState<SignalSweepState>(initialSignalSweepState)
  const stateRef = useRef(state)
  const sendRef = useRef<(event: SignalSweepEvent) => void>(() => {})
  const coverTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previousPathname = useRef(pathname)

  const clearCoverTimer = useCallback(() => {
    if (coverTimer.current) clearTimeout(coverTimer.current)
    coverTimer.current = null
  }, [])

  const clearRevealTimer = useCallback(() => {
    if (revealTimer.current) clearTimeout(revealTimer.current)
    revealTimer.current = null
  }, [])

  const send = useCallback(
    (event: SignalSweepEvent) => {
      const previous = stateRef.current
      const next = reduceSignalSweep(previous, event)
      stateRef.current = next
      setState(next)

      // Every new covering transition replaces the in-flight timers, so a stale
      // reveal timer can never end the sweep that replaced it.
      const restartsCover =
        next.status === 'covering' &&
        (previous.status !== 'covering' ||
          previous.target !== next.target ||
          previous.paint !== next.paint)
      if (restartsCover) {
        clearCoverTimer()
        coverTimer.current = setTimeout(
          () => sendRef.current({ type: 'cover-finished' }),
          getSignalSweepCoverMs(next.paint?.effect),
        )
      } else if (next.status !== 'covering') {
        clearCoverTimer()
      }

      if (next.status === 'revealing') {
        if (previous.status !== 'revealing') {
          clearRevealTimer()
          revealTimer.current = setTimeout(
            () => sendRef.current({ type: 'finish' }),
            SIGNAL_SWEEP_REVEAL_MS,
          )
        }
      } else {
        clearRevealTimer()
      }

      // The href lives in the machine state, so a stale route commit that the
      // machine ignores cannot discard the destination of a newer intent.
      if (
        event.type === 'cover-finished' &&
        previous.status === 'covering' &&
        previous.target !== null &&
        previous.destination
      ) {
        router.push(previous.destination)
      }
    },
    [clearCoverTimer, clearRevealTimer, router],
  )

  useEffect(() => {
    sendRef.current = send
  }, [send])

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      if (!link) return

      const destination = new URL(link.href, window.location.href)
      if (destination.origin !== window.location.origin) return

      const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      if (
        !shouldSignalSweep({
          destinationPath: destination.pathname,
          currentPath: pathname,
          hasModifier,
          target: link.target,
          download: link.hasAttribute('download'),
        })
      ) {
        return
      }

      event.preventDefault()
      const bounds = link.getBoundingClientRect()
      const x = Math.round(
        ((event.clientX || bounds.left + bounds.width / 2) / window.innerWidth) * 100,
      )
      const y = Math.round(
        ((event.clientY || bounds.top + bounds.height / 2) / window.innerHeight) * 100,
      )
      const presentation = getSignalSweepPresentation(destination.pathname)

      send({
        type: 'navigation-start',
        path: destination.pathname,
        href: `${destination.pathname}${destination.search}${destination.hash}`,
        paint: { ...presentation.theme, label: presentation.label, x, y },
      })
    }

    document.addEventListener('click', onDocumentClick, true)
    return () => document.removeEventListener('click', onDocumentClick, true)
  }, [pathname, send])

  // Feed every route change to the machine. Commits that belong to superseded
  // navigation intents are consumed by the reducer without dismissing the sweep.
  useEffect(() => {
    const previous = previousPathname.current
    previousPathname.current = pathname
    if (previous === pathname) return
    send({ type: 'pathname', pathname })
  }, [pathname, send])

  useEffect(() => {
    const onHomeReplay = (event: Event) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const detail = (event as CustomEvent<{ x?: number; y?: number }>).detail
      const presentation = getSignalSweepPresentation('/')
      send({
        type: 'replay-start',
        paint: {
          ...presentation.theme,
          label: presentation.label,
          x: detail?.x ?? 50,
          y: detail?.y ?? 50,
        },
      })
    }

    window.addEventListener('signal:sweep-home', onHomeReplay)
    return () => window.removeEventListener('signal:sweep-home', onHomeReplay)
  }, [send])

  useEffect(
    () => () => {
      clearCoverTimer()
      clearRevealTimer()
    },
    [clearCoverTimer, clearRevealTimer],
  )

  const paint = state.paint
  return (
    <div
      className="signal-sweep"
      data-phase={state.status}
      data-effect={paint?.effect}
      aria-hidden="true"
      style={
        paint && state.status !== 'idle'
          ? ({
              '--signal-sweep-background': paint.background,
              '--signal-sweep-foreground': paint.foreground,
              '--signal-sweep-x': `${paint.x}%`,
              '--signal-sweep-y': `${paint.y}%`,
            } as CSSProperties)
          : undefined
      }
    >
      {paint?.effect === 'thermal' && <ThermalSweep />}
      {paint?.effect === 'beauty-chat' && (
        <div className="signal-beauty-chat">
          <p className="signal-beauty-message">A daily moisturiser for dry skin?</p>
          <div className="signal-beauty-typing"><i /><i /><i /></div>
          <div className="signal-beauty-card">
            <span className="signal-beauty-product" />
            <div><small>Layla recommends</small><strong>Barrier Repair Cream</strong></div>
          </div>
        </div>
      )}
      {paint?.effect === 'price-chart' && (
        <svg className="signal-price-chart" viewBox="0 0 480 205" fill="none">
          <path className="signal-price-grid" d="M0 40H480 M0 100H480 M0 160H480 M80 0V205 M160 0V205 M240 0V205 M320 0V205 M400 0V205" />
          <path
            className="signal-price-line"
            pathLength="1"
            d="M12 47H90V81H185V56H249V111H327V93H365V144H456"
          />
          <circle className="signal-price-dot" cx="456" cy="144" r="7" />
        </svg>
      )}
      {paint?.effect !== 'beauty-chat' && paint?.effect !== 'thermal' && (
        <span className="signal-sweep-label">{paint?.label}</span>
      )}
    </div>
  )
}
