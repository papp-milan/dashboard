import type { Conditions, Phase, Season, Weather } from "./conditions"

/* The glass of /public/radio/window.png in art pixels. */
export const WIDTH = 46
export const HEIGHT = 80

type Rgb = [number, number, number]
type Ctx = CanvasRenderingContext2D

const hex = (value: string): Rgb => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as Rgb
const mix = (a: Rgb, b: Rgb, amount: number) => a.map((value, i) => value + (b[i] - value) * amount) as Rgb
const css = (color: Rgb, alpha = 1) => `rgba(${color.map(Math.round).join(",")},${alpha})`
/* Fixed pseudo-random numbers: the same view on every visit. */
export const random = (seed: number) => { const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453; return value - Math.floor(value) }

/* Sky from top to horizon. */
const SKY: Record<Phase, string[]> = {
    sunrise: ["#4a5a8c", "#8a78a6", "#dc9490", "#f5b987", "#fbdfae"],
    morning: ["#5f9fcf", "#86bbdc", "#b3d6e3", "#e3ead8"],
    noon: ["#3f8fd0", "#62a9dd", "#8fc5e6", "#c3e2ec"],
    afternoon: ["#4d92c6", "#7fb3d0", "#bcd2c8", "#eedaa6"],
    sunset: ["#3a3870", "#7b4c82", "#c8656b", "#ee8f58", "#f7c878"],
    evening: ["#1c2450", "#333768", "#5a4b7e", "#8a5f86"],
    night: ["#10172f", "#1b2748", "#2c3c68", "#3c4676"],
}
/* Colour and strength of the light on everything below the sky. */
const LIGHT: Record<Phase, [string, number]> = {
    sunrise: ["#d98a78", .3], morning: ["#ffe9c0", .08], noon: ["#ffffff", 0], afternoon: ["#f0b860", .16],
    sunset: ["#7a3a55", .48], evening: ["#1c2048", .68], night: ["#0e1430", .8],
}
const LIT_WINDOWS: Record<Phase, number> = { sunrise: .2, morning: .04, noon: 0, afternoon: .03, sunset: .35, evening: .6, night: .38 }

export const GREYNESS: Record<Weather, number> = { clear: 0, partly: .1, cloudy: .6, fog: .7, drizzle: .65, rain: .75, thunder: .85, snow: .6 }
export const DARKNESS: Record<Weather, number> = { clear: 0, partly: 0, cloudy: .06, fog: 0, drizzle: .1, rain: .2, thunder: .4, snow: 0 }
export const CLOUDS: Record<Weather, number> = { clear: 1, partly: 4, cloudy: 10, fog: 3, drizzle: 9, rain: 11, thunder: 12, snow: 9 }

export const SEASON: Record<Season, { grass: string; leaves: string[]; specks: string[] }> = {
    spring: { grass: "#7fae5a", leaves: ["#c97f98", "#e8a9bb", "#f8d3dc"], specks: ["#f8d3dc", "#f4e08a", "#ffffff"] },
    summer: { grass: "#5d9a4c", leaves: ["#2f6b3f", "#47894a", "#74ad58"], specks: ["#e8d25e", "#d9665a"] },
    autumn: { grass: "#9a8a48", leaves: ["#a5482c", "#d2712f", "#eaa640"], specks: ["#d2712f", "#eaa640", "#a5482c"] },
    winter: { grass: "#dfe8ee", leaves: [], specks: ["#ffffff", "#c3d3df"] },
}

/* x, width, height above the street, colour */
const FAR: [number, number, number, string][] = [[0, 7, 26, "#9db1c0"], [8, 5, 33, "#a9bac6"], [14, 8, 22, "#94a9ba"], [25, 6, 30, "#a4b6c3"], [32, 7, 37, "#9db1c0"], [40, 6, 24, "#a9bac6"]]
const NEAR: [number, number, number, string][] = [[-2, 8, 17, "#a86f58"], [6, 9, 24, "#7d8b9a"], [15, 7, 14, "#c79a72"], [25, 8, 20, "#8f6a78"], [33, 6, 15, "#c4866a"], [39, 9, 27, "#75879a"]]
const STREET = 72

export function isWet(weather: Weather) { return weather === "drizzle" || weather === "rain" || weather === "thunder" }

