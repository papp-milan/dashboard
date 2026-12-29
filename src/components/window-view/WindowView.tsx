import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { useConditions } from "./conditions"
import { drawAir, drawBackdrop, drawCity, drawClouds, HEIGHT, WIDTH } from "./scene"
import "./window-view.css"

const FRAME_MS = 125

function createLayer(draw: (ctx: CanvasRenderingContext2D) => void) {
    const layer = document.createElement("canvas")
    layer.width = WIDTH
    layer.height = HEIGHT
    draw(layer.getContext("2d")!)
    return layer
}

/* Window onto the city, following the visitor's time of day, season and weather. */
export function WindowView({ className }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const conditions = useConditions()

    useEffect(() => {
        const ctx = canvasRef.current?.getContext("2d")
        if (!ctx) return
        const backdrop = createLayer((layer) => drawBackdrop(layer, conditions))
        const city = createLayer((layer) => drawCity(layer, conditions))
        const draw = () => {
            /* Clock time, so the clouds do not jump when the conditions update. */
            const time = (Date.now() / 1000) % 100_000
            ctx.drawImage(backdrop, 0, 0)
            drawClouds(ctx, conditions, time)
            ctx.drawImage(city, 0, 0)
            drawAir(ctx, conditions, time)
        }
        draw()
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const timer = window.setInterval(draw, FRAME_MS)
        return () => window.clearInterval(timer)
    }, [conditions])

    const { season, weather, phase } = conditions
    return (
        <div className={cn("window-view", className)} role="img" aria-label={`City view: ${season}, ${weather}, ${phase}`}>
            <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} />
            <img src="/radio/window.png" alt="" />
        </div>
    )
}
