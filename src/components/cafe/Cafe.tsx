import type { CSSProperties } from "react"
import { Dialog } from "radix-ui"
import { X } from "lucide-react"
import { Cat, CatProp } from "@/components/cats/Cat"
import { WindowView } from "@/components/window-view/WindowView"
import { SnowGlobe } from "@/components/snow-globe/SnowGlobe"
import { CAFE_NAME } from "./name"
import "./cafe.css"

export type CafeRoom = "bookshelf" | "about" | "radio"

/* Widths in art pixels. */
const OBJECTS: { room: CafeRoom; label: string; src: string; width: number }[] = [
    { room: "bookshelf", label: "Bookshelf", src: "bookcase", width: 104 },
    { room: "about", label: "About", src: "i-statue", width: 42 },
    { room: "radio", label: "Radio", src: "record-player", width: 104 },
]

const BAR_PROPS: [string, number][] = [["coffee-bag", 17], ["espresso-machine", 36], ["grinder", 16], ["mug", 18]]

const FOLIAGE = [
    ["canopy", "is-canopy-l"], ["canopy", "is-canopy-r"], ["canopy", "is-canopy-cl"], ["canopy", "is-canopy-cr"],
    ["crown", "is-crown-l"], ["crown", "is-crown-c"], ["crown", "is-crown-r"], ["bush", "is-bush-l"], ["bush", "is-bush-r"],
]

interface CafeProps {
    open: boolean
    returningFrom: CafeRoom | null
    onClose: () => void
    onSelect: (room: CafeRoom) => void
}

/* The room behind the café door. Shares the shop scene styles (.radio-shop-*) with the radio. */
export function Cafe({ open, returningFrom, onClose, onSelect }: CafeProps) {
    return (
        <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose() }}>
            <Dialog.Portal>
                <Dialog.Content
                    className="radio-shop cafe-shop"
                    aria-describedby={undefined}
                    onOpenAutoFocus={(event) => {
                        const object = document.querySelector<HTMLElement>(`[data-room="${returningFrom}"]`)
                        if (!object) return
                        event.preventDefault()
                        object.focus()
                    }}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault()
                        /* Another room may have opened instead of the street. */
                        if (!document.querySelector("[role=dialog]")) document.querySelector<HTMLElement>(".cafe-door")?.focus()
                    }}
                >
                    <div className="radio-shop-scene">
                        <div className="radio-shop-posts" aria-hidden="true" />
                        <div className="radio-shop-lights" aria-hidden="true" />

                        <header className="radio-shop-header">
                            <div className="radio-sign">
                                <Dialog.Title asChild><strong>{CAFE_NAME.toUpperCase()}</strong></Dialog.Title>
                                <span>– HAVE A LOOK AROUND –</span>
                            </div>
                            <Dialog.Close aria-label="Leave café" className="radio-shop-close"><X size={28} /></Dialog.Close>
                        </header>

                        <main className="cafe-stage">
                            <div className="cafe-wall">
                                <div className="cafe-climbing" aria-hidden="true">
                                    <CatProp name="climbing-wall" width={104} />
                                    <Cat pose="sit" coat="siamese" className="is-top" />
                                    <Cat pose="sit" coat="calico" className="is-low" />
                                </div>
                                <CatProp name="portrait" width={60} className="cafe-portrait" alt="Framed pixel portrait of Chilli, an orange and white cat, next to a potted plant" />
                            </div>
                            <div className="cafe-bar" aria-hidden="true">
                                {BAR_PROPS.map(([src, width]) => (
                                    <img key={src} src={`/about/${src}.png`} alt="" style={{ "--w": width } as CSSProperties} />
                                ))}
                            </div>
                            <div className="cafe-tree" aria-hidden="true">
                                <CatProp name="tree" width={54} />
                                <CatProp name="sleep-grey" width={38} className="radio-cat" />
                            </div>
                            {OBJECTS.map(({ room, label, src, width }) => (
                                <div key={room} className="cafe-spot">
                                    {room === "bookshelf" && <SnowGlobe />}
                                    {room === "radio" && <WindowView className="cafe-window" />}
                                    <button type="button" data-room={room} className="cafe-object" onClick={() => onSelect(room)} aria-label={label}>
                                        <img src={`/cafe/${src}.png`} alt="" style={{ "--w": width } as CSSProperties} />
                                        <span className="cafe-label">{label}</span>
                                    </button>
                                </div>
                            ))}
                        </main>
                        <div className="cafe-floor" aria-hidden="true" />
                        <div className="cafe-pets" aria-hidden="true">
                            <CatProp name="food-bowl" width={22} />
                            <CatProp name="water-bowl" width={22} />
                            <Cat pose="play" coat="tuxedo" />
                            <CatProp name="yarn" width={20} />
                            <CatProp name="mouse" width={20} />
                            <CatProp name="ball" width={9} />
                            <div className="cafe-stroll"><Cat pose="walk" coat="ginger" /></div>
                        </div>

                        <div className="radio-shop-foliage" aria-hidden="true">
                            {FOLIAGE.map(([name, className]) => (
                                <img key={className} className={className} src={`/radio/${name}.png`} alt="" />
                            ))}
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