/* Colour helper for one set of conditions: applies daylight, then gloomy weather. */
function getLighting({ phase, weather }: Conditions) {
    const [tint, amount] = LIGHT[phase]
    const light = hex(tint)
    const gloom = (color: Rgb) => mix(color, [18, 22, 36], DARKNESS[weather])
    return (color: string) => gloom(mix(hex(color), light, amount))
}

export function getSky({ phase, weather }: Conditions) {
    return SKY[phase].map((value) => {
        const color = hex(value)
        const brightness = (color[0] + color[1] + color[2]) / 3
        const grey: Rgb = [brightness * .94, brightness * .98, brightness * 1.06]
        return mix(mix(color, grey, GREYNESS[weather]), [18, 22, 36], DARKNESS[weather])
    })
}

function drawDisc(ctx: Ctx, x: number, y: number, radius: number, color: string) {
    ctx.fillStyle = color
    for (let dy = -radius; dy <= radius; dy++) {
        const half = Math.floor(Math.sqrt(radius * radius + radius * .6 - dy * dy))
        ctx.fillRect(Math.round(x) - half, Math.round(y) + dy, half * 2 + 1, 1)
    }
}

/* Sky, stars, sun or moon. */
export function drawBackdrop(ctx: Ctx, conditions: Conditions) {
    const { phase, weather, now, sunrise, sunset } = conditions
    const sky = getSky(conditions)
    for (let y = 0; y < HEIGHT; y++) {
        const position = Math.min(y / STREET, .999) * (sky.length - 1)
        for (let x = 0; x < WIDTH; x++) {
            /* Dithered steps instead of a smooth gradient. */
            const threshold = [.2, .7, .95, .45][(x % 2) + (y % 2) * 2]
            const index = Math.floor(position) + (position % 1 > threshold * .5 + .25 ? 1 : 0)
            ctx.fillStyle = css(sky[Math.min(index, sky.length - 1)])
            ctx.fillRect(x, y, 1, 1)
        }
    }
    if (weather !== "clear" && weather !== "partly") return

    if (phase === "night" || phase === "evening") {
        for (let i = 0; i < (phase === "night" ? 34 : 12); i++) {
            ctx.fillStyle = css([240, 236, 214], .45 + random(i + 90) * .55)
            ctx.fillRect(Math.floor(random(i) * WIDTH), Math.floor(random(i + 40) * 46), 1, 1)
        }
    }

    const isDay = now >= sunrise - 40 && now <= sunset + 35
    const length = isDay ? sunset - sunrise : 1440 - sunset + sunrise
    const passed = Math.min(Math.max((isDay ? now - sunrise : (now - sunset + 1440) % 1440) / length, .02), .98)
    const x = 5 + passed * (WIDTH - 11)
    const y = 52 - Math.sin(passed * Math.PI) * 38
    if (isDay) {
        const isLow = phase === "sunrise" || phase === "sunset"
        drawDisc(ctx, x, y, 7, css(hex(isLow ? "#ffb070" : "#fff0b8"), .3))
        drawDisc(ctx, x, y, 4, isLow ? "#ffd08a" : "#fff3c4")
    } else {
        drawDisc(ctx, x, y, 6, "rgba(220,226,240,.12)")
        drawDisc(ctx, x, y, 4, "#ece6cf")
        ctx.fillStyle = "#cfc8b2"
        ctx.fillRect(Math.round(x) - 2, Math.round(y) - 1, 2, 2)
        ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1)
    }
}

