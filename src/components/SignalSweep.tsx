'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  getSignalSweepPresentation,
  initialSignalSweepState,
  reduceSignalSweep,
  shouldSignalSweep,
  SIGNAL_SWEEP_COVER_MS,
  SIGNAL_SWEEP_REVEAL_MS,
  type SignalSweepEvent,
  type SignalSweepState,
} from '@/lib/signal-sweep'

interface PendingNavigation {
  href: string
}

export default function SignalSweep() {
  const pathname = usePathname() ?? '/'
  const router = useRouter()
  // The transition state lives in a ref as well as React state: document and
  // window listeners are registered once and must observe the current machine.
  const [state, setState] = useState<SignalSweepState>(initialSignalSweepState)
  const stateRef = useRef(state)
  const sendRef = useRef<(event: SignalSweepEvent) => void>(() => {})
  const pendingNavigation = useRef<PendingNavigation | null>(null)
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
          SIGNAL_SWEEP_COVER_MS,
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

      if (
        event.type === 'cover-finished' &&
        previous.status === 'covering' &&
        previous.target !== null
      ) {
        const href = pendingNavigation.current?.href
        if (href) router.push(href)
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

      pendingNavigation.current = {
        href: `${destination.pathname}${destination.search}${destination.hash}`,
      }
      send({
        type: 'navigation-start',
        path: destination.pathname,
        paint: { ...presentation.theme, label: presentation.label, x, y },
      })
    }

    document.addEventListener('click', onDocumentClick, true)
    return () => document.removeEventListener('click', onDocumentClick, true)
  }, [pathname, send])

  // Consume the pending intent on every route change. Clearing it here rather
  // than only on a match is what keeps an interrupted sweep from blocking all
  // later transitions.
  useEffect(() => {
    const previous = previousPathname.current
    previousPathname.current = pathname
    if (previous === pathname) return
    pendingNavigation.current = null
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
      <span className="signal-sweep-label">{paint?.label}</span>
    </div>
  )
}
