'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import ThermalSweep from './ThermalSweep'
import SynaeraSweep from './SynaeraSweep'
import {
  getSignalSweepPresentation,
  getSignalSweepCoverMs,
  getSignalSweepRevealMs,
  initialSignalSweepState,
  reduceSignalSweep,
  shouldSignalSweep,
  SIGNAL_SWEEP_NAVIGATION_TIMEOUT_MS,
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
  const historyPathname = useRef<string | null>(null)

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
        const push = () => {
          if (!next.destination) {
            sendRef.current({ type: 'history-covered' })
            return
          }
          coverTimer.current = setTimeout(
            () => sendRef.current({ type: 'navigation-timeout' }),
            SIGNAL_SWEEP_NAVIGATION_TIMEOUT_MS,
          )
          router.push(next.destination)
        }
        coverTimer.current = setTimeout(push, getSignalSweepCoverMs(next.paint?.effect))
      } else if (next.status !== 'covering') {
        clearCoverTimer()
      }

      if (next.status === 'revealing') {
        if (previous.status !== 'revealing') {
          clearRevealTimer()
          revealTimer.current = setTimeout(
            () => sendRef.current({ type: 'finish' }),
            getSignalSweepRevealMs(next.paint?.effect),
          )
        }
      } else {
        clearRevealTimer()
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
      historyPathname.current = null
      const presentation = getSignalSweepPresentation(destination.pathname, link.dataset.sweepLabel)
      const bounds = link.getBoundingClientRect()
      const origin = {
        x: ((event.detail ? event.clientX : bounds.left + bounds.width / 2) / window.innerWidth) * 100,
        y: ((event.detail ? event.clientY : bounds.top + bounds.height / 2) / window.innerHeight) * 100,
      }

      send({
        type: 'navigation-start',
        path: destination.pathname,
        href: `${destination.pathname}${destination.search}${destination.hash}`,
        paint: { ...presentation.theme, label: presentation.label, origin },
      })
    }

    document.addEventListener('click', onDocumentClick, true)
    return () => document.removeEventListener('click', onDocumentClick, true)
  }, [pathname, send])

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname
      historyPathname.current = path !== previousPathname.current ? path : null
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Run history playback over the restored page so browser scroll restoration
  // and the history stack stay under the router's control.
  useLayoutEffect(() => {
    const previous = previousPathname.current
    previousPathname.current = pathname
    if (previous === pathname) return
    const fromHistory = historyPathname.current === pathname
    historyPathname.current = null
    if (fromHistory && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const articleTitle = pathname.startsWith('/writing/')
        ? document.querySelector('main h1')?.textContent?.trim()
        : undefined
      const presentation = getSignalSweepPresentation(pathname, articleTitle)
      send({ type: 'history-start', path: pathname, paint: { ...presentation.theme, label: presentation.label } })
      return
    }
    send({ type: 'pathname', pathname })
  }, [pathname, send])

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
      key={state.target}
      className="signal-sweep"
      data-phase={state.status}
      data-effect={paint?.effect}
      aria-hidden="true"
      style={
        paint && state.status !== 'idle'
          ? ({
              '--signal-sweep-background': paint.background,
              '--signal-sweep-foreground': paint.foreground,
              '--signal-sweep-x': paint.origin ? `${paint.origin.x}%` : '50%',
              '--signal-sweep-y': paint.origin ? `${paint.origin.y}%` : '50%',
            } as CSSProperties)
          : undefined
      }
    >
      {paint?.effect === 'thermal' && <ThermalSweep />}
      {paint?.effect === 'sign-language' && <SynaeraSweep />}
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
      {(!paint?.effect || paint.effect === 'price-chart') && (
        <span className="signal-sweep-label">{paint?.label}</span>
      )}
    </div>
  )
}
