import type { CSSProperties } from "react"
import { Dialog } from "radix-ui"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GrandfatherClock } from "./GrandfatherClock"
import "./about.css"

const STACK = [
    ["Frontend", "React 19.3", "TypeScript 5.8, built with Vite 6.4"],
    ["Styling", "Tailwind CSS 4.3", "Plus custom CSS for the pixel scenes"],
    ["Components", "shadcn/ui", "Radix UI primitives, CVA, tailwind-merge"],
    ["Icons", "Lucide", "Custom SVGs for the corner buttons"],
    ["Fonts", "Lora & Jersey 10", "Serif for the dashboard, pixel for signs"],
    ["3D globe", "Three.js", "Rendered through React Three Fiber"],
    ["Backend", "None", "A static site, no server or database"],
    ["Radio", "SomaFM API", "Streams and track info, Web Audio visualizer"],
    ["Hosting", "GitHub Pages", "Built and deployed by GitHub Actions"],
]

const PALETTES = [
    {
        title: "Palette: Espresso & Cream",
        colors: [
            ["Espresso", "#211D1A"], ["Surface", "#2D2722"], ["Elevated", "#39312A"], ["Border", "#493E35"], ["Muted", "#B7A99A"],
            ["Cream", "#E8C49F"], ["Light", "#F0E8DC"], ["Terracotta", "#D98250"], ["Clay red", "#C66B5D"],
        ],
    },
    {
        title: "Radio wood",
        colors: [["Ink", "#2C1A16"], ["Dark wood", "#4A2B20"], ["Wood", "#7A492F"], ["Highlight", "#B0754A"], ["Sign cream", "#F3D3A0"]],
    },
]

const FOLIAGE = [
    ["canopy", "is-canopy-l"], ["canopy", "is-canopy-r"], ["canopy", "is-canopy-cl"], ["canopy", "is-canopy-cr"],
    ["crown", "is-crown-l"], ["crown", "is-crown-c"], ["crown", "is-crown-r"],
    ["crown", "is-side-l"], ["crown", "is-side-r"], ["bush", "is-bush-l"], ["bush", "is-bush-r"],
]

/* Props on the counter, in art pixels: x from the screen centre, y above the counter top, width. */
const PROPS: { src: string; x: number; y: number; w: number; flip?: boolean; className?: string }[] = [
    { src: "radio/crown", x: -165, y: -34, w: 81 },
    { src: "radio/crown", x: 8, y: -34, w: 81, flip: true },
    { src: "radio/crown", x: 80, y: -35, w: 81 },
    { src: "radio/pot", x: -200, y: 0, w: 26 },
    { src: "radio/crown", x: -207, y: 20, w: 40 },
    { src: "about/books-left", x: -162, y: 0, w: 31 },
    { src: "about/cup", x: -127, y: 0, w: 11 },
    { src: "radio/goldrecord", x: -112, y: 0, w: 24 },
    { src: "about/tall-plant", x: -91, y: 0, w: 38, className: "is-roomy" },
    { src: "radio/pot", x: -85, y: 0, w: 26, className: "is-compact" },
    { src: "radio/sprig", x: -83, y: 20, w: 23, className: "is-compact" },
    { src: "about/speaker", x: -53, y: 0, w: 17 },
    { src: "about/radio", x: -33, y: 0, w: 26 },
    { src: "about/speaker", x: -4, y: 0, w: 17 },
    { src: "about/books-middle", x: 19, y: 0, w: 44 },
    { src: "radio/poster", x: 69, y: 0, w: 19 },
    { src: "about/books-right", x: 93, y: 0, w: 29 },
    { src: "about/mug", x: 125, y: 0, w: 18 },
    { src: "about/espresso-machine", x: 146, y: 0, w: 36 },
    { src: "about/grinder", x: 185, y: 0, w: 16 },
    { src: "about/coffee-bag", x: 204, y: 0, w: 17 },
]

/* Shares the shop scene styles (.radio-shop-*) with the fullscreen radio. */
export function About() {
    return (
        <Dialog.Root>
            <Dialog.Trigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="About"
                    className="absolute right-6 bottom-6 z-[100] block h-8 w-8 touch-manipulation rounded-full bg-transparent p-0 after:absolute after:-inset-1.5 hover:bg-transparent md:h-12 md:w-12"
                >
                    <img src="/icons/about/about.svg" alt="" draggable={false} className="pointer-events-none h-full w-full select-none" />
                </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Content className="radio-shop about-shop" aria-describedby={undefined}>
                    <div className="radio-shop-scene">
                        <div className="radio-shop-posts" aria-hidden="true" />
                        <div className="radio-shop-lights" aria-hidden="true" />

                        <header className="radio-shop-header">
                            <div className="radio-sign">
                                <Dialog.Title asChild><strong>ABOUT</strong></Dialog.Title>
                                <span>– HOW IT'S BUILT –</span>
                            </div>
                            <a href="https://github.com/papp-milan/dashboard" target="_blank" rel="noopener noreferrer" className="radio-sign radio-sign-open">SOURCE</a>
                            <Dialog.Close autoFocus aria-label="Close about" className="radio-shop-close"><X size={28} /></Dialog.Close>
                        </header>

                        <img className="about-lantern radio-lantern" src="/radio/lantern.png" alt="" />
                        <img className="about-gloves" src="/about/gloves.png" alt="" />

                        <main className="about-stage">
                            <section className="radio-board about-board" aria-label="Tech stack">
                                <img className="about-cat radio-cat" src="/radio/cat.png" alt="" />
                                {STACK.map(([area, name, detail]) => (
                                    <div key={area}>
                                        <h2>{area}</h2>
                                        <p>{name}</p>
                                        <small>{detail}</small>
                                    </div>
                                ))}
                            </section>
                            <GrandfatherClock />
                            <div className="about-props" aria-hidden="true">
                                {PROPS.map(({ src, x, y, w, flip, className }) => (
                                    <img key={src + x} className={className} src={"/" + src + ".png"} alt=""
                                        style={{ "--x": x, "--y": y, "--w": w, transform: flip ? "scaleX(-1)" : undefined } as CSSProperties} />
                                ))}
                            </div>
                        </main>

                        <section className="radio-counter" aria-label="Colour palette">
                            <div className="about-palettes">
                                {PALETTES.map(({ title, colors }) => (
                                    <div key={title} style={{ "--count": colors.length } as CSSProperties}>
                                        <h2>{title}</h2>
                                        <ul className="radio-shelf">
                                            {colors.map(([name, hex]) => (
                                                <li key={hex}>
                                                    <span style={{ background: hex }} />
                                                    {name}
                                                    <small>{hex}</small>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                            <div className="radio-cabinet about-bookshelf" aria-hidden="true" />
                        </section>

                        <div className="radio-shop-foliage" aria-hidden="true">
                            {FOLIAGE.map(([name, className]) => (
                                <img key={className} className={className} src={"/radio/" + name + ".png"} alt="" />
                            ))}
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
