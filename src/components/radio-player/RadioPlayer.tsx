import { useCallback, useEffect, useRef, useState } from "react"
import { Play, Pause, Volume2, VolumeX, ExternalLink, Maximize2, Minimize2, ChevronDown, Disc3, X } from "lucide-react"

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
    const [isChannelMenuOpen, setIsChannelMenuOpen] = useState(false)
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
                setIsChannelMenuOpen(false)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [isFullscreen])

    const selectChannel = (next: Channel) => {
        setIsChannelMenuOpen(false)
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

    const renderPlayButton = (mobile = false) => (
        <button type="button" onClick={togglePlayback} disabled={isLoading} aria-label={isPlaying ? "Pause" : "Play"}
            className={mobile ? "radio-player-mobile-button flex h-12 w-12 shrink-0 items-center justify-center rounded-full" : "radio-player-desktop-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full"}>
            {isLoading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" /> : isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
        </button>
    )

    const renderEqualizer = (mobile = false) => (
        <div className="radio-equalizer min-w-0" aria-label="Audio visualizer">
            {Array.from({ length: BAR_COUNT }, (_, index) => (
                <div key={index} ref={(element) => { (mobile ? mobileBars : desktopBars).current[index] = element }} className="radio-equalizer-bar" />
            ))}
        </div>
    )

    const renderChannelPicker = () => (
        <div className="radio-channel-picker">
            <button type="button" onClick={() => setIsChannelMenuOpen((open) => !open)} aria-expanded={isChannelMenuOpen}
                className="radio-channel-trigger flex min-w-0 items-center gap-3 rounded-xl px-3 py-2 text-left">
                <img src={channel.image || channel.largeimage} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover" />
                <span className="min-w-0 flex-1">
                    <span className="block text-[9px] uppercase tracking-[0.2em] opacity-55">Station</span>
                    <span className="block truncate text-sm font-medium">{channel.title}</span>
                </span>
                <ChevronDown className={"h-4 w-4 shrink-0 opacity-60 transition-transform " + (isChannelMenuOpen ? "rotate-180" : "")} />
            </button>
            {isChannelMenuOpen && (
                <div className="radio-channel-menu" role="listbox" aria-label="SomaFM channels">
                    <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                        <span className="text-[10px] uppercase tracking-[0.2em] opacity-55">Choose a channel</span>
                        <button type="button" onClick={() => setIsChannelMenuOpen(false)} aria-label="Close channel list" className="p-1 opacity-60"><X className="h-4 w-4" /></button>
                    </div>
                    <div className="max-h-[min(48vh,360px)] overflow-y-auto p-2">
                        {channels.map((item) => (
                            <button key={item.id} type="button" role="option" aria-selected={item.id === channel.id} onClick={() => selectChannel(item)}
                                className={"flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left " + (item.id === channel.id ? "bg-white/10" : "hover:bg-white/[0.06]")}>
                                <img src={item.image || item.largeimage} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-md object-cover" />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm">{item.title}</span>
                                    <span className="block truncate text-[10px] capitalize opacity-50">{item.genre?.replaceAll("|", " · ") || "SomaFM"}</span>
                                </span>
                                {item.id === channel.id && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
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
                    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 sm:hidden">
                        <div className={"pointer-events-auto relative mx-auto w-full max-w-[480px] transition-transform duration-500 " + (isMobileOpen ? "translate-y-0" : "translate-y-[calc(100%-30px)]")}>
                            <div className="flex h-[30px] w-full justify-center">
                                <button type="button" onClick={() => setIsMobileOpen((open) => !open)} aria-label="Radio-Player öffnen oder schließen" className="radio-player-grabber flex h-[30px] w-1/5 min-w-[64px] items-center justify-center rounded-t-2xl">
                                    <span className="radio-player-grabber-line h-1.5 w-12 rounded-full" />
                                </button>
                            </div>
                            <div className={"radio-player-shell rounded-t-3xl border-b" + (isChannelMenuOpen ? " radio-player-shell-menu-open" : "")}>
                                <div className="radio-player-reflection" /><div className="radio-player-glow" />
                                <div className="relative flex flex-col items-center gap-4 px-5 pb-5 pt-4">
                                    <div className="flex w-full items-center gap-2">
                                        {renderChannelPicker()}
                                        <button type="button" onClick={() => setIsFullscreen(true)} aria-label="Turntable fullscreen" className="radio-player-control flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10"><Maximize2 className="h-4 w-4" /></button>
                                    </div>
                                    <div className="w-full text-center">
                                        <h3 className="radio-player-title truncate font-serif text-lg font-medium">{track.title}</h3>
                                        <p className="radio-player-artist mt-1 truncate text-xs">{track.artist}</p>
                                    </div>
                                    <div className="flex w-full items-center gap-4">{renderEqualizer(true)}{renderPlayButton(true)}</div>
                                    {error && <div className="radio-player-error w-full border-t px-2 py-2 text-center text-xs">{error}</div>}
                                    <div className="radio-player-footer flex w-full items-center justify-center border-t pt-3">
                                        <a href={"https://somafm.com/" + channel.id + "/"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] tracking-[0.18em]">POWERED BY <span className="radio-player-footer-brand">SOMAFM</span><ExternalLink className="h-2.5 w-2.5" /></a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="fixed bottom-5 left-1/2 z-50 hidden w-[min(96vw,860px)] -translate-x-1/2 sm:block">
                        <div className={"radio-player-shell rounded-2xl" + (isChannelMenuOpen ? " radio-player-shell-menu-open" : "")}>
                            <div className="radio-player-reflection" /><div className="radio-player-glow" />
                            <div className="relative flex items-center gap-4 px-5 py-3">
                                {renderChannelPicker()}
                                <div className="min-w-0 flex-1">
                                    <h3 className="radio-player-title truncate font-serif text-base font-medium">{track.title}</h3>
                                    <p className="radio-player-artist mt-1 truncate text-xs">{track.artist}</p>
                                </div>
                                {renderEqualizer()}{renderPlayButton()}
                                <div className="radio-player-divider flex shrink-0 items-center gap-2 border-l pl-3">
                                    <button type="button" onClick={() => handleVolumeChange(volume === 0 ? 65 : 0)} aria-label={volume === 0 ? "Unmute" : "Mute"} className="radio-player-control"><Volume2 className="h-4 w-4" /></button>
                                    <input type="range" min="0" max="100" value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))} aria-label="Volume" className="radio-volume-slider w-16" />
                                </div>
                                <button type="button" onClick={() => setIsFullscreen(true)} aria-label="Open turntable" className="radio-player-divider radio-player-control border-l pl-4"><Maximize2 className="h-4 w-4" /></button>
                            </div>
                            {error && <div className="radio-player-error border-t px-4 py-2 text-center text-xs">{error}</div>}
                            <div className="radio-player-footer flex items-center justify-center border-t bg-black/[0.08] px-4 py-2">
                                <a href={"https://somafm.com/" + channel.id + "/"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] tracking-[0.18em]">Powered by <span className="radio-player-footer-brand">SomaFM</span><ExternalLink className="h-2.5 w-2.5" /></a>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isFullscreen && (
                <div className="radio-turntable-overlay fixed inset-0 z-[200] flex min-h-svh flex-col overflow-y-auto">
                    <header className="relative z-20 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
                        <div className="flex items-center gap-3"><Disc3 className="h-5 w-5 opacity-70" /><span className="text-xs uppercase tracking-[0.24em]">SomaFM / Turntable</span></div>
                        <button type="button" onClick={() => { setIsFullscreen(false); setIsChannelMenuOpen(false) }} aria-label="Exit fullscreen" className="radio-turntable-icon-button flex h-10 w-10 items-center justify-center rounded-full"><Minimize2 className="h-4 w-4" /></button>
                    </header>
                    <main className="relative flex flex-1 flex-col items-center justify-center px-5 pb-8 pt-2">
                        <div className="mb-5 w-full max-w-md text-center sm:mb-7">
                            <p className="mb-2 text-[9px] uppercase tracking-[0.3em] opacity-45">Now broadcasting</p>
                            <h1 className="radio-turntable-title truncate font-serif text-2xl font-medium sm:text-3xl">{channel.title}</h1>
                            <p className="mt-2 truncate text-xs opacity-55">{track.title} — {track.artist}</p>
                        </div>
                        <div className="radio-turntable-deck relative flex w-full items-center justify-center">
                            <div className="radio-turntable-vinyl" data-playing={isPlaying}>
                                <div className="radio-vinyl-grooves" />
                                <div className="radio-vinyl-label"><img src={channel.xlimage || channel.largeimage || channel.image} alt={channel.title + " channel artwork"} /></div>
                                <div className="radio-vinyl-spindle" />
                            </div>
                            <div className="radio-turntable-tonearm" data-playing={isPlaying}>
                                <div className="radio-tonearm-base" /><div className="radio-tonearm-stick" /><div className="radio-tonearm-head" />
                            </div>
                        </div>
                        <div className="mt-6 flex w-full max-w-md flex-col items-center gap-5 sm:mt-8">
                            <div className="flex w-full items-center justify-center gap-5">
                                <button type="button" onClick={() => setIsChannelMenuOpen((open) => !open)} className="radio-turntable-secondary flex min-w-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs">
                                    <span className="max-w-[42vw] truncate">{channel.title}</span><ChevronDown className={"h-3.5 w-3.5 transition-transform " + (isChannelMenuOpen ? "rotate-180" : "")} />
                                </button>
                                <button type="button" onClick={togglePlayback} disabled={isLoading} aria-label={isPlaying ? "Pause" : "Play"} className="radio-turntable-play flex h-14 w-14 shrink-0 items-center justify-center rounded-full">
                                    {isLoading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-current/30 border-t-current" /> : isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
                                </button>
                                <button type="button" onClick={() => handleVolumeChange(volume === 0 ? 65 : 0)} aria-label={volume === 0 ? "Unmute" : "Mute"} className="radio-turntable-secondary flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                                    {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                </button>
                            </div>
                            <div className="flex w-full items-center gap-3">
                                <span className="text-[9px] uppercase tracking-[0.2em] opacity-45">Volume</span>
                                <input type="range" min="0" max="100" value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))} aria-label="Volume" className="radio-volume-slider flex-1" />
                                <span className="w-8 text-right text-[10px] tabular-nums opacity-50">{volume}%</span>
                            </div>
                            {error && <p className="radio-player-error w-full rounded-lg px-3 py-2 text-center text-xs">{error}</p>}
                        </div>
                        {isChannelMenuOpen && (
                            <div className="radio-turntable-station-panel absolute bottom-4 left-4 right-4 z-30 mx-auto max-w-lg overflow-hidden rounded-2xl sm:bottom-8">
                                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                                    <span className="text-[10px] uppercase tracking-[0.2em] opacity-55">Select station</span>
                                    <button type="button" onClick={() => setIsChannelMenuOpen(false)} aria-label="Close station list" className="p-1 opacity-60"><X className="h-4 w-4" /></button>
                                </div>
                                <div className="grid max-h-[34svh] grid-cols-1 gap-1 overflow-y-auto p-2 sm:grid-cols-2">
                                    {channels.map((item) => (
                                        <button key={item.id} type="button" onClick={() => selectChannel(item)} className={"flex min-w-0 items-center gap-3 rounded-xl p-2 text-left " + (item.id === channel.id ? "bg-white/10" : "hover:bg-white/[0.06]")}>
                                            <img src={item.image || item.largeimage} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                                            <span className="min-w-0 flex-1"><span className="block truncate text-xs">{item.title}</span><span className="mt-1 block truncate text-[9px] capitalize opacity-45">{item.genre?.replaceAll("|", " · ") || "SomaFM"}</span></span>
                                            {item.id === channel.id && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </main>
                    <footer className="relative z-10 flex items-center justify-between px-5 py-4 text-[9px] uppercase tracking-[0.2em] opacity-45 sm:px-8">
                        <span>Direct stream · SomaFM</span><a href={"https://somafm.com/" + channel.id + "/"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">Channel info <ExternalLink className="h-3 w-3" /></a>
                    </footer>
                </div>
            )}
        </>
    )
}
