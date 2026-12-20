'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

const visibilityThreshold = 0.35
const switchMargin = 0.15

export function ChinaPlaces({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const section = sectionRef.current
    if (!section || typeof IntersectionObserver === 'undefined') return

    const videos = section.querySelectorAll<HTMLVideoElement>('video[data-place-src]')
    const ratios = new Map<Element, number>()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let active: HTMLVideoElement | null = null

    const updatePlayback = () => {
      let next: HTMLVideoElement | null = null
      let bestRatio = 0
      if (!reducedMotion.matches && !document.hidden) {
        for (const video of videos) {
          const ratio = ratios.get(video) ?? 0
          if (ratio >= visibilityThreshold && ratio > bestRatio) {
            next = video
            bestRatio = ratio
          }
        }

        // Give the current clip priority until another is clearly more visible.
        if (active) {
          const activeRatio = ratios.get(active) ?? 0
          if (activeRatio >= visibilityThreshold && bestRatio - activeRatio < switchMargin) {
            next = active
          }
        }
      }

      if (next === active) return
      active?.pause()
      active = next
      if (active?.dataset.placeSrc) {
        if (!active.hasAttribute('src')) active.src = active.dataset.placeSrc
        active.play().catch(() => undefined)
      }
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) ratios.set(entry.target, entry.intersectionRatio)
      updatePlayback()
    }, { threshold: [visibilityThreshold, 0.5, 0.65, 0.8, 1] })

    videos.forEach((video) => observer.observe(video))
    reducedMotion.addEventListener('change', updatePlayback)
    document.addEventListener('visibilitychange', updatePlayback)

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', updatePlayback)
      document.removeEventListener('visibilitychange', updatePlayback)
      active?.pause()
    }
  }, [])

  return <section ref={sectionRef} className="cn-places" id="places" aria-labelledby="places-title">{children}</section>
}

export default function ChinaPlaceVideo({ src }: { src: string }) {
  const [hasPlayed, setHasPlayed] = useState(false)

  return (
    <video
      data-place-src={src}
      className={`cn-place-video${hasPlayed ? ' is-visible' : ''}`}
      muted
      playsInline
      loop
      preload="none"
      aria-hidden="true"
      onPlaying={() => setHasPlayed(true)}
      onError={() => setHasPlayed(false)}
    />
  )
}
