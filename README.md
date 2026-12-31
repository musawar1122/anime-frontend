# AnimeVerse

A responsive React + Vite anime discovery frontend connected to the Anime Scraper Cloudflare Worker.

## Features
- Browse anime returned by `/api/animes`
- Search titles
- View anime details from `/api/anime/:slug`
- Browse episode links from `/api/episodes/:slug`
- Responsive dark interface for desktop and mobile

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## API configuration
By default the app uses:

`https://anime-scraper.gogoapi2024.workers.dev`

To use another API, create a `.env` file:
```
VITE_API_BASE=https://your-worker.example.workers.dev
```

Episode links open the source provider in a new tab. This frontend does not bypass provider restrictions or proxy third-party video streams.