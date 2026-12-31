import Image from 'next/image'

interface ProductScreen {
  src: string
  width: number
  height: number
  alt: string
}

export default function ProductScreens({ screens, caption }: {
  screens: readonly [ProductScreen, ProductScreen, ProductScreen]
  caption: string
}) {
  return (
    <figure className="product-screens">
      <div className="product-screens-stage">
        {screens.map(screen => (
          <Image
            key={screen.src}
            src={screen.src}
            width={screen.width}
            height={screen.height}
            alt={screen.alt}
            sizes="(max-width: 768px) 35vw, (max-width: 1100px) 23vw, 250px"
            priority
          />
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
