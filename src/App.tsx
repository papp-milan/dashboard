import {useRef, useState} from "react"
import {Button} from "@/components/ui/button"
import {Globe} from "@/components/globe/Globe.tsx"
import {RadioPlayer} from "@/components/radio-player/RadioPlayer.tsx"
import {About} from "@/components/about/About.tsx"
import {Bookshelf} from "@/components/bookshelf/Bookshelf.tsx"
import {Cafe, type CafeRoom} from "@/components/cafe/Cafe.tsx"
import {CafeFront} from "@/components/cafe/CafeFront.tsx"
import {Popover, PopoverContent, PopoverTrigger,} from "@/components/ui/popover"
import {ExternalLink} from "lucide-react"
import {cn} from "@/lib/utils"

const QUICK_LINKS_FOLIAGE = [
    ["crown", "leaf-tr"], ["sprig", "leaf-tl"], ["sprig", "leaf-t"], ["bush", "leaf-br"], ["sprig", "leaf-bl"],
]

/* Scene changes fade to black, swap behind it and fade back in. */
const FADE_MS = 160
const HOLD_MS = 50

function afterFrame(ms: number, callback: () => void) {
    requestAnimationFrame(() => window.setTimeout(callback, ms))
}

export default function App() {
    const [room, setRoom] = useState<CafeRoom | "cafe" | null>(null)
    const [lastRoom, setLastRoom] = useState<CafeRoom | null>(null)
    /* The radio can also be opened from the landing page; closing it leads back to where it was opened. */
    const [cameFromCafe, setCameFromCafe] = useState(false)

    const [isBlack, setIsBlack] = useState(false)
    const isChanging = useRef(false)

    const changeRoom = (next: CafeRoom | "cafe" | null) => {
        if (isChanging.current) return
        isChanging.current = true
        setIsBlack(true)
        /* Counted from drawn frames, so a slow device does not show the swap itself. */
        afterFrame(FADE_MS + 20, () => {
            setRoom(next)
            afterFrame(HOLD_MS, () => {
                isChanging.current = false
                setIsBlack(false)
            })
        })
    }

    const enterRoom = (next: CafeRoom) => {
        setLastRoom(next)
        setCameFromCafe(true)
        changeRoom(next)
    }

    return (
        <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background px-6 text-foreground">

            {/* Background GIF */}
            <div
                className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('/backgrounds/1.gif')",
                }}
            />

            <CafeFront onEnter={() => { setLastRoom(null); changeRoom("cafe") }} />

            {/* Top left logo */}
            <a
                href="https://pappmilan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group absolute top-6 right-6 z-10 h-12 w-12 md:left-6 md:h-20 md:w-20"
            >
                <Globe />
            </a>

            {/* Bottom left links */}
            <div className="absolute bottom-6 left-6 z-[100] flex items-center gap-5 pointer-events-auto">

                {/* GitHub */}
                <a
                    href="https://github.com/papp-milan/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Repository"
                    className="group block h-8 w-8 touch-manipulation md:h-12 md:w-12"
                >
                    <img
                        src="/icons/github/github-white.svg"
                        alt=""
                        draggable={false}
                        className="pointer-events-none h-full w-full select-none transition-transform duration-300 group-hover:scale-110"
                    />
                </a>

                {/* Quick Links */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Quick Links öffnen"
                            className="block h-8 w-8 touch-manipulation rounded-full bg-transparent p-0 hover:bg-transparent md:h-12 md:w-12"
                        >
                            <img
                                src="/icons/links/links.svg"
                                alt=""
                                draggable={false}
                                className="pointer-events-none h-full w-full select-none"
                            />
                        </Button>
                    </PopoverTrigger>

                    <PopoverContent
                        side="top"
                        align="start"
                        sideOffset={16}
                        className="radio-mini quick-links z-[110] w-56"
                    >
                        <div className="quick-links-foliage" aria-hidden="true">
                            {QUICK_LINKS_FOLIAGE.map(([sprite, position]) => (
                                <img key={position} src={`/radio/${sprite}.png`} className={position} alt="" />
                            ))}
                        </div>
                        <div className="relative flex flex-col gap-1">
                            <p className="quick-links-title">
                                Quick Links
                            </p>

                            {[
                                { label: "Sandbox", url: "https://sandbox.pappmilan.com" },
                                { label: "Forge", url: "https://forge.pappmilan.com" },
                                { label: "Halyard", url: "https://halyard.pappmilan.com" },
                            ].map((link) => (
                                <a
                                    key={link.label}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="quick-links-item"
                                >
                                    {link.label}
                                    <ExternalLink size={14} />
                                </a>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>
            </div>

            <div className="
                absolute z-10
                hidden sm:grid
                left-[7.4%] top-[47.5%]
                h-[24%] w-[22%]
                grid-cols-2 grid-rows-2
                gap-3 md:gap-4
            ">
                {/* GIF 1 */}
                <div className="
                    relative col-start-1 row-start-1
                    overflow-hidden rounded-sm
                ">
                    <img
                        src='gifs/boxing.gif'
                        alt=""
                        className="
                            h-full w-full object-cover
                            transition-transform duration-500
                            hover:scale-105
                        "
                    />
                </div>

                {/* GIF 2 */}
                <div className="
                    relative col-start-2 row-start-1
                    translate-y-6
                    overflow-hidden rounded-sm
                ">
                    <img
                        src='gifs/coffee.gif'
                        alt=""
                        className="
                            h-full w-full object-cover
                            transition-transform duration-500
                            hover:scale-105
                        "
                    />
                </div>

                {/* GIF 3 */}
                <div className="
                    relative col-start-1 row-start-2
                    translate-x-8 -translate-y-2
                    overflow-hidden rounded-sm
                ">
                    <img
                        src='gifs/dogs.gif'
                        alt=""
                        className="
                            h-full w-full object-cover
                            transition-transform duration-500
                            hover:scale-105
                        "
                    />
                </div>
                {/* GIF 4 */}
                <div className="
                    relative col-start-2 row-start-2
                    translate-x-8 translate-y-4
                    overflow-hidden rounded-sm
                ">
                    <img
                        src='gifs/music.gif'
                        alt=""
                        className="
                            h-full w-full object-cover
                            transition-transform duration-500
                            hover:scale-105
                        "
                    />
                </div>
            </div>

            <RadioPlayer
                isFullscreen={room === "radio"}
                onFullscreenChange={(open) => {
                    if (open) setCameFromCafe(false)
                    changeRoom(open ? "radio" : cameFromCafe ? "cafe" : null)
                }}
            />
            <Cafe open={room === "cafe"} returningFrom={lastRoom} onClose={() => changeRoom(null)} onSelect={enterRoom} />
            <About open={room === "about"} onClose={() => changeRoom("cafe")} />
            <Bookshelf open={room === "bookshelf"} onClose={() => changeRoom("cafe")} />

            <div
                aria-hidden="true"
                className={cn("fixed inset-0 z-[300] bg-black transition-opacity ease-in-out", isBlack ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0")}
                style={{ transitionDuration: `${FADE_MS}ms` }}
            />
        </main>
    )
}
