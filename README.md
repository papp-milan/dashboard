# Dashboard: Paws & Pages

A personal dashboard in the form of a cosy pixel-art cat café. The landing page is the street outside; behind the door are a bookshelf, a record shop with live internet radio, and a window that shows the actual weather.

It is a static site: no server, no database, no account.

## Features

### Street (landing page)

- Animated pixel-art background with the entrance to the café
- Rotating 3D wireframe globe linking to [pappmilan.com](https://pappmilan.com)
- Quick links to other projects and a link to this repository
- Mini radio player that can be expanded into the record shop

### Café

- The hub for all rooms: click the bookcase, the "i" statue or the record player to enter
- Resident cats that sit, play, sleep and stroll around
- **Live window:** follows the local season, time of day, sunrise, sunset and weather
- **Snow globe:** a 3D scene to turn and zoom, with a freely chosen season, weather and time of day

### Bookshelf

- Books with their own cover colours, sizes and reading status (finished, started, not started yet)
- Each book opens to show its author, a short description and, once finished, a rating in half stars

### Record shop (radio)

- Streams the [SomaFM](https://somafm.com) stations, with a small built-in list as fallback
- Current track, audio visualizer, volume and previous/next station
- Browse stations by genre, by dragging through the record sleeves or from the station menu

### About

- The tech stack and colour palettes, presented as a room of their own
- Grandfather clock showing the local time

## Style

Warm, calm and a little nostalgic: pixel-art scenes with wood, plants and soft light, without harsh neon, heavy glass effects or noisy animations.

| Palette | Used for | Colours |
| --- | --- | --- |
| Espresso & Cream | Interface | `#211D1A` `#2D2722` `#39312A` `#F0E8DC` `#D98250` |
| Wood | Pixel scenes | `#2C1A16` `#4A2B20` `#7A492F` `#B0754A` `#F3D3A0` |

- **Typography:** Lora for the interface, Jersey 10 for the pixel signs
- **Pixel grid:** sprites are sized in art pixels, so they share one grid within a scene
- **Motion:** scene changes fade through black; the scenes take `prefers-reduced-motion` into account

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4, custom CSS for the pixel scenes |
| Components | shadcn/ui, Radix UI, Lucide icons |
| 3D | Three.js with React Three Fiber |
| Live data | SomaFM (radio), Open-Meteo (weather, sunrise and sunset) |
| Hosting | GitHub Pages, deployed by GitHub Actions |

The weather needs no location permission: the city in the browser's time zone stands in for the location and is sent to Open-Meteo. If the data cannot be loaded, the window falls back to typical values for the season.

## Development

Requires Node.js; CI uses version 24.

```bash
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Typecheck and build into `dist` |
| `npm run preview` | Serve the production build locally |

To preview a particular window view, add `?view=` with any mix of season, weather and time of day, for example `?view=winter-snow-night`:

- **Season:** `spring`, `summer`, `autumn`, `winter`
- **Weather:** `clear`, `partly`, `cloudy`, `fog`, `drizzle`, `rain`, `thunder`, `snow`
- **Time of day:** `sunrise`, `morning`, `noon`, `afternoon`, `sunset`, `evening`, `night`

Books are maintained in [`src/components/bookshelf/books.ts`](src/components/bookshelf/books.ts).

### Project structure

```text
src/
  App.tsx            Landing page and navigation between rooms
  components/
    cafe/            Café front and interior
    bookshelf/       Bookshelf and book data
    radio-player/    Mini player and record shop
    about/           About room and grandfather clock
    window-view/     Live window, weather and time of day
    snow-globe/      3D snow globe
    globe/           3D globe on the landing page
    cats/            Animated cat sprites
    ui/              shadcn/ui components
public/              Sprites, backgrounds, icons and fonts
docs/                Product specs
```

[`docs/ripples-product-spec.md`](docs/ripples-product-spec.md) describes Ripples, a planned habit tracker that is not part of the app yet.

## Branches and deployment

- `main` is the production branch; every push deploys to GitHub Pages
- `develop` is the integration branch; pushes run the CI build
- Pull requests into either branch run the CI build

## License

[MIT](LICENSE). The Lora font is licensed under the [SIL Open Font License](public/fonts/Lora/License/OFL.txt).
