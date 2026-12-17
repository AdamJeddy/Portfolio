'use client'

import { useEffect, useRef, useState } from 'react'
import TravelImage from '@/components/travel/TravelImage'
import { heroPhotoSrc } from '@/lib/travel/photo'
import type { TravelPhoto, TripMedia } from '@/lib/travel/types'

interface ChinaHeroMediaProps {
  photo: TravelPhoto
  endPhoto?: TravelPhoto
  video?: TripMedia['heroVideo']
}

/**
 * The hero media for the China page: the aquarium clip plays once, then
 * settles into the chosen still (the five-second frame of the cut).
 *
 * Phones get that final shot as a full-bleed still: no video is requested
 * there, which keeps the hero light and avoids squeezing a 16:9 clip into a
 * portrait frame. The still underneath is always present, so reduced-motion
 * visitors and blocked autoplay see a photograph instead.
 */
export default function ChinaHeroMedia({ photo, endPhoto, video }: ChinaHeroMediaProps) {
  const [ended, setEnded] = useState(false)
  const [isPhone, setIsPhone] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  // If the clip finished before hydration, settle straight onto the still
  // rather than leaving a dead poster.
  useEffect(() => {
    const element = videoRef.current
    if (element?.ended) setEnded(true)
  }, [])

  // Desktop and tablet stream the wide clip. Phones skip the download and
  // hold on the last shot (the frame the clip settles on) as the hero.
  useEffect(() => {
    const element = videoRef.current
    if (!element || !video) return

    const phone = window.matchMedia('(max-width: 640px)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let loaded = false

    const apply = () => {
      const stillOnly = phone.matches || reduceMotion.matches
      setIsPhone(phone.matches)
      if (stillOnly) {
        if (loaded) {
          loaded = false
          element.pause()
          element.removeAttribute('src')
          element.load()
        }
        return
      }
      if (loaded) return
      loaded = true
      setEnded(false)
      element.poster = heroPhotoSrc(photo)
      element.src = video.src
      element.load()
      // The autoplay attribute starts playback; this call just nudges browsers
      // that wait for a gesture after a source change. A rejection here does
      // not mean the clip ended — leave the poster/first frame showing.
      element.play().catch(() => undefined)
    }

    apply()
    phone.addEventListener('change', apply)
    return () => phone.removeEventListener('change', apply)
  }, [photo, video])

  // Phones hold on the final shot of the clip; desktop holds on it once the
  // clip has played through.
  const showEndStill = Boolean(endPhoto && (isPhone || ended))

  return (
    <>
      <div className={`cn-hero-still${ended ? ' is-ended' : ''}`}>
        <TravelImage
          photo={showEndStill && endPhoto ? endPhoto : photo}
          priority
          wide
          sizes="100vw"
        />
      </div>
      {video && (
        <video
          ref={videoRef}
          className={`cn-hero-video${ended ? ' is-ended' : ''}`}
          poster={heroPhotoSrc(photo)}
          autoPlay
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onEnded={() => setEnded(true)}
        />
      )}
    </>
  )
}
