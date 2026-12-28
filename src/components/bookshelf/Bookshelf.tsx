import { useRef, useState, type CSSProperties } from "react"
import { Dialog } from "radix-ui"
import { Bookmark, Check, Star, X } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Cat, CatProp } from "@/components/cats/Cat"
import { BOOKS, type Book } from "./books"
import "./bookshelf.css"

/* Cover colour and the colour of its bands. */
const COVERS = [
    ["#8c4a45", "#f0dfb4"], ["#3f4f86", "#f0dfb4"], ["#4f8060", "#f0dfb4"], ["#e8bb62", "#8c5a35"], ["#5b4470", "#f0dfb4"],
    ["#b8513b", "#f0dfb4"], ["#2f6b6b", "#f0dfb4"], ["#c7ad82", "#7a492f"], ["#54623c", "#f0dfb4"],
]

const FOLIAGE = [
    ["canopy", "is-canopy-l"], ["canopy", "is-canopy-r"], ["canopy", "is-canopy-cl"], ["canopy", "is-canopy-cr"],
    ["crown", "is-crown-l"], ["crown", "is-crown-c"], ["crown", "is-crown-r"], ["bush", "is-bush-l"], ["bush", "is-bush-r"],
]

/* Size follows from the title and colour from the position, so a book looks the same on every visit
   and never has a neighbour in its own colour. */
function getLook(book: Book) {
    let hash = 7
    for (const char of book.title) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
    const [cover, band] = COVERS[BOOKS.indexOf(book) * 4 % COVERS.length]
    return { "--cover": cover, "--band": band, "--w": 11 + (hash >>> 8) % 7, "--h": 40 + (hash >>> 12) % 13 } as CSSProperties
}

function OpenBook({ book }: { book: Book }) {
    return (
        <div className="book-spread" style={getLook(book)}>
            <div className="book-page book-page-right">
                <Dialog.Description>{book.description}</Dialog.Description>
            </div>
            <div className="book-leaf">
                <div className="book-page book-page-left">
                    <Dialog.Title>{book.title}</Dialog.Title>
                    <p className="book-author">{book.author}</p>
                    <div className="book-rating" role="img" aria-label={`Rated ${book.rating} out of 5`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <span key={star}>
                                <Star size={20} fill={star <= book.rating ? "currentColor" : "none"} />
                                {star - .5 === book.rating && <Star className="book-half-star" size={20} fill="currentColor" />}
                            </span>
                        ))}
                    </div>
                    <p className="book-status">
                        {book.finished ? <Check size={18} /> : <Bookmark size={18} />}
                        {book.finished ? "Finished" : "Not finished yet"}
                    </p>
                </div>
                <div className="book-cover" aria-hidden="true"><span>{book.title}</span></div>
            </div>
            <Dialog.Close aria-label="Close book" className="book-close"><X size={22} /></Dialog.Close>
        </div>
    )
}

/* Shares the shop scene styles (.radio-shop-*) with the radio. */
export function Bookshelf({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [book, setBook] = useState<Book | null>(null)
    const openedFrom = useRef<HTMLElement | null>(null)
    const isReturning = useRef(false)

    return (
        <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose() }}>
            <Dialog.Portal>
                <Dialog.Content className="radio-shop bookshelf-shop" aria-describedby={undefined}>
                    <div className="radio-shop-scene">
                        <div className="radio-shop-posts" aria-hidden="true" />
                        <div className="radio-shop-lights" aria-hidden="true" />

                        <header className="radio-shop-header">
                            <div className="radio-sign">
                                <Dialog.Title asChild><strong>BOOKSHELF</strong></Dialog.Title>
                                <span>– WHAT I'VE READ –</span>
                            </div>
                            <Dialog.Close autoFocus aria-label="Back to the café" className="radio-shop-close"><X size={28} /></Dialog.Close>
                        </header>

                        <main className="bookshelf-stage">
                            <div className="bookshelf-case">
                                <img className="bookshelf-cat radio-cat" src="/radio/cat.png" alt="" />
                                <div className="bookshelf-pets" aria-hidden="true">
                                    <CatProp name="tree" width={54} />
                                    <Cat pose="sit" coat="white" />
                                    <CatProp name="yarn" width={20} />
                                    <Cat pose="sit" coat="black" />
                                    <CatProp name="food-bowl" width={22} />
                                    <CatProp name="mouse" width={20} />
                                </div>
                                <TooltipProvider>
                                    <ul>
                                        {BOOKS.map((item) => (
                                            <li key={item.title}>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className="book-spine"
                                                            style={getLook(item)}
                                                            data-finished={item.finished}
                                                            aria-label={item.title}
                                                            /* Focus returning from a closed book should not pop the tooltip up. */
                                                            onFocus={(event) => { if (isReturning.current) event.preventDefault() }}
                                                            onClick={(event) => { openedFrom.current = event.currentTarget; setBook(item) }}
                                                        />
                                                    </TooltipTrigger>
                                                    <TooltipContent sideOffset={10} className="z-[205] text-sm">{item.title}</TooltipContent>
                                                </Tooltip>
                                            </li>
                                        ))}
                                    </ul>
                                </TooltipProvider>
                            </div>
                        </main>
                        <div className="bookshelf-floor" aria-hidden="true" />

                        <div className="radio-shop-foliage" aria-hidden="true">
                            {FOLIAGE.map(([name, className]) => (
                                <img key={className} className={className} src={`/radio/${name}.png`} alt="" />
                            ))}
                        </div>
                    </div>

                    <Dialog.Root open={book !== null} onOpenChange={(next) => { if (!next) setBook(null) }}>
                        <Dialog.Portal>
                            <Dialog.Overlay className="book-overlay" />
                            <Dialog.Content
                                className="book-dialog"
                                onCloseAutoFocus={(event) => {
                                    event.preventDefault()
                                    isReturning.current = true
                                    openedFrom.current?.focus()
                                    isReturning.current = false
                                }}
                            >
                                {book && <OpenBook book={book} />}
                            </Dialog.Content>
                        </Dialog.Portal>
                    </Dialog.Root>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
