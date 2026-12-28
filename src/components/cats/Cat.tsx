import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"
import "./cats.css"

/* Row order of the sprite sheets in /public/cats. */
const COATS = ["ginger", "black", "white", "grey", "siamese", "calico", "tuxedo"] as const

interface CatProps {
    pose: "sit" | "play" | "walk"
    coat: (typeof COATS)[number]
    className?: string
}

/* Animated cat for scenes that define --p, the size of one art pixel. */
export function Cat({ pose, coat, className }: CatProps) {
    return (
        <span
            className={cn("cat", `cat-${pose}`, className)}
            style={{ "--row": COATS.indexOf(coat), backgroundImage: `url("/cats/${pose}.png")` } as CSSProperties}
        />
    )
}

/* Still sprite from /public/cats; width in art pixels. */
export function CatProp({ name, width, alt = "", className }: { name: string; width: number; alt?: string; className?: string }) {
    return <img src={`/cats/${name}.png`} alt={alt} className={className} style={{ width: `calc(${width} * var(--p))` }} />
}
