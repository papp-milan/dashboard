export interface Book {
    title: string
    author: string
    description: string
    /* 1 to 5, in steps of a half. */
    rating: number
    finished: boolean
}

/* Add new ones at the end, so the others keep their colour. */
export const BOOKS: Book[] = [
    {
        title: "The Martian",
        author: "Andy Weir",
        description: "Astronaut Mark Watney is left behind on Mars, presumed dead. With leftover supplies, a lot of science and a stubborn sense of humour, he tries to stay alive until someone can come and get him.",
        rating: 5,
        finished: true,
    },
    {
        title: "Brave New World",
        author: "Aldous Huxley",
        description: "In a future where people are bred for their role and kept content with pleasure and a drug called soma, an outsider from beyond that world asks what all this happiness costs.",
        rating: 4,
        finished: true,
    },
    {
        title: "The Stranger",
        author: "Albert Camus",
        description: "Meursault, a detached clerk in French Algiers, commits a senseless killing. At his trial, his refusal to show the feelings expected of him seems to weigh more than the crime itself.",
        rating: 4,
        finished: true,
    },
    {
        title: "The Meek One",
        author: "Fyodor Dostoevsky",
        description: "A pawnbroker sits beside the body of his young wife and goes back over their marriage, trying to understand how his pride and his silence led to her death.",
        rating: 3.5,
        finished: true,
    },
    {
        title: "We Are Legion (We Are Bob)",
        author: "Dennis E. Taylor",
        description: "Software engineer Bob dies and wakes up a century later as the mind of a self-replicating space probe. He heads out to find new worlds, with more and more copies of himself. First book of the Bobiverse.",
        rating: 3,
        finished: false,
    },
    {
        title: "Between Two Fires",
        author: "Christopher Buehlman",
        description: "France, 1348: the plague is raging and demons walk the earth. A disgraced knight escorts a strange girl who speaks of angels through a land that heaven seems to have abandoned.",
        rating: 2,
        finished: false,
    },
    {
        title: "The Bad Beginning",
        author: "Lemony Snicket",
        description: "After losing their parents in a fire, the three Baudelaire children are sent to live with Count Olaf, who is only after their fortune. First book of A Series of Unfortunate Events.",
        rating: 2.5,
        finished: true,
    },
]
