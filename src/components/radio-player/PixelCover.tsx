import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

const COVER_SIZE = 56

type PixelCoverProps = { src: string; title: string; className?: string }

/** Draws a station logo onto a tiny canvas so it matches the pixel-art scene. */
export function PixelCover({ src, title, className }: PixelCoverProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [loadedSrc, setLoadedSrc] = useState<string | null>(null)

    useEffect(() => {
        const image = new Image()
        image.onload = () => {
            const context = canvasRef.current?.getContext("2d")
            if (!context) return
            const side = Math.min(image.naturalWidth, image.naturalHeight)
            context.imageSmoothingQuality = "high"
            context.clearRect(0, 0, COVER_SIZE, COVER_SIZE)
            context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, COVER_SIZE, COVER_SIZE)
            setLoadedSrc(src)
        }
        image.src = src
        return () => { image.onload = null }
    }, [src])

    return (
        <span className={cn("pixel-cover", className)} aria-hidden="true">
            <canvas ref={canvasRef} width={COVER_SIZE} height={COVER_SIZE} hidden={loadedSrc !== src} />
            {loadedSrc !== src && <span className="pixel-cover-fallback">{title}</span>}
        </span>
    )
}
