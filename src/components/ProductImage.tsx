import { useState } from 'react'
import { ShoeIcon } from './icons'

type Props = {
  src: string
  alt: string // "" when the name is already written next to the image
  className?: string // size and border of the frame
  imgClassName?: string // extra classes for the <img> (e.g. hover zoom)
  lazy?: boolean
  showLabel?: boolean // write "Photo unavailable" in the fallback (big images only)
}

/**
 * A product photo that copes with a slow or broken image URL:
 * - while loading: a shimmering placeholder fills the frame, so the layout
 *   never jumps and the page doesn't look broken on a slow connection;
 * - loaded: the photo fades in over the placeholder;
 * - failed: a sneaker outline (and optional label) replaces it.
 *
 * State stores WHICH src loaded or failed, not just true/false, so if `src`
 * changes, the new image starts in the loading state without an effect.
 */
export function ProductImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  lazy,
  showLabel,
}: Props) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const loaded = loadedSrc === src
  const failed = failedSrc === src

  return (
    <div className={`relative overflow-hidden bg-cream ${className}`}>
      {failed ? (
        // Keeps the alt text for screen readers when the photo itself is missing.
        <div
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
          className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted"
        >
          <ShoeIcon size={showLabel ? 56 : 24} />
          {showLabel && <span className="t-label px-2 text-center">Photo unavailable</span>}
        </div>
      ) : (
        <>
          {!loaded && <div aria-hidden="true" className="skeleton absolute inset-0" />}
          <img
            src={src}
            alt={alt}
            loading={lazy ? 'lazy' : undefined}
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className={`relative h-full w-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
          />
        </>
      )}
    </div>
  )
}
