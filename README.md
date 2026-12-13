# CinePalette

**CinePalette** is a visual cinema trivia web app featuring two distinct film-guessing games — **Palette** (color-sliced scene timelines) and **3 Stills** (deep-cut scene frames) — alongside a **Daily 5-Film Screening** and a **1–3 Film Challenge Builder**, inspired by [CineSpotle](https://cinespotlehomepage.pages.dev/).

## Live Play

**[Play CinePalette on Cloudflare Pages](https://cinepalette.pages.dev)**

---

## Features

### Game Modes
- **Palette**: Samples up to 900 vertical color slices across a film's scene backdrops, extracts 5 dominant color swatches, and lets you scrub the frame timeline with live hex and percentage readouts.
  - **Instant Client-Side Visual Customization**: Adjust vertical column density (`12`–`900`, presets `24`, `60`, `150`, `300`, `600`, `900`) and switch between **6 illustration styles** (`Barcode`, `Spectrum`, `Vinyl Disc`, `Filmstrip`, `Equalizer`, `Mosaic`) with zero re-fetching.
- **3 Stills**: Identify the movie from up to 3 curated stills (`Hard · No Lead`, `Med-Hard`, `Medium`).
  - Supports **Progressive (1→3)** unlocking (`1000` / `750` / `500` base points) or **All 3 Open**, `Hard · No Lead` or `Medium` difficulty, a side-by-side **Triptych View**, and a fullscreen lightbox inspector.
- **Daily 5-Film Screening**: Independent deterministic daily 5-film tracks for both **Palette** and **3 Stills**, with header progress dots, `localStorage` persistence, and shareable emoji scorecards (`🟩` / `🟨` / `🟥`).
- **1–3 Film Challenge Builder**: Pick 1–3 movies from TMDB (or click **Randomize 3**), choose **Palette** (with column and style presets) or **3 Stills**, select **Multiple Choice** or **Cinephile Search**, and generate a shareable challenge link with an end-of-run visual scorecard.

### Gameplay, Pools & Controls
- **Two Guess Modes**: **Multiple Choice** (4-card grid) or **Cinephile Search** (live TMDB title autocomplete).
- **7 Movie Catalog Pools**: `Hollywood Top 600+`, `World & Indian Cinema`, `80s & 90s Classics`, `2000s & 2010s Modern`, `2020s Cinema`, `Sci-Fi & Thrillers`, and **AI Curated Theme** (uses Gemini with Google Search grounding when a custom Gemini API key is configured).
- **Hints & Post-Round Reveal**: Optional 30-second countdown timer (toggleable for untimed relaxed play), streak multiplier, cinematography hints (AI-powered when a Gemini key is provided, falling back to TMDB metadata clues), and a reveal card showing the poster, director, cinematographer, and TMDB link.
- **Atmosphere & Audio**: Ambient bokeh canvas, reactive stage glow, adjustable backdrop blur (`0–28px`), synthesized Web Audio sound effects, and a passcode-protected developer panel in Settings for custom TMDB/Gemini API key overrides.
- **Keyboard Shortcuts**:
  - `1`–`4` — Select an answer in Multiple Choice
  - `H` — Request a cinematography hint
  - `N` / `Enter` — Advance to the next film after reveal
  - `/` — Focus the Cinephile Search input
  - `Esc` — Close the lightbox, settings drawer, or unfocus the active input

---

## Mobile & Phone Compatibility

- **Responsive Phone Layouts**: Tailored for mobile screens (`360px`–`430px`) up to desktop, featuring a centered mobile navigation bar, safe-area inset padding (`env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`), `touch-action: manipulation`, and enlarged slider thumbs and touch targets on coarse-pointer devices.
- **Virtual-Keyboard Viewport Stability**:
  - Uses `interactive-widget=overlays-content` in the viewport meta tag.
  - Locks `--stable-vh` (with `100svh` fallback) to `window.innerHeight` on width changes only, preventing the layout from shrinking or jumping when the on-screen keyboard opens or closes.
  - Enforces `16px` minimum font size on mobile text inputs, textareas, and selects to prevent automatic iOS Safari focus zoom.
  - Captures pre-focus scroll position and restores clean scroll positioning on keyboard dismissal, with tap-outside dismissal for autocomplete dropdowns.

---

## Tech Stack

- **Frontend**: Single-file static web app (`index.html`) built with Vanilla JavaScript, HTML5 Canvas, Web Audio API, and Tailwind CSS (CDN)
- **Typography**: `Plus Jakarta Sans`, `Space Grotesk`, and `JetBrains Mono` via Google Fonts
- **Data & AI**: TMDB API v3 (catalog pools, search, credits, backdrops) and optional Google Gemini API (`gemini-2.5-flash` with Google Search grounding)
- **Hosting**: Cloudflare Pages (`https://cinepalette.pages.dev`)

---

## Run Locally

CinePalette is a zero-build static site (`index.html`). Open `index.html` directly in a browser, or serve the repository folder with any static HTTP server:

```bash
# Python
python -m http.server 8000

# or Node.js
npx serve .
```

Then visit `http://localhost:8000` (or the port shown by `serve`).
