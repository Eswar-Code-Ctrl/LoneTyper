# LoneTyper

A distraction-free immersive web typewriter built with pure HTML, CSS, JavaScript, and procedural Web Audio synthesis. No build step, no external trackers, and 100% free open-source fonts.

## Features

- **Warm Conical Desk Lamp**: Upward-fanning tungsten spotlight beam that glides with your caret and stays strictly clipped above the steel rail.
- **Mechanical Rail & Shuttle Pod**: Brushed steel carriage rail with a sliding obsidian capsule shuttle, 3 live status LEDs (typing strike, ready indicator, margin warning), and an animated T-bar hammer.
- **Two Carriage Modes**:
  - **Traveling Shuttle** — shuttle and light follow your caret across the sheet, then glide back on `Enter`
  - **Centered Hammer** — hammer and beam stay centered while the paper feeds beneath
- **6 Free Open-Source Typewriter Fonts** (self-hosted `.woff2`, offline-ready):
  - **Special Elite** *(Apache 2.0)*
  - **Courier Prime** Regular & Bold *(SIL OFL 1.1)*
  - **Cutive Mono** *(SIL OFL 1.1)*
  - **IBM Plex Mono** Light & Regular *(SIL OFL 1.1)*
- **3 Lighting Atmospheres**: `Warm Lamp`, `Moonlit`, and `Paper Day` — plus a live **Paper dimness** slider and **Lamp beam** intensity control.
- **Procedural Mechanical Audio**: Synthesized key strikes, spacebar thump, backspace ratchet, carriage return slide, and margin bell ding via Web Audio API.
- **Built-in Tools**: Live word count, `Ctrl/Cmd+F` search with match jumping, `localStorage` autosave, copy to clipboard, and `.txt` / `.md` export.

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl` / `Cmd` + `F` | Toggle search bar |
| `Enter` | Carriage return + new line |
| `Tab` | Insert 4 spaces |
| `Esc` | Close open panel |

## Run Locally

Just open `index.html` in any modern browser — no server or build step required.

## Licenses

- Application code: [MIT License](./LICENSE)
- Bundled fonts: See [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md) (SIL Open Font License 1.1 & Apache License 2.0)
