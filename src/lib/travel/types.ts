export type TravelArea =
  | 'city'
  | 'mountains'
  | 'east'
  | 'show'
  | 'midtown'
  | 'downtown'
  | 'shanghai'
  | 'guangzhou'
  | 'shenzhen'

export interface TravelPlace {
  id: string
  name: string
  area: TravelArea
  /** [longitude, latitude] */
  coordinates: [number, number]
  note: string
  /** Optional plazas or buildings in the same market block, shown as chips under the note. */
  plazas?: string[]
  /** Overrides the Google Maps search query when the display name is not the POI name. */
  mapsQuery?: string
  source: '2gis' | 'manual'
}

export interface TravelChapter {
  id: TravelArea
  label: string
  title: string
  description: string
  placeIds: string[]
}

export interface TravelPhoto {
  /** Base path without the width suffix, e.g. /images/travel/almaty/day15-mosque */
  src: string
  alt: string
  caption?: string
  width: number
  height: number
  /** Tiny inline placeholder used as a blurred backdrop while the photo loads. */
  lqip?: string
}

export interface TravelDayTour {
  label: string
  title: string
  note?: string
  stops: string[]
}

export interface TravelDay {
  id: string
  /** Short label, e.g. "Sat 15 Aug". */
  label: string
  date: string
  title: string
  summary: string
  note?: string
  /** City leg this day belongs to, used by the route layout. */
  leg?: string
  /** Optional guided store list shown in the day. */
  tour?: TravelDayTour
  photos: TravelPhoto[]
}

export interface TripAside {
  label: string
  title: string
  body: string
  photos: TravelPhoto[]
}

export interface TripPreviewPhoto {
  photo: TravelPhoto
  label: string
}

/** One city stop in a multi-city trip, used by the "route" layout. */
export interface TripLeg {
  id: string
  city: string
  /** The city's name in its own language, shown beside the city heading. */
  localName: string
}

export interface TripFood {
  label: string
  title: string
  body: string
  photos: TravelPhoto[]
}

export interface TripMedia {
  hero: TravelPhoto
  /** Still the hero settles on once the clip finishes playing. */
  heroEnd?: TravelPhoto
  /** Dedicated card thumbnail (e.g. a 4:3 crop) for the travel index and homepage. */
  card?: TravelPhoto
  /** Optional background video for the hero, with the hero photo as its poster. */
  heroVideo?: { src: string; width: number; height: number }
  /**
   * Optional phone-specific video for the hero (e.g. a longer cut) with its own
   * poster. Used below the mobile breakpoint instead of heroVideo.
   */
  heroVideoMobile?: { src: string; width: number; height: number; poster?: string }
  days: TravelDay[]
  placePhotos: Record<string, TravelPhoto>
  /** Short silent clips keyed by place id, with the place photos as fallbacks. */
  placeVideos?: Record<string, string>
  aside?: TripAside
  /** Wide city photographs for the places chapters, keyed by leg id. */
  cityPhotos?: Record<string, TravelPhoto>
  /** Food photography and copy, used by the route layout. */
  food?: TripFood
  /** Extra photography used by the log layout. */
  showPhotos?: TravelPhoto[]
  gallery?: TravelPhoto[]
  /** Hand-picked frames for the travel index strip. */
  preview?: TripPreviewPhoto[]
}

export interface TripEvent {
  name: string
  venue: string
  dates: string
  url?: string
}

export interface Trip {
  slug: string
  name: string
  country: string
  countryCode: string
  /** Flag emoji shown next to the country name. */
  flag: string
  /** [longitude, latitude] of the place centre. */
  coordinates: [number, number]
  dates: { from: string; to: string; label: string }
  highestPoint?: { name: string; elevationM: number }
  summary: string
  intro: string[]
  /** The trip's route as one line, e.g. "Shanghai → Guangzhou → Shenzhen". */
  routeLabel?: string
  /** Files brought back, shown in the route layout's numbers. */
  photoCount?: number
  /** Rail distance covered on the trip, in kilometres. */
  railKm?: number
  publishedAt: string
  updatedAt: string
  sourceNote: string
  places: TravelPlace[]
  chapters: TravelChapter[]
  /** City stops, in order, for the multi-city "route" layout. */
  legs?: TripLeg[]
  /** "atlas" is the original field-atlas layout; "log" is the single-city trip log; "route" is the multi-city itinerary. */
  layout?: 'atlas' | 'log' | 'route'
  headline?: string
  /** Work trip details, used by the log layout. */
  event?: TripEvent
  /** Featured on the travel index preview strip. */
  featured?: boolean
}
