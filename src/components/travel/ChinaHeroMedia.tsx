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
 * Phones play a longer version of the same clip — the full editor's cut — so
 * they get more of the visit; desktop keeps the five-second hero cut. The
 * source is chosen after mount so only one file is fetched per device. The
 * still underneath is always present, so reduced-motion visitors and blocked
 * autoplay see a photograph instead.
 */
export default function ChinaHeroMedia({ photo, endPhoto, video, mobileVideo }: ChinaHeroMediaProps) {
  const [ended, setEnded] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  // If the clip finished before hydration, settle straight onto the still
  // rather than leaving a dead poster.
  useEffect(() => {
    const element = videoRef.current
    if (element?.ended) setEnded(true)
  }, [])

  useEffect(() => {
    const element = videoRef.current
    if (!element || !video) return

    const phone = window.matchMedia('(max-width: 640px)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let currentSource = ''

    const apply = () => {
      // No motion: leave the video empty (CSS hides it) and let the still stand.
      if (reduceMotion.matches) return
      const usePhoneCut = phone.matches && Boolean(mobileVideo)
      const source = usePhoneCut && mobileVideo ? mobileVideo.src : video.src
      if (source === currentSource) return
      currentSource = source
      element.poster = usePhoneCut && mobileVideo?.poster ? mobileVideo.poster : heroPhotoSrc(photo)
      setEnded(false)
      element.src = source
      element.load()
      // The autoplay attribute starts playback; this call just nudges browsers
      // that wait for a gesture after a source change. A rejection here does
      // not mean the clip ended — leave the poster/first frame showing.
      element.play().catch(() => undefined)
    }

    apply()
    phone.addEventListener('change', apply)
    return () => {
      phone.removeEventListener('change', apply)
      currentSource = ''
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