function drawTree(ctx: Ctx, x: number, base: number, size: number, { season, weather }: Conditions, lit: (color: string) => Rgb) {
    ctx.fillStyle = css(lit("#5a3d2e"))
    ctx.fillRect(x, base - size, 2, size)
    const crown = base - size - 2
    if (season === "winter") {
        for (const [dx, dy, length] of [[-1, 2, 5], [2, 0, 6], [-1, -2, 4], [2, -3, 3]]) {
            for (let i = 0; i < length; i++) ctx.fillRect(x + (dx < 0 ? -1 - i : 2 + i), crown + 4 + dy - i, 1, 1)
        }
        ctx.fillRect(x, crown - 4, 1, 7)
        ctx.fillStyle = css(lit("#f4f8fb"))
        for (const [dx, dy] of [[-5, 1], [-4, 2], [7, -2], [6, -1], [-3, -3], [4, -3], [0, -5]]) ctx.fillRect(x + dx, crown + dy, 1, 1)
        return
    }
    const [dark, mid, bright] = SEASON[season].leaves.map((color) => css(lit(color)))
    drawDisc(ctx, x + 1, crown + 1, 5, dark)
    drawDisc(ctx, x - 3, crown + 1, 3, dark)
    drawDisc(ctx, x + 5, crown + 1, 3, dark)
    drawDisc(ctx, x, crown - 1, 4, mid)
    drawDisc(ctx, x + 4, crown, 2, mid)
    ctx.fillStyle = weather === "snow" ? css(lit("#f4f8fb")) : bright
    for (let i = 0; i < 13; i++) ctx.fillRect(x - 4 + Math.floor(random(i + x) * 9), crown - 5 + Math.floor(random(i + x + 30) * 6), 1, 1)
}

/* Houses, street and trees on a transparent layer; clouds pass behind it. */
export function drawCity(ctx: Ctx, conditions: Conditions) {
    const { season, weather, phase } = conditions
    const lit = getLighting(conditions)
    const sky = getSky(conditions)
    const haze = weather === "fog" ? .75 : GREYNESS[weather] * .4 + .3
    const isSnowy = weather === "snow" || season === "winter"
    const litShare = LIT_WINDOWS[phase] + (GREYNESS[weather] > .5 && phase !== "night" ? .15 : 0)

    const drawHouses = (houses: typeof FAR, distance: number, seed: number) => houses.forEach(([x, width, height, color], index) => {
        const fade = (value: string) => css(mix(lit(value), sky[sky.length - 1], distance))
        const top = STREET - height
        ctx.fillStyle = fade(color)
        ctx.fillRect(x, top, width, height)
        ctx.fillStyle = fade(isSnowy ? "#f4f8fb" : "#4d4a58")
        ctx.fillRect(x, top, width, weather === "snow" ? 2 : 1)
        for (let wy = top + 3; wy < STREET - 3; wy += 3) {
            for (let wx = x + 1; wx < x + width - 1; wx += 2) {
                const isLit = random(wx * 7 + wy * 13 + index + seed) < litShare
                ctx.fillStyle = isLit ? css(mix(hex("#ffd76e"), sky[sky.length - 1], distance * .6)) : fade("#55657a")
                ctx.fillRect(wx, wy, 1, 1)
            }
        }
    })
    drawHouses(FAR, haze, 0)
    drawHouses(NEAR, weather === "fog" ? .5 : .06, 50)

    const { grass, specks } = SEASON[season]
    ctx.fillStyle = css(lit(weather === "snow" ? "#eef4f8" : grass))
    for (let x = 0; x < WIDTH; x++) {
        const top = STREET - 1 - Math.round(Math.sin(x / 9 + .6) * 1.5)
        ctx.fillRect(x, top, 1, HEIGHT - top)
    }
    for (let i = 0; i < 16; i++) {
        ctx.fillStyle = css(lit(weather === "snow" ? "#ffffff" : specks[i % specks.length]))
        ctx.fillRect(Math.floor(random(i + 200) * WIDTH), STREET + 2 + Math.floor(random(i + 230) * 6), 1, 1)
    }
    drawTree(ctx, 9, 76, 9, conditions, lit)
    drawTree(ctx, 36, 78, 12, conditions, lit)
}

/* Clouds, drawn between backdrop and city. Time is in seconds. */
export function drawClouds(ctx: Ctx, conditions: Conditions, time: number) {
    const { weather } = conditions
    const lit = getLighting(conditions)
    const sky = getSky(conditions)
    const body = mix(lit(weather === "thunder" ? "#7d8391" : isWet(weather) ? "#a3abb7" : "#ffffff"), sky[1], .25)
    const shade = mix(body, sky[0], .35)
    for (let i = 0; i < CLOUDS[weather]; i++) {
        const width = 11 + Math.floor(random(i + 300) * 10)
        const x = Math.floor((random(i + 320) * 80 + time * (.5 + random(i + 340) * .7)) % (WIDTH + 34)) - 24
        const y = 5 + Math.floor(random(i + 360) * (CLOUDS[weather] > 8 ? 24 : 28))
        ctx.fillStyle = css(shade)
        ctx.fillRect(x, y + 1, width, 2)
        ctx.fillStyle = css(body)
        ctx.fillRect(x + 1, y - 1, width - 2, 2)
        ctx.fillRect(x + 3, y - 3, Math.floor(width * .35), 2)
        ctx.fillRect(x + Math.floor(width * .5), y - 4, Math.floor(width * .3), 3)
    }
}

