import { useEffect, useState } from "react"

/* Dial centre in the art pixels of grandfather-clock.png (47 x 124). */
const DIAL = { x: 23, y: 34 }

/* A hand as whole art pixels, so it stays on the same grid as the sprite. */
function handPath(turn: number, length: number, size: number) {
    const angle = turn * 2 * Math.PI
    const offset = Math.floor(size / 2)
    return Array.from({ length: length + 1 }, (_, step) => {
        const x = DIAL.x + Math.round(Math.sin(angle) * step) - offset
        const y = DIAL.y - Math.round(Math.cos(angle) * step) - offset
        return `M${x} ${y}h${size}v${size}h${-size}z`
    }).join("")
}

/* Grandfather clock showing the visitor's local time and date. */
export function GrandfatherClock() {
    const [now, setNow] = useState(() => new Date())

    useEffect(() => {
        const interval = window.setInterval(() => setNow(new Date()), 1000)
        return () => window.clearInterval(interval)
    }, [])

    const hour = now.getHours() % 12 + now.getMinutes() / 60
    const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    const date = now.toLocaleDateString("en-GB", { day: "numeric", month: "short" })

    return (
        <div className="about-clock" role="img" aria-label={`Local time ${time}, ${date}`} title={`${time}, ${date}`}>
            <img src="/about/grandfather-clock.png" alt="" />
            <img className="about-clock-pendulum" src="/about/pendulum.png" alt="" />
            <svg viewBox="0 0 47 124" shapeRendering="crispEdges">
                <path d={handPath(hour / 12, 6, 2)} fill="#6d3526" />
                <path d={handPath(now.getMinutes() / 60, 10, 1)} fill="#2c1a16" />
            </svg>
        </div>
    )
}
