export type ReadingStatus = "finished" | "started" | "not-started"

export interface Book {
    title: string
    author: string
    description: string
    /* 1 to 5, in steps of a half. Left out until the book is finished. */
    rating?: number
    status: ReadingStatus
    /* Cover colour, the colour of its bands and lettering, and an optional accent band. */
    cover: [string, string, string?]
}

export const BOOKS: Book[] = [
    {
        title: "The Martian",
        author: "Andy Weir",
        description: "Astronaut Mark Watney is left behind on Mars, presumed dead. With leftover supplies, a lot of science and a stubborn sense of humour, he tries to stay alive until someone can come and get him.",
        rating: 5,
        status: "finished",
        cover: ["#cf6f2e", "#2c1a16"],
    },
    {
        title: "Brave New World",
        author: "Aldous Huxley",
        description: "In a future where people are bred for their role and kept content with pleasure and a drug called soma, an outsider from beyond that world asks what all this happiness costs.",
        rating: 4,
        status: "finished",
        cover: ["#e3b53f", "#4a2b20"],
    },
    {
        title: "The Stranger",
        author: "Albert Camus",
        description: "Meursault, a detached clerk in French Algiers, commits a senseless killing. At his trial, his refusal to show the feelings expected of him seems to weigh more than the crime itself.",
        rating: 4,
        status: "finished",
        cover: ["#2a282e", "#e6dcc8"],
    },
    {
        title: "The Meek One",
        author: "Fyodor Dostoevsky",
        description: "A pawnbroker sits beside the body of his young wife and goes back over their marriage, trying to understand how his pride and his silence led to her death.",
        rating: 3.5,
        status: "finished",
        cover: ["#ece6da", "#5a4a42"],
    },
    {
        title: "We Are Legion (We Are Bob)",
        author: "Dennis E. Taylor",
        description: "Software engineer Bob dies and wakes up a century later as the mind of a self-replicating space probe. He heads out to find new worlds, with more and more copies of himself. First book of the Bobiverse.",
        status: "started",
        cover: ["#27386b", "#e8bb62"],
    },
    {
        title: "Between Two Fires",
        author: "Christopher Buehlman",
        description: "France, 1348: the plague is raging and demons walk the earth. A disgraced knight escorts a strange girl who speaks of angels through a land that heaven seems to have abandoned.",
        status: "started",
        cover: ["#a5352f", "#f0dfb4"],
    },
    {
        title: "The Bad Beginning",
        author: "Lemony Snicket",
        description: "After losing their parents in a fire, the three Baudelaire children are sent to live with Count Olaf, who is only after their fortune. First book of A Series of Unfortunate Events.",
        rating: 2.5,
        status: "finished",
        cover: ["#27386b", "#f0dfb4"],
    },
    {
        title: "The Death of Ivan Ilyich",
        author: "Leo Tolstoy",
        description: "A successful judge falls ill and slowly understands that he is dying. While those around him keep up appearances, he begins to ask whether he has lived as he should have.",
        status: "not-started",
        cover: ["#1d1b1f", "#d8cfbd"],
    },
    {
        title: "White Nights",
        author: "Fyodor Dostoevsky",
        description: "A lonely dreamer meets a young woman named Nastenka on a bridge in St. Petersburg. Over a few bright summer nights they share their stories, while she waits for another man.",
        status: "not-started",
        cover: ["#232129", "#cfd6e2"],
    },
    {
        title: "After Dark",
        author: "Haruki Murakami",
        description: "One night in Tokyo, between midnight and dawn. Mari sits reading in a diner and is drawn into the lives of the city's night people, while her sister Eri lies in a strangely deep sleep.",
        status: "not-started",
        cover: ["#45434a", "#e58bab"],
    },
    {
        title: "Norwegian Wood",
        author: "Haruki Murakami",
        description: "A Beatles song takes Toru Watanabe back to his student days in 1960s Tokyo, and to his love for two very different women: fragile Naoko and lively Midori.",
        status: "not-started",
        cover: ["#211d20", "#c9433d"],
    },
    {
        title: "Sputnik Sweetheart",
        author: "Haruki Murakami",
        description: "A young teacher loves Sumire, an aspiring writer, who has fallen for an older woman named Miu. When Sumire vanishes on a Greek island, he sets out to look for her.",
        status: "started",
        cover: ["#dc7f9d", "#a92f35"],
    },
    {
        title: "Six of Crows",
        author: "Leigh Bardugo",
        description: "In the crowded port city of Ketterdam, criminal prodigy Kaz Brekker gathers a crew of six outcasts for a seemingly impossible heist: breaking into the Ice Court.",
        status: "not-started",
        cover: ["#1f1c1f", "#b93632"],
    },
    {
        title: "The Starving Saints",
        author: "Caitlin Starling",
        description: "A castle under siege is running out of food when its saints seem to appear in the flesh, bringing feasts and miracles. Three women begin to see what the gifts really cost.",
        status: "not-started",
        cover: ["#201b20", "#d9a94a", "#d9779b"],
    },
    {
        title: "Red Rising",
        author: "Pierce Brown",
        description: "Darrow, a miner of the lowest caste, toils beneath the surface of Mars. When he learns that his people have been lied to, he infiltrates the ruling Golds to bring them down from within.",
        status: "started",
        cover: ["#5a3524", "#dcae4e"],
    },
    {
        title: "Collected Works",
        author: "Edgar Allan Poe",
        description: "Dark tales and poems of guilt, obsession and the uncanny, from the writer behind The Raven, The Tell-Tale Heart and The Fall of the House of Usher.",
        status: "started",
        cover: ["#1e1a1c", "#a83232"],
    },
    {
        title: "Grimms Märchen",
        author: "Jacob & Wilhelm Grimm",
        description: "The folk tales collected by the Brothers Grimm, with their dark forests, clever children, witches and enchanted princes. Among them are Hansel and Gretel, Snow White and Rapunzel.",
        status: "not-started",
        cover: ["#2c4a80", "#dfb552"],
    },
    {
        title: "Small Things Like These",
        author: "Claire Keegan",
        description: "Ireland, Christmas 1985. While delivering coal to the local convent, Bill Furlong makes a discovery that forces him to face his own past and the silence of his town.",
        status: "not-started",
        cover: ["#a9c39a", "#f1e6cc"],
    },
    {
        title: "Discourses and Selected Writings",
        author: "Epictetus",
        description: "The teachings of a former slave who became one of the great Stoics. He asks what is truly in our power, and how to live calmly and freely with everything that is not.",
        status: "not-started",
        cover: ["#252326", "#c9b27c"],
    },
    {
        title: "The Will of the Many",
        author: "James Islington",
        description: "In the Hierarchy, the lower ranks cede their strength and focus to those above them. Vis, an orphan hiding his true identity, enters an elite academy to uncover its secrets.",
        status: "not-started",
        cover: ["#1f2f55", "#c3cede"],
    },
    {
        title: "The Art of Noticing",
        author: "Rob Walker",
        description: "A collection of 131 small exercises for paying closer attention to everyday life, finding inspiration in ordinary things and being a little less distracted.",
        status: "started",
        cover: ["#f3f0e9", "#4c4a4d"],
    },
    {
        title: "Simplicity",
        author: "Edward de Bono",
        description: "Simple rarely happens by itself. De Bono looks at why things grow complicated, and offers ways to think about making systems, work and everyday life simpler.",
        status: "not-started",
        cover: ["#3a6ea8", "#eee6d2"],
    },
    {
        title: "The Count of Monte Cristo",
        author: "Alexandre Dumas",
        description: "Young sailor Edmond Dantès is betrayed and locked away in the Château d'If. After years in prison he escapes, finds a hidden treasure and returns as a mysterious count to seek revenge.",
        status: "not-started",
        cover: ["#1b1a1e", "#d2ab5c"],
    },
    {
        title: "Crime and Punishment",
        author: "Fyodor Dostoevsky",
        description: "Raskolnikov, a poor former student in St. Petersburg, convinces himself that he has the right to commit murder. After the deed, his own conscience becomes his fiercest pursuer.",
        status: "started",
        cover: ["#241c1e", "#c23f38"],
    },
    {
        title: "War and Peace",
        author: "Leo Tolstoy",
        description: "Several aristocratic Russian families live through love, loss and the search for meaning, as Napoleon's wars and the invasion of 1812 upend their world.",
        status: "not-started",
        cover: ["#234534", "#dccb9c"],
    },
    {
        title: "King Arthur and the Knights of the Round Table",
        author: "Sir Thomas Malory",
        description: "The legends of Camelot: the sword in the stone, Merlin, Lancelot and Guinevere, the quest for the Holy Grail and the fall of a kingdom.",
        status: "not-started",
        cover: ["#64402a", "#dcb052", "#456fa5"],
    },
    {
        title: "Pachinko",
        author: "Min Jin Lee",
        description: "In early 1900s Korea, Sunja's unexpected pregnancy leads her to a new life in Japan. The novel follows her family over four generations as they struggle for a home and for dignity.",
        status: "not-started",
        cover: ["#22325c", "#c8463f"],
    },
    {
        title: "Hyperion",
        author: "Dan Simmons",
        description: "With war about to break out, seven pilgrims travel to the Time Tombs on the planet Hyperion, home of the deadly Shrike. On the way, they share the stories that brought them there.",
        status: "not-started",
        cover: ["#5d402f", "#6f9ccb", "#dc86a3"],
    },
    {
        title: "The Fall of Hyperion",
        author: "Dan Simmons",
        description: "The pilgrims have reached the Time Tombs, and the tombs are beginning to open. As war spreads across the Hegemony, their fates become bound to that of all humankind. Sequel to Hyperion.",
        status: "not-started",
        cover: ["#54392c", "#6890bb", "#a9abb0"],
    },
]