/* Rain, snow, fog and what the season lets drift by. */
export function drawAir(ctx: Ctx, conditions: Conditions, time: number) {
    const { weather, season, phase } = conditions
    const isDark = phase === "night" || phase === "evening"

    if (isWet(weather)) {
        const heavy = weather !== "drizzle"
        ctx.fillStyle = css(isDark ? [150, 172, 214] : [214, 228, 240], heavy ? .6 : .5)
        for (let i = 0; i < (heavy ? 34 : 16); i++) {
            const y = (random(i + 400) * 90 + time * (heavy ? 75 : 38) * (.8 + random(i + 420) * .4)) % 90
            const x = (random(i + 440) * 60 - y * .12 + 60) % 60
            ctx.fillRect(Math.floor(x), Math.floor(y) - 4, 1, heavy ? 4 : 2)
        }
        /* A single thin bolt now and then, without lighting up the sky. */
        if (weather === "thunder" && time % 11 < .35) {
            ctx.fillStyle = "#f6edb8"
            const start = 8 + Math.floor(random(Math.floor(time / 11) + 460) * 28)
            for (const [dx, y, height] of [[0, 22, 6], [-1, 27, 5], [-2, 31, 3], [0, 33, 6], [-1, 38, 6], [-2, 43, 4]]) ctx.fillRect(start + dx, y, 1, height)
        }
    } else if (weather === "snow") {
        ctx.fillStyle = css(isDark ? [206, 216, 236] : [255, 255, 255], .95)
        for (let i = 0; i < 38; i++) {
            const y = (random(i + 500) * 84 + time * (5 + random(i + 520) * 6)) % 84
            const x = random(i + 540) * WIDTH + Math.sin(time * .8 + i) * 2
            ctx.fillRect(Math.round(x), Math.floor(y), 1, 1)
        }
    } else if (weather === "fog") {
        const [, , , horizon = [150, 156, 166] as Rgb] = getSky(conditions)
        const mist = mix(horizon, [226, 230, 234], isDark ? .12 : .4)
        ctx.fillStyle = css(mist, .3)
        ctx.fillRect(0, 26, WIDTH, HEIGHT - 26)
        for (let i = 0; i < 8; i++) {
            const width = 20 + Math.floor(random(i + 600) * 24)
            const x = Math.floor((random(i + 620) * 90 + time * (.8 + random(i + 640))) % (WIDTH + 44)) - 44
            ctx.fillStyle = css(mist, .42)
            ctx.fillRect(x, 32 + i * 6, width, 3)
            ctx.fillRect(x + 4, 31 + i * 6, width - 10, 5)
        }
    } else if (season === "spring" || season === "autumn") {
        const lit = getLighting(conditions)
        for (let i = 0; i < 6; i++) {
            const y = 44 + (random(i + 700) * 34 + time * (2 + random(i + 720) * 2)) % 34
            const x = (random(i + 740) * WIDTH + time * 1.6 + Math.sin(time + i) * 3) % WIDTH
            ctx.fillStyle = css(lit(SEASON[season].leaves[(i % 2) + 1]))
            ctx.fillRect(Math.floor(x), Math.floor(y), season === "autumn" && Math.sin(time * 3 + i) > 0 ? 2 : 1, 1)
        }
    } else if (season === "summer" && isDark) {
        for (let i = 0; i < 6; i++) {
            const glow = Math.sin(time * 1.2 + i * 2)
            if (glow < 0) continue
            ctx.fillStyle = css([214, 236, 122], glow)
            ctx.fillRect(Math.round(random(i + 800) * WIDTH + Math.sin(time * .5 + i) * 3), Math.round(62 + random(i + 820) * 14 + Math.cos(time * .4 + i) * 2), 1, 1)
        }
    }
}
