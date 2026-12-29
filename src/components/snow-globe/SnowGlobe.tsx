import { useState, type CSSProperties } from "react"
import { Dialog } from "radix-ui"
import { X } from "lucide-react"
import { createConditions, PHASES, SEASONS, useConditions, WEATHERS, type Phase, type Season, type Weather } from "@/components/window-view/conditions"
import { GlobeScene } from "./GlobeScene"
import "./snow-globe.css"

const WEATHER_LABELS: Record<Weather, string> = {
    clear: "Sunny", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", thunder: "Thunderstorm", snow: "Snow",
}
const PHASE_LABELS: Record<Phase, string> = {
    sunrise: "Sunrise", morning: "Morning", noon: "Noon", afternoon: "Afternoon", sunset: "Sunset", evening: "Evening", night: "Night",
}
const SEASON_LABELS: Record<Season, string> = { spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter" }

interface DialProps<T extends string> {
    label: string
    options: readonly T[]
    names: Record<T, string>
    value: T
    onChange: (value: T) => void
}

function Dial<T extends string>({ label, options, names, value, onChange }: DialProps<T>) {
    const index = options.indexOf(value)
    return (
        <label className="radio-volume globe-dial">
            <span>{label}</span>
            <input type="range" min={0} max={options.length - 1} value={index} aria-valuetext={names[value]}
                onChange={(event) => onChange(options[Number(event.target.value)])}
                style={{ "--level": (index / (options.length - 1)) * 100 + "%" } as CSSProperties} />
            <strong>{names[value]}</strong>
        </label>
    )
}

function OpenGlobe() {
    const live = useConditions()
    const [chosen, setChosen] = useState<ReturnType<typeof createConditions> | null>(null)
    const conditions = chosen ?? live
    const { season, weather, phase } = conditions

    return (
        <>
            <GlobeScene conditions={conditions} />
            <div className="radio-mini globe-panel">
                <Dial label="Season" options={SEASONS} names={SEASON_LABELS} value={season} onChange={(next) => setChosen(createConditions(next, weather, phase))} />
                <Dial label="Weather" options={WEATHERS} names={WEATHER_LABELS} value={weather} onChange={(next) => setChosen(createConditions(season, next, phase))} />
                <Dial label="Time" options={PHASES} names={PHASE_LABELS} value={phase} onChange={(next) => setChosen(createConditions(season, weather, next))} />
                <button type="button" className="globe-live" aria-pressed={!chosen} onClick={() => setChosen(null)}>Right now</button>
            </div>
        </>
    )
}

/* Snow globe on the café's bookcase; opens large, to turn and zoom. */
export function SnowGlobe() {
    return (
        <Dialog.Root>
            <Dialog.Trigger asChild>
                <button type="button" className="cafe-object cafe-globe" aria-label="Snow globe">
                    <img src="/cafe/snow-globe.png" alt="" style={{ "--w": 24 } as CSSProperties} />
                    <span className="cafe-label">Snow globe</span>
                </button>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="globe-overlay" />
                <Dialog.Content className="globe-dialog">
                    <Dialog.Title className="sr-only">Snow globe</Dialog.Title>
                    <Dialog.Description className="globe-hint">Drag to turn, scroll or pinch to zoom</Dialog.Description>
                    <OpenGlobe />
                    <Dialog.Close aria-label="Put the snow globe back" className="globe-close"><X size={28} /></Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
