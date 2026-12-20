'use client'

import { useEffect, useRef, useState } from 'react'

export default function ChinaPlaceVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hasPlayed, setHasPlayed] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video || typeof IntersectionObserver === 'undefined') return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false

    const updatePlayback = () => {
      if (!inView || reducedMotion.matches || document.hidden) {
        video.pause()
        return
      }

      // Keep the existing photo in place until the video actually starts.
      if (!video.hasAttribute('src')) video.src = src
      video.play().catch(() => undefined)
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.35
      updatePlayback()
    }, { threshold: 0.35 })

    observer.observe(video)
    reducedMotion.addEventListener('change', updatePlayback)
    document.addEventListener('visibilitychange', updatePlayback)

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', updatePlayback)
      document.removeEventListener('visibilitychange', updatePlayback)
      video.pause()
    }
  }, [src])

  return (
    <video
      ref={videoRef}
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
