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
 * The hero media for the China page: the trip clip plays once, then settles
 * into the chosen still (the last frame of the cut, five seconds in). The same
 * full-bleed clip plays behind the wordmark on phones, where the hero is a tall
 * portrait frame and the wide shot is cover-cropped. The still underneath is
 * always present, so reduced-motion visitors and blocked autoplay see a
 * photograph instead.
 */
export default function ChinaHeroMedia({ photo, endPhoto, video }: ChinaHeroMediaProps) {
  const [ended, setEnded] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  // If the clip finished before hydration, settle straight onto the still
  // rather than leaving a dead poster.
  useEffect(() => {
    const element = videoRef.current
    if (element?.ended) setEnded(true)
  }, [])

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
        >
          <source src={video.src} type="video/mp4" />
        </video>
      )}
    </>
  )
}
