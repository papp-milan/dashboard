import { useRef, useState, type CSSProperties } from "react"
import { Dialog } from "radix-ui"
import { Bookmark, BookOpen, Check, Star, X } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Cat, CatProp } from "@/components/cats/Cat"
import { BOOKS, type Book, type ReadingStatus } from "./books"
import "./bookshelf.css"

const FOLIAGE = [
    ["canopy", "is-canopy-l"], ["canopy", "is-canopy-r"], ["canopy", "is-canopy-cl"], ["canopy", "is-canopy-cr"],
    ["crown", "is-crown-l"], ["crown", "is-crown-c"], ["crown", "is-crown-r"], ["bush", "is-bush-l"], ["bush", "is-bush-r"],
]

const STATUS: Record<ReadingStatus, { label: string; Icon: typeof Check }> = {
    finished: { label: "Finished", Icon: Check },
    started: { label: "Started", Icon: BookOpen },
    "not-started": { label: "Not started yet", Icon: Bookmark },
}

/* As in a library, a leading article does not count: "The Martian" stands under M. */
function getSortTitle(book: Book) {
    return book.title.replace(/^(the|an?) /i, "")
}

function getLetter(book: Book) {
    return getSortTitle(book)[0].toUpperCase()
}

const SORTED_BOOKS = [...BOOKS].sort((a, b) => getSortTitle(a).localeCompare(getSortTitle(b), "en"))

/* Spine width in art pixels. */
function getThickness(pages: number) {
    if (pages <= 200) return 9
    if (pages <= 500) return 14
    if (pages <= 800) return 21
    return 30
}

/* Height follows from the title, so a book looks the same on every visit. */
function getLook(book: Book) {
    let hash = 7
    for (const char of book.title) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
    const [cover, band, accent = band] = book.cover
    return { "--cover": cover, "--band": band, "--accent": accent, "--w": getThickness(book.pages), "--h": 40 + (hash >>> 12) % 13 } as CSSProperties
}

function OpenBook({ book }: { book: Book }) {
    const { rating } = book
    const { label, Icon } = STATUS[book.status]
    return (
        <div className="book-spread" style={getLook(book)}>
            <div className="book-page book-page-right">
                <Dialog.Description>{book.description}</Dialog.Description>
            </div>
            <div className="book-leaf">
                <div className="book-page book-page-left">
                    <Dialog.Title>{book.title}</Dialog.Title>
                    <p className="book-author">{book.author}</p>
                    {rating !== undefined && (
                        <div className="book-rating" role="img" aria-label={`Rated ${rating} out of 5`}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span key={star}>
                                    <Star size={20} fill={star <= rating ? "currentColor" : "none"} />
                                    {star - .5 === rating && <Star className="book-half-star" size={20} fill="currentColor" />}
                                </span>
                            ))}
                        </div>
                    )}
                    <p className="book-status">
                        <Icon size={18} />
                        {label}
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
                                <span>– READ & TO READ –</span>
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
                                        {SORTED_BOOKS.map((item, index) => (
                                            <li key={item.title}>
                                                {(index === 0 || getLetter(SORTED_BOOKS[index - 1]) !== getLetter(item)) && (
                                                    <span className="book-marker" aria-hidden="true">{getLetter(item)}</span>
                                                )}
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className="book-spine"
                                                            style={getLook(item)}
                                                            data-status={item.status}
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
