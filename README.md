# ZZZ Agent Collection

A zero-backend, zero-build static web app for tracking which **Zenless Zone Zero** agents you selected, which ones you want, and their Mindscape Cinema levels. Click a portrait to toggle it between grayscale (unselected) and full color (selected), turn on Mindscape to reveal and set M0–M6, and right-click to mark it as WANT. Progress is stored in your browser and can be exported as a PNG.

## Run it

No build step is required. Either open `index.html` directly, or serve the folder:

```powershell
# any static server works
npx --yes serve .
# or, with Python available:
python -m http.server 8080
```

Then visit the printed URL (for example `http://localhost:3000`).

Opening `index.html` from disk also works: the app ships with an inline fallback roster, and Enka portraits are CORS-enabled. A local server is optional; it mainly keeps the 24-hour metadata cache behaving consistently.

## Features

- **Live roster** loaded from Enka.Network's static ZZZ store (`avatars.json` + `locs.json`), normalized and sorted into S-Rank and A-Rank sections.
- **Click to toggle** — each card is an accessible `<button>` with `aria-pressed`, a rank-colored border when selected, and a smooth grayscale/color transition.
- **Mindscape Cinema** — the **Toggle Mindscape** toolbar button shows or hides M-level badges and the hover/focus `+` / `M#` / `−` pill. It is off by default, and the choice is remembered. While hidden, levels remain persisted locally; when shown, hovering or keyboard-focusing a selected card reveals the pill, and levels appear on the card and in the export. The pill hides as soon as the pointer leaves the card.
- **WANT marks** — right-click a card (or press `Shift`+`F10` while focused) to toggle a WANT badge with the Encrypted Master Tape icon. WANT works for both selected and unselected agents.
- **24-hour metadata cache** in `localStorage`, with stale-while-revalidate and a manual **Refresh** action.
- **Offline fallback** — if the network is unavailable on first load, an inline snapshot keeps the app usable with a clear “may be outdated” warning.
- **Filters** — status (All agents / Selected / Wanted / Unowned), rank, specialty, and element, with live counts. `Selected` means an agent marked as owned/selected.
- **Instructions panel** — a collapsible native `<details>` panel at the top explains the interactions and is never included in the export.
- **PNG export** — dependency-free Canvas renderer that preserves grayscale unselected portraits, rank borders, names, M levels when the Mindscape toggle is on, WANT badges, filters, and counter. No proxy or portrait mirroring is needed.
- **Local-only by default** — there is no share-link feature. Old `#owned=` bookmarks are not imported; they show a short “shared links are turned off” notice and are stripped from the URL.
- **Responsive & accessible** — no page-level horizontal scroll down to 300 px; filters wrap instead of pushing the layout wide. Includes a skip link, native button semantics, `aria-pressed` toggles, live-region count announcements, visible keyboard focus, dialog focus handling, reduced-motion support, and explicit labels for the Mindscape stepper buttons.

## Data sources

| Purpose | URL |
| --- | --- |
| Agent metadata | `https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/avatars.json` |
| Localization (English names) | `https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/locs.json` |
| Portraits | `https://enka.network` + `CircleIcon` path (e.g. `/ui/zzz/IconRoleCircle01.png`) |

Both JSON files send `Access-Control-Allow-Origin: *`, and so do the portraits. That is why PNG export works natively: images are loaded with `crossOrigin="anonymous"` and drawn onto a canvas without tainting it.

Element filters use the last standard token in `ElementTypes`, displayed with the game's current names: the data token `Physics` is shown as **Physical**, `Elec` as **Electric**, and `Lumen` as **Lumiflux** (tokens are matched case-insensitively, and `Electric`/`Lumiflux` aliases are accepted too). The special flags `FireFrost`, `AuricEther`, `ZhenZhenAssault`, and `GenesisFlare` are not displayed as elements.

Specialty filters use Enka's `ProfessionType`, stored on each agent as `role`, with the game's current agent specialties: **Attack**, **Stun**, **Anomaly**, **Support**, **Defense**, **Rupture**, and **Armorer**. The specialty chips are static, like the element chips; a future specialty needs a new chip in `index.html` (and the matching `data-class-count` cell).

## Storage

| Key | Contents |
| --- | --- |
| `zzz_owned_ids` | JSON array of selected/owned agent ID strings, e.g. `["1011","1091"]` |
| `zzz_wanted_ids` | JSON array of WANT-marked agent ID strings |
| `zzz_mindscape_levels` | JSON object mapping selected agent IDs to M levels, e.g. `{"1091":3}`; values 0–6 |
| `zzz_mindscape_visible` | `'1'` when Mindscape levels are shown; `'0'` or absent when hidden (the default) |
| `zzz_roster_cache` | `{ "v": 2, "ts": <epoch ms>, "roster": [...] }`, refreshed every 24 h |

Stale IDs are pruned against the current roster after it loads. Mindscape levels belong only to selected agents and are removed when an agent is unselected or the checklist is cleared. Levels stay stored while the Mindscape toggle is off; turn it back on to see them. If `localStorage` is blocked or full, the app keeps working in memory and shows a warning.

## PNG export

`Save as PNG` captures the **currently filtered view** at 2× resolution and includes the owned counter, active filters, section headings, agent names, Mindscape levels when the toggle is on, and WANT badges.

- Selected agents get an `M#` badge when the Mindscape toggle is on; wanted agents get a `WANT` badge with the Encrypted Master Tape icon, including when an agent is both selected and wanted.
- The instruction panel is UI-only and is never part of the export.
- Unselected portraits get an exact luminance + 50% brightness pass (matching the CSS `grayscale(1) brightness(.5)` state).
- Missing or failed images are drawn as silhouettes.
- The tape icon is embedded as a small data URI, so the export works offline and from `file://` without CORS or canvas tainting.
- Requires no external libraries and no CORS proxy.

## Maintenance

The inline fallback snapshot can be refreshed from Enka's live data:

```powershell
node scripts/refresh-fallback.mjs
```

The script rewrites only the block between `/* FALLBACK_ROSTER_START */` and `/* FALLBACK_ROSTER_END */` in `app.js`. Keep its normalization rules in sync with `normalizeRoster()` in `app.js`.

## Known limitations

- The layout targets a 300 px CSS viewport (typical phone widths are 320–430 px), including desktop browser windows resized narrow.
- English names only (the localization file contains 13 languages but only `en` is used).
- Filters are view-only: they are not saved. The Mindscape toggle is saved separately.
- Select all / Clear all act on the full roster, regardless of active filters. Clear all also removes Mindscape levels and WANT marks, even while Mindscape is hidden.
- Mindscape levels are available only for selected agents; unselecting an agent clears its stored level.
- Right-click is the primary WANT gesture. Keyboard users can use `Shift`+`F10`; touch users get the browser’s long-press context menu where supported, and with Mindscape on, the stepper stays visible on non-hover devices.
- `CircleIcon` assets are 142×142, so cards on high-DPI displays and the 2× export use a mild upscale; full portraits would cost roughly 39 MB for the roster.
- If Enka's store adds data-mined, not-yet-obtainable agents, they may appear until the source updates. Add their IDs to `HIDDEN_IDS` in `app.js` if needed.
- Data availability depends on GitHub raw and Enka.Network; the fallback snapshot and Retry button cover transient outages.

## Attribution

Data and portraits come from [Enka.Network](https://enka.network). The Encrypted Master Tape icon is sourced via [Game8](https://game8.co/games/Zenless-Zone-Zero/archives/460158). Zenless Zone Zero and all related assets are trademarks of HoYoverse; this project is unaffiliated and intended for personal collection tracking.
