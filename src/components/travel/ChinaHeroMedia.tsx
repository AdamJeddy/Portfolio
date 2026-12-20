'use client'

import { useEffect, useRef, useState } from 'react'
import TravelImage from '@/components/travel/TravelImage'
import { heroPhotoSrc } from '@/lib/travel/photo'
import type { TravelPhoto, TripMedia } from '@/lib/travel/types'

interface ChinaHeroMediaProps {
  photo: TravelPhoto
  endPhoto?: TravelPhoto
  video?: TripMedia['heroVideo']
  mobileVideo?: TripMedia['heroVideoMobile']
}

/**
 * The hero media for the China page: the aquarium clip plays once, then
 * settles into the chosen still (the five-second frame of the cut).
 *
 * Phones use a smaller cut of the same scene. The source is chosen after
 * mount, and playback pauses when the hero is out of view. The still stays
 * available for reduced motion and blocked autoplay.
 */
export default function ChinaHeroMedia({ photo, endPhoto, video, mobileVideo }: ChinaHeroMediaProps) {
  const [ended, setEnded] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const element = videoRef.current
    if (!element || !video) return

    const phone = window.matchMedia('(max-width: 640px)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false

    const apply = () => {
      if (!inView || reduceMotion.matches || document.hidden) {
        element.pause()
        return
      }
      const usePhoneCut = phone.matches && Boolean(mobileVideo)
      const source = usePhoneCut && mobileVideo ? mobileVideo.src : video.src
      if (element.getAttribute('src') !== source) {
        element.poster = usePhoneCut && mobileVideo?.poster ? mobileVideo.poster : heroPhotoSrc(photo)
        setEnded(false)
        element.src = source
      }
      if (!element.ended) element.play().catch(() => undefined)
    }

    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.25
      apply()
    }, { threshold: 0.25 })

    observer.observe(element)
    phone.addEventListener('change', apply)
    reduceMotion.addEventListener('change', apply)
    document.addEventListener('visibilitychange', apply)
    return () => {
      observer.disconnect()
      phone.removeEventListener('change', apply)
      reduceMotion.removeEventListener('change', apply)
      document.removeEventListener('visibilitychange', apply)
      element.pause()
    }
  }, [mobileVideo, photo, video])

  return (
    <>
      <div className={`cn-hero-still${ended ? ' is-ended' : ''}`}>
        <TravelImage
          photo={ended && endPhoto ? endPhoto : photo}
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
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onEnded={() => setEnded(true)}
        />
      )}
    </>
  )
}
