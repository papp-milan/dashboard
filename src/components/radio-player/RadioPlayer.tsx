import { useCallback, useEffect, useRef, useState, type UIEvent } from "react"
import { Play, Pause, Volume2, Maximize2, X, Leaf } from "lucide-react"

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

export function RadioPlayer() {
    const audioRef = useRef<HTMLAudioElement>(null)
    const audioContextRef = useRef<AudioContext | null>(null)
    const analyserRef = useRef<AnalyserNode | null>(null)
    const animationFrameRef = useRef<number | null>(null)
    const mobileBars = useRef<(HTMLDivElement | null)[]>([])
    const desktopBars = useRef<(HTMLDivElement | null)[]>([])
    const frameRef = useRef(0)

    const [channels, setChannels] = useState<Channel[]>(FALLBACK_CHANNELS)
    const [channel, setChannel] = useState<Channel>(FALLBACK_CHANNELS[0])
    const [track, setTrack] = useState<Track>({ title: "Groove Salad", artist: "SomaFM" })
    const [isPlaying, setIsPlaying] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [genreFilter, setGenreFilter] = useState("All")
    const [volume, setVolume] = useState(25)
    const [error, setError] = useState<string | null>(null)

    const streamUrl = "https://ice1.somafm.com/" + channel.id + "-128-mp3"
    const metadataUrl = "https://somafm.com/songs/" + channel.id + ".json"

    const fetchMetadata = useCallback(async () => {
        try {
            const response = await fetch(metadataUrl, { cache: "no-store" })
            if (!response.ok) return
            const current = getTrack(await response.json())
            if (current) setTrack(current)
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
        void fetchMetadata()
        const interval = window.setInterval(fetchMetadata, 30000)
        return () => window.clearInterval(interval)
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
                setIsFullscreen(false)
                setGenreFilter("All")
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [isFullscreen])

    const selectChannel = (next: Channel) => {
        if (next.id === channel.id) return
        const shouldResume = isPlaying
        const audio = audioRef.current
        setError(null)
        setTrack({ title: next.title, artist: "SomaFM" })
        setChannel(next)
        setIsMobileOpen(false)
        if (audio) {
            const nextStream = "https://ice1.somafm.com/" + next.id + "-128-mp3"
            audio.pause()
            audio.src = nextStream
            audio.load()
            if (shouldResume) {
                setIsLoading(true)
                void audio.play().catch((err: unknown) => {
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


    const genreGroups = Array.from(new Set(channels.map((item) => {
        const raw = (item.genre || "Other").split("|")[0].trim()
        return raw ? raw.replace(/\\b\\w/g, (letter) => letter.toUpperCase()) : "Other"
    }))).sort((a, b) => a.localeCompare(b))
    const groupedChannels = genreGroups.map((genre) => ({
        genre,
        items: channels.filter((item) => {
            const itemGenre = (item.genre || "Other").split("|")[0].trim().toLowerCase()
            return itemGenre === genre.toLowerCase()
        }),
    })).filter((group) => group.items.length > 0)
    useEffect(() => {
        if (!isFullscreen) return
        const frame = window.requestAnimationFrame(() => {
            document.querySelectorAll<HTMLDivElement>(".radio-shop-carousel").forEach((rail) => {
                const active = rail.querySelector<HTMLElement>(".radio-shop-sleeve.is-current")
                if (active) rail.scrollLeft = active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2
                updateCarouselFocus({ currentTarget: rail } as UIEvent<HTMLDivElement>)
            })
        })
        return () => window.cancelAnimationFrame(frame)
    }, [isFullscreen, channel.id, channels])

    const updateCarouselFocus = (event: UIEvent<HTMLDivElement>) => {
        const track = event.currentTarget
        const center = track.scrollLeft + track.clientWidth / 2
        Array.from(track.children).forEach((child) => {
            const card = child as HTMLElement
            const cardCenter = card.offsetLeft + card.offsetWidth / 2
            card.dataset.center = String(Math.abs(center - cardCenter) < card.offsetWidth * 0.52)
        })
    }
    const openShop = () => { setIsFullscreen(true); setGenreFilter("All") }
    const renderMiniShelf = () => (
        <div className="radio-mini-shelf" aria-label="Browse SomaFM stations">
            <div className="radio-mini-shelf-row">
                {channels.slice(0, 5).map((item) => (
                    <button key={item.id} type="button" onClick={() => selectChannel(item)}
                        title={item.title} aria-label={"Play " + item.title}
                        className={"radio-mini-record " + (item.id === channel.id ? "is-current" : "")}>
                        <img src={item.image || item.largeimage} alt="" loading="lazy" />
                    </button>
                ))}
                <button type="button" onClick={openShop} className="radio-mini-browse" aria-label="Browse all stations">＋</button>
            </div>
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
                <>
                    <div className="radio-shop-mobile fixed inset-x-0 bottom-0 z-50 sm:hidden">
                        <div className={"radio-shop-mobile-inner " + (isMobileOpen ? "is-open" : "")}>
                            <button type="button" onClick={() => setIsMobileOpen((open) => !open)} className="radio-shop-grabber" aria-label="Toggle radio shop">
                                <span />
                            </button>
                            <div className="radio-mini-shop">
                                <div className="radio-shop-vines radio-shop-vines-left" />
                                <div className="radio-shop-vines radio-shop-vines-right" />
                            <div className="radio-mini-foliage" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
                                <div className="radio-mini-foliage" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
                                <div className="radio-mini-topline">
                                    <span><Leaf size={11}/> SOMAFM LISTENING CORNER</span>
                                    <button type="button" onClick={openShop} aria-label="Open record shop"><Maximize2 size={15}/></button>
                                </div>
                                <div className="radio-mini-now">
                                    <div className="radio-mini-cover"><img src={channel.largeimage || channel.image} alt={channel.title}/></div>
                                    <div className="min-w-0 flex-1">
                                        <span className="radio-mini-eyebrow">NOW PLAYING</span>
                                        <strong>{channel.title}</strong>
                                        <small>{track.title}</small>
                                    </div>
                                    <div className="radio-mini-volume"><Volume2 size={13}/><input type="range" min="0" max="100" value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))} aria-label="Volume"/></div>
                                <button type="button" onClick={togglePlayback} disabled={isLoading} className="radio-mini-play" aria-label={isPlaying ? "Pause" : "Play"}>
                                        {isLoading ? <span className="radio-shop-spinner"/> : isPlaying ? <Pause size={17}/> : <Play size={17}/>}
                                    </button>
                                </div>
                                {renderMiniShelf()}
                                {error && <p className="radio-player-error mt-2 text-center text-xs">{error}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="radio-mini-shop-desktop fixed bottom-5 left-1/2 z-50 hidden w-[min(94vw,720px)] -translate-x-1/2 sm:block">
                        <div className="radio-mini-shop">
                            <div className="radio-shop-vines radio-shop-vines-left" />
                            <div className="radio-shop-vines radio-shop-vines-right" />
                            <div className="radio-mini-topline">
                                <span><Leaf size={11}/> SOMAFM LISTENING CORNER</span>
                                <button type="button" onClick={openShop} aria-label="Open record shop"><Maximize2 size={15}/></button>
                            </div>
                            <div className="radio-mini-now">
                                <div className="radio-mini-cover"><img src={channel.largeimage || channel.image} alt={channel.title}/></div>
                                <div className="min-w-0 flex-1">
                                    <span className="radio-mini-eyebrow">NOW PLAYING</span>
                                    <strong>{channel.title}</strong>
                                    <small>{track.title} · {track.artist}</small>
                                </div>
                                {renderEqualizer()}
                                    <div className="radio-mini-volume"><Volume2 size={13}/><input type="range" min="0" max="100" value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))} aria-label="Volume"/></div>
                                <button type="button" onClick={togglePlayback} disabled={isLoading} className="radio-mini-play" aria-label={isPlaying ? "Pause" : "Play"}>
                                    {isLoading ? <span className="radio-shop-spinner"/> : isPlaying ? <Pause size={17}/> : <Play size={17}/>}
                                </button>
                            </div>
                            {renderMiniShelf()}
                            {error && <p className="radio-player-error mt-2 text-center text-xs">{error}</p>}
                        </div>
                    </div>
                </>
            )}


            {isFullscreen && (
                <div className="radio-record-shop fixed inset-0 z-[200] flex min-h-svh flex-col overflow-y-auto">
                    <div className="radio-shop-canopy" />
                    <header className="radio-shop-header relative z-20 flex items-center justify-between px-5 py-4 sm:px-9 sm:py-6">
                        <div className="radio-shop-sign">
                            <span className="radio-shop-sign-small">SomaFM</span>
                            <strong>MUSIC CORNER</strong>
                            <span className="radio-shop-sign-bottom">VINYL · SOUND · GOOD VIBES</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="radio-shop-open-sign">OPEN 24/7</span>
                            <button type="button" onClick={() => setIsFullscreen(false)} aria-label="Close record shop" className="radio-shop-close"><X size={19}/></button>
                        </div>
                    </header>

                    <main className="radio-shop-content relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pb-8 sm:px-8">
                        <section className="radio-shop-counter">
                            <div className="radio-shop-turntable-area">
                                <div className="radio-shop-turntable">
                                    <div className="radio-shop-platter">
                                        <div className="radio-shop-record" data-playing={isPlaying}>
                                            <div className="radio-shop-record-grooves"/>
                                            <img src={channel.xlimage || channel.largeimage || channel.image} alt={channel.title + " artwork"}/>
                                            <span/>
                                        </div>
                                    </div>
                                    <div className="radio-shop-tonearm" data-playing={isPlaying}><i/><b/><em/></div>
                                </div>
                                <div className="radio-shop-turntable-caption">NOW SPINNING · {channel.title}</div>
                            </div>
                            <div className="radio-shop-now-playing">
                                <span className="radio-shop-section-label">NOW PLAYING</span>
                                <div className="radio-shop-track">
                                    <img src={channel.largeimage || channel.image} alt={channel.title}/>
                                    <div className="min-w-0">
                                        <h1>{channel.title}</h1>
                                        <p>{track.title}</p>
                                        <small>{track.artist} · SomaFM live stream</small>
                                    </div>
                                </div>
                                <div className="radio-shop-controls">
                                    <button type="button" onClick={togglePlayback} disabled={isLoading} className="radio-shop-main-play" aria-label={isPlaying ? "Pause" : "Play"}>
                                        {isLoading ? <span className="radio-shop-spinner"/> : isPlaying ? <Pause size={20}/> : <Play size={20}/>}
                                    </button>
                                    <div className="radio-shop-eq">{renderEqualizer()}</div>
                                    <div className="radio-shop-volume">
                                        <Volume2 size={14}/>
                                        <input type="range" min="0" max="100" value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))} aria-label="Volume"/>
                                    </div>
                                </div>
                                {error && <p className="radio-player-error mt-3 rounded px-2 py-1 text-xs">{error}</p>}
                            </div>
                        </section>

                        <section className="radio-shop-browse">
                            <div className="radio-shop-shelf-heading">
                                <div><span className="radio-shop-section-label">THE COLLECTION</span><h2>Browse the records</h2></div>
                                <span className="radio-shop-count">{channels.length} STATIONS · {genreGroups.length} SHELVES</span>
                            </div>
                            <div className="radio-shop-genre-shelves">
                                {groupedChannels.map((group) => (
                                    <section className="radio-shop-genre-row" key={group.genre}>
                                        <div className="radio-shop-genre-heading">
                                            <h3>{group.genre}</h3>
                                            <span>{String(group.items.length).padStart(2, "0")} RECORDS</span>
                                        </div>
                                        <div className="radio-shop-wood-shelf">
                                            <div className="radio-shop-carousel" onScroll={updateCarouselFocus} onLoad={updateCarouselFocus}>
                                                {group.items.map((item) => (
                                                    <button key={item.id} type="button" onClick={(event) => { const card = event.currentTarget; const rail = card.parentElement; rail?.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2, behavior: "smooth" }); selectChannel(item) }} data-center={item.id === channel.id ? "true" : "false"} className={"radio-shop-sleeve " + (item.id === channel.id ? "is-current" : "")} aria-pressed={item.id === channel.id}>
                                                        <span className="radio-shop-sleeve-art"><img src={item.xlimage || item.largeimage || item.image} alt="" loading="lazy"/><i/></span>
                                                        <span className="radio-shop-sleeve-title">{item.title}</span>
                                                        <span className="radio-shop-sleeve-genre">{item.description || group.genre}</span>
                                                        {item.id === channel.id && <span className="radio-shop-playing-tag">NOW PLAYING</span>}
                                                    </button>
                                                ))}
                                            </div>
                                            <div className="radio-shop-shelf-front"/>
                                        </div>
                                    </section>
                                ))}
                            </div>
                            <p className="radio-shop-hint">SCROLL SIDEWAYS TO BROWSE · PICK A RECORD TO TUNE IN</p>
                        </section>
                    </main>
                    <footer className="radio-shop-footer relative z-10 flex items-center justify-between px-5 py-4 sm:px-9">
                        <span>GOOD MUSIC, SLOW DAYS.</span>
                        <a href={"https://somafm.com/" + channel.id + "/"} target="_blank" rel="noopener noreferrer">CHANNEL INFO ↗</a>
                    </footer>
                </div>
            )}

        </>
    )
}
