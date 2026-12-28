export interface Book {
    title: string
    description: string
    rating: 1 | 2 | 3 | 4 | 5
    finished: boolean
}

/* Placeholder entries: replace them with real books. Add new ones at the end, so the others keep their colour. */
export const BOOKS: Book[] = [
    { title: "Example Book One", description: "A short description of the book goes here.", rating: 5, finished: true },
    { title: "Another Example", description: "Two or three sentences are enough: what it is about and what stayed with you.", rating: 4, finished: true },
    { title: "Placeholder Stories", description: "A short description of the book goes here.", rating: 3, finished: true },
    { title: "Still Reading This", description: "Books that are not finished have a bookmark sticking out at the top.", rating: 4, finished: false },
    { title: "The Sample Novel", description: "A short description of the book goes here.", rating: 2, finished: true },
    { title: "Notes on Nothing", description: "A short description of the book goes here.", rating: 5, finished: true },
]
