import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { Play, Pause, SkipBack, SkipForward, Volume2, Maximize2, ChevronDown, X } from "lucide-react"
import "@fontsource/jersey-10/400.css"
import { cn } from "@/lib/utils"
import { StationCover } from "./StationCover"
import { WindowView } from "@/components/window-view/WindowView"
import { StationMenu } from "./StationMenu"
import { useDragScroll } from "./useDragScroll"
import "./radio-player.css"

const CHANNELS_URL = "https://api.somafm.com/channels.json"
const BAR_COUNT = 20

type Channel = {
    id: string
    title: string
    description?: string
    genre?: string
    image: string
    largeimage: string
    xlimage: string
}

type Track = { title: string; artist: string }

const GENRE_TABS: Record<string, string[]> = {
    Ambient: ["ambient"],
    Electronic: ["electronic"],
    Chill: ["chill", "lounge", "bossanova"],
    Indie: ["alternative", "indie", "rock", "folk", "americana"],
    Experimental: ["eclectic", "industrial"],
}
const TABS = ["All", ...Object.keys(GENRE_TABS), "More"]

const MINI_FOLIAGE = [
    ["crown", "leaf-l1"], ["bush", "leaf-l2"], ["sprig", "leaf-l3"], ["sprig", "leaf-l4"], ["sprig", "leaf-l5"], ["sprig", "leaf-l6"],
    ["crown", "leaf-r1"], ["bush", "leaf-r2"], ["sprig", "leaf-r3"], ["sprig", "leaf-r4"], ["sprig", "leaf-r5"], ["sprig", "leaf-r6"],
]

const SHOP_FOLIAGE = [
    ["canopy", "is-canopy-l"], ["canopy", "is-canopy-r"], ["canopy", "is-canopy-cl"], ["canopy", "is-canopy-cr"],
    ["crown", "is-crown-l"], ["crown", "is-crown-c"], ["crown", "is-crown-r"],
    ["crown", "is-side-l"], ["crown", "is-side-r"], ["sprig", "is-post-l"], ["sprig", "is-post-r"],
    ["bush", "is-bush-l"], ["bush", "is-bush-r"], ["crown", "is-bush-l2"], ["crown", "is-bush-r2"],
]

function getGenres(channel: Channel) {
    return (channel.genre || "other").split("|").map((genre) => genre.trim().toLowerCase()).filter(Boolean)
}

function matchesTab(channel: Channel, tab: string) {
    if (tab === "All") return true
    const genres = getGenres(channel)
    if (tab === "More") return !Object.values(GENRE_TABS).flat().some((genre) => genres.includes(genre))
    return GENRE_TABS[tab].some((genre) => genres.includes(genre))
}

function getCover(channel: Channel) {
    return channel.xlimage || channel.largeimage || channel.image
}

function getThumbnail(channel: Channel) {
    return channel.largeimage || channel.image
}

function isAbortError(err: unknown) {
    return err instanceof DOMException && err.name === "AbortError"
}

const FALLBACK_CHANNELS: Channel[] = [
    { id: "groovesalad", title: "Groove Salad", genre: "ambient", image: "https://api.somafm.com/logos/120/groovesalad120.png", largeimage: "https://api.somafm.com/logos/256/groovesalad256.png", xlimage: "https://api.somafm.com/logos/512/groovesalad512.png" },
    { id: "dronezone", title: "Drone Zone", genre: "ambient", image: "https://api.somafm.com/logos/120/dronezone120.jpg", largeimage: "https://api.somafm.com/logos/256/dronezone256.png", xlimage: "https://api.somafm.com/logos/512/dronezone512.png" },
    { id: "deepspaceone", title: "Deep Space One", genre: "ambient", image: "https://api.somafm.com/logos/120/deepspaceone120.gif", largeimage: "https://api.somafm.com/logos/256/deepspaceone256.png", xlimage: "https://api.somafm.com/logos/512/deepspaceone512.png" },
    { id: "lush", title: "Lush", genre: "electronic", image: "https://api.somafm.com/logos/120/lush120.png", largeimage: "https://api.somafm.com/logos/256/lush256.png", xlimage: "https://api.somafm.com/logos/512/lush512.png" },
    { id: "indiepop", title: "Indie Pop Rocks!", genre: "indie", image: "https://api.somafm.com/logos/120/indiepop120.png", largeimage: "https://api.somafm.com/logos/256/indiepop256.png", xlimage: "https://api.somafm.com/logos/512/indiepop512.png" },
    { id: "spacestation", title: "Space Station Soma", genre: "ambient", image: "https://api.somafm.com/logos/120/spacestation120.png", largeimage: "https://api.somafm.com/logos/256/spacestation256.png", xlimage: "https://api.somafm.com/logos/512/spacestation512.png" },
    { id: "cliqhop", title: "cliqhop idm", genre: "electronic", image: "https://api.somafm.com/logos/120/cliqhop120.png", largeimage: "https://api.somafm.com/logos/256/cliqhop256.png", xlimage: "https://api.somafm.com/logos/512/cliqhop512.png" },
    { id: "beatblender", title: "Beat Blender", genre: "electronic", image: "https://api.somafm.com/logos/120/beatblender120.png", largeimage: "https://api.somafm.com/logos/256/beatblender256.png", xlimage: "https://api.somafm.com/logos/512/beatblender512.png" },
]

