# Idol Chat

A free chat game for [FreeGameStore](https://freegamestore.online). Pick a style and its years, from K-pop to 90s rock, hip hop and classical. Four mystery idols from it are in your inbox. Chat, ask questions, collect clues and guess who it is. Your replies choose where each chat goes, and later chats remember what you said.

- The library has 311 stars in 12 styles, one text file per style in `web/src/content/library`. `web/src/content/parse.ts` explains the format.
- No AI: every message is written in advance in `web/src/content`, and `web/src/game/engine.ts` picks what comes next.
- It's a "Who am I?" quiz, labelled as a game in the inbox and in every chat. The clues are written in the first person, but they are checked public facts, never quotes. Each idol talks only about themselves and the player, never about anyone else. The facts were checked on Wikipedia in December 2026 and link to their source in the scrapbook.
- Photos are copied from Wikimedia Commons when the game is built and keep their own licences. Authors and licences are in the library files and shown at the end of the scrapbook in the game.
- `web/scripts/make-icons.mjs` draws the app icons at each build.

```
pnpm install
cd web
pnpm dev
pnpm test
pnpm build
```

## Mobile viewport defaults

The app starts at device width with page zoom restricted by the viewport meta tag
and `touch-action: pan-x pan-y` in `web/src/index.css`. The root clips horizontal
page overflow; vertical scrolling and explicit inner scrollers remain available.
Keep layouts responsive at 320px and put wide tables/carousels in their own scroll
containers. Maps and game canvases can handle their own gestures.

These defaults also apply when launched from the home screen. Browser or accessibility
settings can override zoom restrictions. FGS compliance requires the viewport zoom
restriction; provide game-level zoom controls for maps or images instead of removing
it. Keep the app's text-size controls available.
