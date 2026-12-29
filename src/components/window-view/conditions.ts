import { useEffect, useState } from "react"

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const
export const WEATHERS = ["clear", "partly", "cloudy", "fog", "drizzle", "rain", "thunder", "snow"] as const
export const PHASES = ["sunrise", "morning", "noon", "afternoon", "sunset", "evening", "night"] as const

export type Season = (typeof SEASONS)[number]
export type Weather = (typeof WEATHERS)[number]
export type Phase = (typeof PHASES)[number]

/* Times are minutes since local midnight. */
export interface Conditions {
    season: Season
    weather: Weather
    phase: Phase
    now: number
    sunrise: number
    sunset: number
}

interface Report {
    weather: Weather
    sunrise: number
    sunset: number
    isSouthern: boolean
}

const REFRESH_MS = 30 * 60_000

/* Used until the report arrives, or when it cannot be loaded. */
const USUAL_SUN: Record<Season, [number, number]> = {
    spring: [390, 1185], summer: [315, 1275], autumn: [435, 1095], winter: [480, 990],
}

/* WMO weather codes as Open-Meteo reports them. */
function toWeather(code: number): Weather {
    if (code <= 1) return "clear"
    if (code === 2) return "partly"
    if (code === 3) return "cloudy"
    if (code <= 48) return "fog"
    if (code <= 57) return "drizzle"
    if (code >= 95) return "thunder"
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow"
    return "rain"
}

async function getJson(url: string) {
    const response = await fetch(url)
    if (!response.ok) throw new Error("Weather unavailable")
    return response.json()
}

/* The city of the visitor's time zone stands in for their location, so no permission prompt is needed. */
async function loadReport(): Promise<Report> {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (!timezone.includes("/")) throw new Error("No city in time zone")
    const city = timezone.split("/").pop()!.replace(/_/g, " ")
    const { results } = await getJson("https://geocoding-api.open-meteo.com/v1/search?count=10&name=" + encodeURIComponent(city))
    const place = results.find((item: { timezone: string }) => item.timezone === timezone) ?? results[0]
    const forecast = await getJson("https://api.open-meteo.com/v1/forecast?current=weather_code&daily=sunrise,sunset&forecast_days=1"
        + `&latitude=${place.latitude}&longitude=${place.longitude}&timezone=${encodeURIComponent(timezone)}`)
    const minutes = (iso: string) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16))
    return {
        weather: toWeather(forecast.current.weather_code),
        sunrise: minutes(forecast.daily.sunrise[0]),
        sunset: minutes(forecast.daily.sunset[0]),
        isSouthern: place.latitude < 0,
    }
}

/* Kept between scenes, so walking through the café does not ask again. */
let latest: { at: number; report: Promise<Report | null> } | null = null
function getReport() {
    if (!latest || Date.now() - latest.at > REFRESH_MS) latest = { at: Date.now(), report: loadReport().catch(() => null) }
    return latest.report
}

/* First minute of every phase. */
function getStarts(sunrise: number, sunset: number): Record<Phase, number> {
    return {
        sunrise: sunrise - 40,
        morning: sunrise + 45,
        noon: 11 * 60 + 30,
        afternoon: 14 * 60,
        sunset: sunset - 45,
        evening: sunset + 35,
        night: Math.min(Math.max(22 * 60, sunset + 100), 24 * 60),
    }
}

/* ?view=winter-snow-night shows a fixed view; any part may be left out. */
function getPreview() {
    const parts = (new URLSearchParams(window.location.search).get("view") ?? "").split("-")
    return {
        season: SEASONS.find((item) => parts.includes(item)),
        weather: WEATHERS.find((item) => parts.includes(item)),
        phase: PHASES.find((item) => parts.includes(item)),
    }
}

/* A view put together by hand. */
export function createConditions(season: Season, weather: Weather, phase: Phase): Conditions {
    const [sunrise, sunset] = USUAL_SUN[season]
    return { season, weather, phase, now: getTypicalTime(phase, getStarts(sunrise, sunset)), sunrise, sunset }
}

function getTypicalTime(phase: Phase, starts: Record<Phase, number>) {
    return (starts[phase] + (phase === "night" ? 60 : 40)) % 1440
}

function getConditions(report: Report | null): Conditions {
    const date = new Date()
    const preview = getPreview()
    const quarter = Math.floor(((date.getMonth() + 10) % 12) / 3)
    const season = preview.season ?? SEASONS[(quarter + (report?.isSouthern ? 2 : 0)) % 4]
    const [sunrise, sunset] = report && !preview.season && report.sunset > report.sunrise ? [report.sunrise, report.sunset] : USUAL_SUN[season]
    const starts = getStarts(sunrise, sunset)
    let now = date.getHours() * 60 + date.getMinutes()
    if (preview.phase) now = getTypicalTime(preview.phase, starts)
    const phase = preview.phase ?? [...PHASES].reverse().find((item) => now >= starts[item]) ?? "night"
    return { season, weather: preview.weather ?? report?.weather ?? "partly", phase, now, sunrise, sunset }
}

export function useConditions() {
    const [conditions, setConditions] = useState(() => getConditions(null))

    useEffect(() => {
        let cancelled = false
        const update = async () => {
            const report = await getReport()
            if (!cancelled) setConditions(getConditions(report))
        }
        update()
        const timer = window.setInterval(update, 60_000)
        return () => { cancelled = true; window.clearInterval(timer) }
    }, [])

    return conditions
}