function getTrack(data: unknown): Track | null {
    if (!data || typeof data !== "object") return null
    const payload = data as Record<string, unknown>
    const songs = Array.isArray(payload.songs) ? payload.songs : []
    const current = (songs[0] ?? payload) as Record<string, unknown>
    const title = current.title ?? current.Song ?? current.song
    const artist = current.artist ?? current.Artist
    return typeof title === "string" ? { title, artist: typeof artist === "string" ? artist : "SomaFM" } : null
}

interface RadioPlayerProps {
    isFullscreen: boolean
    onFullscreenChange: (open: boolean) => void
}

export function RadioPlayer({ isFullscreen, onFullscreenChange }: RadioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null)
    const audioContextRef = useRef<AudioContext | null>(null)
    const analyserRef = useRef<AnalyserNode | null>(null)
    const animationFrameRef = useRef<number | null>(null)
    const mobileBars = useRef<(HTMLDivElement | null)[]>([])
    const desktopBars = useRef<(HTMLDivElement | null)[]>([])
    const frameRef = useRef(0)
    const shelfRef = useRef<HTMLDivElement>(null)
    const shelfDrag = useDragScroll<HTMLDivElement>()

    const [channels, setChannels] = useState<Channel[]>(FALLBACK_CHANNELS)
    const [channel, setChannel] = useState<Channel>(FALLBACK_CHANNELS[0])
    const [track, setTrack] = useState<Track>({ title: "Groove Salad", artist: "SomaFM" })
    const [isPlaying, setIsPlaying] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const [activeTab, setActiveTab] = useState("All")
    const [volume, setVolume] = useState(25)
    const [error, setError] = useState<string | null>(null)

    const streamUrl = "https://ice1.somafm.com/" + channel.id + "-128-mp3"
    const metadataUrl = "https://somafm.com/songs/" + channel.id + ".json"

    const fetchMetadata = useCallback(async (signal: AbortSignal) => {
        try {
            const response = await fetch(metadataUrl, { cache: "no-store", signal })
            if (!response.ok) return
            const current = getTrack(await response.json())
            if (current && !signal.aborted) setTrack(current)
        } catch { /* Metadata is optional. */ }
    }, [metadataUrl])

    useEffect(() => {
        let cancelled = false
        fetch(CHANNELS_URL, { cache: "no-store" })
            .then((response) => {
                if (!response.ok) throw new Error("Channel list unavailable")
                return response.json()
            })
            .then((data: { channels?: Channel[] }) => {
                if (cancelled || !Array.isArray(data.channels)) return
                const list = data.channels.filter((item) => item.id && item.title)
                if (list.length) {
                    setChannels(list)
                    setChannel((current) => list.find((item) => item.id === current.id) ?? list[0])
                }
            })
            .catch(() => { /* Keep fallback stations. */ })
        return () => { cancelled = true }
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        void fetchMetadata(controller.signal)
        const interval = window.setInterval(() => fetchMetadata(controller.signal), 30000)
        return () => {
            controller.abort()
            window.clearInterval(interval)
        }
    }, [fetchMetadata])

    useEffect(() => {
        const audio = audioRef.current
        if (!audio) return
        if (audio.src !== streamUrl) {
            audio.src = streamUrl
            audio.load()
        }
    }, [streamUrl])

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = volume / 100
    }, [volume])

    useEffect(() => {
        if (!isFullscreen) return
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onFullscreenChange(false)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [isFullscreen])

    const selectChannel = (next: Channel) => {
        if (next.id === channel.id) return
        const audio = audioRef.current
        const shouldResume = audio ? !audio.paused : false
        setError(null)
        setTrack({ title: next.title, artist: "SomaFM" })
        setChannel(next)
        setIsDrawerOpen(false)
        if (audio) {
            const nextStream = "https://ice1.somafm.com/" + next.id + "-128-mp3"
            audio.pause()
            audio.src = nextStream
            audio.load()
            if (shouldResume) {
                setIsLoading(true)
                void audio.play().catch((err: unknown) => {
                    if (isAbortError(err)) return
                    setIsLoading(false)
                    setError(err instanceof Error ? err.message : "Wiedergabe fehlgeschlagen")
                })
            }
        }
    }

    const handleVolumeChange = (value: number) => {
        const next = Math.max(0, Math.min(100, value))
        setVolume(next)
        if (audioRef.current) audioRef.current.volume = next / 100
    }

    const initializeAnalyser = async () => {
        const audio = audioRef.current
        if (!audio) return
        try {
            if (!audioContextRef.current) {
                const context = new AudioContext()
                const analyser = context.createAnalyser()
                analyser.fftSize = 512
                analyser.smoothingTimeConstant = 0.78
                analyser.minDecibels = -85
                analyser.maxDecibels = -20
                const source = context.createMediaElementSource(audio)
                source.connect(analyser)
                analyser.connect(context.destination)
                audioContextRef.current = context
                analyserRef.current = analyser
            }
            if (audioContextRef.current.state !== "running") await audioContextRef.current.resume()
        } catch (err) {
            console.warn("Audio analyser unavailable:", err)
        }
    }

    const stopVisualizer = useCallback(() => {
        if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
        const bars = [...mobileBars.current, ...desktopBars.current]
        bars.forEach((bar) => {
            if (!bar) return
            bar.style.transition = "height 850ms ease, opacity 850ms ease"
            bar.style.height = "3px"
            bar.style.opacity = "0.35"
        })
    }, [])

    const startVisualizer = useCallback(() => {
        if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current)
        const data = analyserRef.current ? new Uint8Array(analyserRef.current.frequencyBinCount) : null
        frameRef.current = 0
        const update = () => {
            if (analyserRef.current && data) {
                try { analyserRef.current.getByteFrequencyData(data) } catch { /* fallback */ }
            }
            const hasData = data?.some((value) => value > 3) ?? false
            frameRef.current++
            for (let index = 0; index < BAR_COUNT; index++) {
                let level = 0
                if (hasData && data) {
                    const start = Math.floor(Math.pow(index / BAR_COUNT, 2) * data.length)
                    const end = Math.max(start + 1, Math.floor(Math.pow((index + 1) / BAR_COUNT, 2) * data.length))
                    let sum = 0
                    for (let i = start; i < end; i++) sum += data[i]
                    level = sum / (end - start) / 255
                } else {
                    const time = frameRef.current * 0.11
                    level = 0.12 + Math.abs(Math.sin(time + index * 0.65) * Math.cos(time * 0.7 + index * 0.3)) * 0.65
                }
                const height = 3 + Math.pow(level, 1.15) * 34
                ;[mobileBars.current[index], desktopBars.current[index]].forEach((bar) => {
                    if (!bar) return
                    bar.style.transition = "height 90ms linear, opacity 90ms linear"
                    bar.style.height = height + "px"
                    bar.style.opacity = String(0.4 + level * 0.6)
                })
            }
            animationFrameRef.current = requestAnimationFrame(update)
        }
        update()
    }, [])

    const togglePlayback = async () => {
        const audio = audioRef.current
        if (!audio) return
        if (!audio.paused) { audio.pause(); return }
        setIsLoading(true)
        setError(null)
        try {
            await initializeAnalyser()
            await audio.play()
        } catch (err) {
            if (isAbortError(err)) return
            setError(err instanceof Error ? err.message : "Wiedergabe fehlgeschlagen")
            setIsPlaying(false)
            setIsLoading(false)
            stopVisualizer()
        }
    }

    useEffect(() => () => {
        if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current)
        if (audioContextRef.current) void audioContextRef.current.close()
    }, [])

    const renderEqualizer = (mobile = false) => (
        <div className="radio-equalizer min-w-0" aria-label="Audio visualizer">
            {Array.from({ length: BAR_COUNT }, (_, index) => (
                <div key={index} ref={(element) => { (mobile ? mobileBars : desktopBars).current[index] = element }} className="radio-equalizer-bar" />
            ))}
        </div>
    )

    const visibleChannels = channels.filter((item) => matchesTab(item, activeTab))
    const tabs = TABS.filter((tab) => channels.some((item) => matchesTab(item, tab)))

    const stepChannel = (step: 1 | -1) => {
        if (!visibleChannels.length) return
        const index = visibleChannels.findIndex((item) => item.id === channel.id)
        const next = index < 0 ? 0 : (index + step + visibleChannels.length) % visibleChannels.length
        selectChannel(visibleChannels[next])
    }

    useEffect(() => {
        const shelf = shelfRef.current
        if (!isFullscreen || !shelf) return
        const active = shelf.querySelector<HTMLElement>(".radio-sleeve.is-current")
        shelf.scrollLeft = active ? active.offsetLeft - (shelf.clientWidth - active.offsetWidth) / 2 : 0
    }, [isFullscreen, channel.id, channels, activeTab])

    const openShop = () => { onFullscreenChange(true) }

    const renderPlayButton = (className: string, size: number) => (
        <button type="button" onClick={togglePlayback} disabled={isLoading} className={className} aria-label={isPlaying ? "Pause" : "Play"}>
            {isLoading ? <span className="radio-spinner" /> : isPlaying ? <Pause size={size} fill="currentColor" /> : <Play size={size} fill="currentColor" />}
        </button>
    )

    const renderVolume = () => (
        <label className="radio-volume">
            <Volume2 size={18} aria-hidden="true" />
            <input type="range" min="0" max="100" value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))}
                style={{ "--level": volume + "%" } as CSSProperties} aria-label="Volume" />
        </label>
    )

    const renderError = () => error && <p className="radio-error" role="alert">{error}</p>

    const renderNow = () => (
        <>
            <div className="radio-mini-cover" data-playing={isPlaying}>
                <StationCover src={getCover(channel)} title={channel.title} />
            </div>
            <StationMenu stations={channels} currentId={channel.id} onSelect={(id) => {
                const next = channels.find((item) => item.id === id)
                if (next) selectChannel(next)
            }}>
                <span className="radio-mini-text">
                    <small>SomaFM</small>
                    <strong>{channel.title}</strong>
                    <span>{track.title}</span>
                </span>
                <ChevronDown size={18} aria-hidden="true" />
            </StationMenu>
        </>
    )

    const renderMiniFoliage = () => (
        <div className="radio-mini-foliage" aria-hidden="true">
            {MINI_FOLIAGE.map(([name, className], index) => (
                <img key={index} className={className} src={"/radio/" + name + ".png"} alt="" />
            ))}
        </div>
    )

    return (
        <>
            <audio ref={audioRef} crossOrigin="anonymous" preload="none"
                onPlay={() => { setIsPlaying(true); setIsLoading(false); setError(null); startVisualizer() }}
                onPause={() => { setIsPlaying(false); setIsLoading(false); stopVisualizer() }}
                onPlaying={() => { setIsPlaying(true); setIsLoading(false); startVisualizer() }}
                onError={(event) => {
                    const mediaError = event.currentTarget.error
                    setIsPlaying(false)
                    setIsLoading(false)
                    stopVisualizer()
                    setError("Stream konnte nicht geladen werden" + (mediaError?.code ? " (Fehler " + mediaError.code + ")" : "") + ".")
                }}
            />

            {!isFullscreen && (
                <div className={cn("radio-drawer", isDrawerOpen && "is-open")}>
                    <button type="button" onClick={() => setIsDrawerOpen((open) => !open)} className="radio-drawer-grabber"
                        aria-label="Toggle radio player" aria-expanded={isDrawerOpen}>
                        <span />
                    </button>
                    <div className="radio-mini sm:hidden" inert={!isDrawerOpen}>
                        {renderMiniFoliage()}
                        <div className="radio-mini-row">
                            {renderNow()}
                            {renderPlayButton("radio-mini-play", 18)}
                            <button type="button" onClick={openShop} className="radio-icon-button" aria-label="Open record shop"><Maximize2 size={18} /></button>
                        </div>
                        <div className="radio-mini-row radio-mini-shelf" aria-label="Browse SomaFM stations">
                            {channels.slice(0, 5).map((item) => (
                                <button key={item.id} type="button" onClick={() => selectChannel(item)} aria-label={"Play " + item.title}
                                    className={cn("radio-mini-record", item.id === channel.id && "is-current")}>
                                    <StationCover src={getThumbnail(item)} title={item.title} />
                                </button>
                            ))}
                            {renderVolume()}
                        </div>
                        {renderError()}
                    </div>
                    <div className="radio-mini radio-mini-desktop hidden sm:block" inert={!isDrawerOpen}>
                        {renderMiniFoliage()}
                        <div className="radio-mini-row">
                            {renderNow()}
                            {renderEqualizer()}
                            {renderPlayButton("radio-mini-play", 20)}
                            {renderVolume()}
                            <button type="button" onClick={openShop} className="radio-icon-button" aria-label="Open record shop"><Maximize2 size={20} /></button>
                        </div>
                        {renderError()}
                    </div>
                </div>
            )}

            {isFullscreen && (
                <div className="radio-shop" role="dialog" aria-modal="true" aria-label="SomaFM Music Corner">
                    <div className="radio-shop-scene">
                        <div className="radio-shop-posts" aria-hidden="true" />
                        <div className="radio-shop-lights" aria-hidden="true" />

                        <header className="radio-shop-header">
                            <div className="radio-sign">
                                <strong>SOMAFM</strong>
                                <span>– MUSIC CORNER –</span>
                            </div>
                            <span className="radio-sign radio-sign-open">OPEN 24/7</span>
                            <button type="button" autoFocus onClick={() => onFullscreenChange(false)} aria-label="Close record shop" className="radio-shop-close"><X size={28} /></button>
                        </header>

                        <main className="radio-shop-stage">
                            <div className="radio-shop-corner" aria-hidden="true">
                                <img className="radio-lantern" src="/radio/lantern.png" alt="" />
                                <div className="radio-plant"><img src="/radio/crown.png" alt="" /><img src="/radio/pot.png" alt="" /></div>
                                <div className="radio-plant"><img src="/radio/sprig.png" alt="" /><img src="/radio/pot.png" alt="" /></div>
                            </div>

                            <div className="radio-deck" data-playing={isPlaying} aria-hidden="true">
                                <img className="radio-wallshelf" src="/radio/wallshelf.png" alt="" />
                                <div className="radio-deck-platter">
                                    <div className="radio-deck-record"><StationCover src={getCover(channel)} title="" /></div>
                                </div>
                                <img className="radio-deck-arm" src="/radio/arm.png" alt="" />
                            </div>

                            <section className="radio-board" aria-label="Now playing">
                                <div className="radio-board-top" aria-hidden="true">
                                    <img src="/radio/goldrecord.png" alt="" />
                                    <img src="/radio/poster.png" alt="" />
                                    <img className="radio-cat" src="/cats/sleep-calico.png" alt="" />
                                    <img className="radio-cat-toy" src="/cats/mouse.png" alt="" />
                                </div>
                                <img className="radio-board-leaf" src="/radio/sprig.png" alt="" />
                                <h2>NOW PLAYING</h2>
                                <div className="radio-board-body">
                                    <div className="radio-board-info">
                                        <h1>{channel.title}</h1>
                                        <p>{track.title}</p>
                                        <small>
                                            <a href={"https://somafm.com/" + channel.id + "/"} target="_blank" rel="noopener noreferrer">SomaFM</a>
                                            {" · "}<span>{getGenres(channel).join(" / ")}</span>
                                        </small>
                                        <div className="radio-board-controls">
                                            <button type="button" onClick={() => stepChannel(-1)} className="radio-icon-button" aria-label="Previous station"><SkipBack size={24} fill="currentColor" /></button>
                                            {renderPlayButton("radio-board-play", 26)}
                                            <button type="button" onClick={() => stepChannel(1)} className="radio-icon-button" aria-label="Next station"><SkipForward size={24} fill="currentColor" /></button>
                                        </div>
                                    </div>
                                </div>
                                {renderVolume()}
                                {renderError()}
                            </section>

                            <div className="radio-window" aria-hidden="true">
                                <WindowView />
                                <img className="radio-chime" src="/radio/chime.png" alt="" />
                            </div>
                        </main>

                        <section className="radio-counter" aria-label="Stations">
                            <div className="radio-tabs">
                                {tabs.map((tab) => (
                                    <button key={tab} type="button" onClick={() => setActiveTab(tab)} aria-pressed={tab === activeTab}>{tab}</button>
                                ))}
                            </div>
                            <div className="radio-shelf">
                                <div className="radio-shelf-rail" ref={shelfRef} {...shelfDrag}>
                                    {visibleChannels.map((item) => (
                                        <button key={item.id} type="button" onClick={() => selectChannel(item)} aria-pressed={item.id === channel.id}
                                            title={item.description || item.title} className={cn("radio-sleeve", item.id === channel.id && "is-current")}>
                                            <StationCover src={getThumbnail(item)} title={item.title} />
                                            <span className="radio-sleeve-title">{item.title}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="radio-cabinet" aria-hidden="true" />
                        </section>

                        <div className="radio-shop-foliage" aria-hidden="true">
                            {SHOP_FOLIAGE.map(([name, className]) => (
                                <img key={className} className={className} src={"/radio/" + name + ".png"} alt="" />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
