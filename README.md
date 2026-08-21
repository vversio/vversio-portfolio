# SIGNAL — Retro-Futuristic CRT Developer Portfolio & Workstation

> **Live Workstation Architecture & Intelligent Systems Portfolio for Francis Vincent Panganiban**

A tactile, reference-matched 1980s studio broadcast CRT workstation built with vanilla HTML5, CSS3, Web Audio API, and procedural shaders. Designed with deep physical skeuomorphism, molded cream casing, convex phosphor luminescence, raster scanlines, and real-time analog calibration controls.

---

## ⚡ Key Highlights & Architecture

- **Seamless Physical Depth**: Molded cream cabinet shell, sloped bezel plane, recessed inner cavity, matte black rubber gasket, and curved leaded CRT glass.
- **Authentic Power-On Entrance**: 3-phase cold receiver ignition, center electron beam flare, cathode bloom flash, vertical tracking wave, and signal lock confirmation.
- **Tactile Audio Synthesizer**: Procedural Web Audio API sound engine with 80s synthwave arpeggiator, mechanical key clicks, flyback transformer charge, and electromagnetic degauss thuds (zero audio file dependencies).
- **Analog Calibration Faders**: Real-time slider controls for CRT receiver tracking (`TRACK`), master gain (`GAIN`), and frequency filter (`TONE`).
- **3-Tier Performance Mode**: Full 60 FPS GL-compatible shaders (Tier 1), reduced 30 FPS raster (Tier 2), and minimal direct text mode (Tier 3) for high-contrast accessibility.
- **Modular Partials Architecture**: Single-responsibility HTML partials in `/src/partials/` assembled via zero-dependency static build script into production-ready `index.html`.

---

## 📁 Repository Structure

```text
├── build.js                        # Zero-dependency HTML partials stitcher
├── index.html                      # Assembled static web entrypoint
├── package.json                    # Scripts & project metadata
├── README.md                       # Repository overview & setup guide
├── PORTFOLIO-CONTENT.md            # Verified portfolio copy & bio facts
├── SIGNAL-portfolio-architecture.md# Technical engineering contract
├── imgs/                           # Project screenshots & media assets
└── src/
    ├── template.html               # Clean layout template skeleton (~150 lines)
    ├── partials/                   # Modular component partials
    │   ├── header.html             # Top hardware nameplate, clock & power
    │   ├── left-wing.html          # Channel navigation selector keycaps
    │   ├── panel-about.html        # Biography chapters & callouts
    │   ├── panel-projects.html     # CineGrid, CS2 Dashboard, StatMind slides
    │   ├── panel-skills.html       # Capabilities 5-domain matrix & Power BI
    │   ├── panel-contact.html      # Direct comms uplink cards
    │   ├── modals.html             # System guide, image lightbox, toast, power
    │   ├── right-wing.html         # Utilities, inspection plate, audio & faders
    │   ├── footer.html             # Transport controls & signal monitor
    │   └── mobile-reminder.html    # Desktop workstation requirement notice
    ├── css/
    │   └── style.css               # Design tokens, physical chassis & shaders
    └── js/
        ├── app.js                  # Master application & state controller
        ├── audio.js                # Web Audio procedural synthesis engine
        └── avatar.js               # Procedural vector profile generator
```

---

## 🚀 Quick Start & Local Development

### 1. Clone the Repository
```bash
git clone https://github.com/vversio/vversio-portfolio.git
cd vversio-portfolio
```

### 2. Run Local Development Server
```bash
npm run dev
```
*(Starts static web server at `http://localhost:3000`)*

### 3. Build Static Bundle
```bash
npm run build
```
*(Assembles `/src/partials/*.html` into root `index.html` in < 20ms)*

---

## ⌨️ Workstation Hotkeys

- `[1]` / `[2]` / `[3]` / `[4]` : Switch channels (*About Me*, *Projects*, *Skills*, *Contact*)
- `[PageDown]` / `[N]` or `[PageUp]` / `[B]` : Step through project slides & biography reels
- `[P]` : Toggle CRT Power Switch
- `[H]` : Open / Dismiss System Manual & Help Guide
- `[M]` : Toggle 80s Synthwave Background Music
- `[Esc]` : Close Expanded Image Lightbox / Help Modal

---

## 📄 License

MIT © [Francis Vincent Panganiban](https://github.com/vversio)
