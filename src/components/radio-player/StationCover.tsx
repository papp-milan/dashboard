import { useState } from "react"

type StationCoverProps = { src: string; title: string }

/** Original station artwork, falling back to the title if it cannot load. */
export function StationCover({ src, title }: StationCoverProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null)

    return (
        <span className="station-cover" aria-hidden="true">
            {src && failedSrc !== src
                ? <img src={src} alt="" loading="lazy" draggable={false} onError={() => setFailedSrc(src)} />
                : <span className="station-cover-fallback">{title}</span>}
        </span>
    )
}
