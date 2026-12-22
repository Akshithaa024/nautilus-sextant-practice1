# Nautilus Sextant (G1006)

**Playable Game URL**: https://akshithaa024.github.io/nautilus-sextant-practice1/  
**Repository URL**: https://github.com/Akshithaa024/nautilus-sextant-practice1

**Nautilus Sextant (G1006)** is a 2D underwater logic puzzle game built with HTML5 Canvas, CSS3, and vanilla JavaScript. Navigate the abyssal trench vents, balance chamber ballast across alternating thermal cycles, and align glowing horizon mirrors to chart Safe Sea Lanes.

---

## Core Mechanics

- **Chamber-Ballast Buoyancy (`1` / `2`)**: Vent or intake ballast (`0%–100%`, limited to `20%–80%` in Levels 4–5) to control vertical buoyancy.
- **Horizon Mirror Alignment (`Q`/`E`, `Z`/`C`)**: Rotate upper and lower brass horizon mirrors to match each sector's target bearings and chart a green **Safe Sea Lane**.
- **Thermal Cycles**: Alternating **Warm Expansion** and **Cold Contraction** cycles dynamically affect movement speed and effective buoyancy.
- **Moving Shoals & Crushing Depth**: Avoid bioluminescent fish shoals (`20%` hull damage per impact) and pulsing red crushing depth zones (active from Level 2+).

---

## Five Sectors (Levels)

| Sector | Name | Depth | Key Challenge |
| :--- | :--- | :--- | :--- |
| **G1006-01** | Twilight Shelf | 250m | 2-node rig, `±8°` mirror tolerance, tutorial hints, crushing depth disabled |
| **G1006-02** | Kelp Shadow | 620m | 3-node rig, `±6°` tolerance, faster shoals, crushing depth active |
| **G1006-03** | Thermal Vent | 1450m | 3-node rig, `±5°` tolerance, thermal updrafts, shifting pressure zone, narrow lane |
| **G1006-04** | Sunken Astrolabe | 2800m | 4-node rig, `±4°` tolerance, ancient ruins, dual crushing zones, limited ballast |
| **G1006-05** | Hadal Trench | 4600m | 5-node rig, `±3°` tolerance, rapid thermal cycles, 45s countdown, Final Victory |

---

## Controls

- `WASD` / `Arrow Keys`: Move the sextant rig
- `1` / `2`: Vent / intake chamber ballast
- `Q` / `E`: Rotate Upper Horizon Mirror
- `Z` / `C`: Rotate Lower Horizon Mirror
- `R`: Reset current sector
- `Esc`: Pause / Resume simulation

---

## Features

- Responsive `960x640` HTML5 Canvas with unique underwater themes per level
- Real-time telemetry HUD (Level, Ballast, Temp, Pressure, Mirror Alignment, Timer)
- Procedural Web Audio API underwater soundscape with Sound On/Off and Volume slider
- `localStorage` completion tracking (`nautilus_sextant_completed`) across all 5 levels
- Pause Menu (Resume, Restart, Main Menu), Victory, Failure, and Final Victory screens

---

## Technologies

- HTML5 Canvas
- CSS3 (Flexbox, Grid, Backdrop Filter, Responsive `aspect-ratio`)
- Vanilla JavaScript (ES6+, Web Audio API, `localStorage`)

---

## Setup & Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Akshithaa024/nautilus-sextant-practice1.git
   cd nautilus-sextant-practice1
   ```
2. Open `index.html` in any modern web browser (or serve with any static HTTP server).
3. Open `tests.html` in a browser to run the automated test suite.

---

## Automated Test Suite (`tests.html`)

`tests.html` includes **22 automated test cases** covering:
- Level registration and depth progression (Tests 01–05)
- Mirror alignment bearings, wrap-around math, and per-level tolerances (Tests 06–09)
- Ballast buoyancy forces and Level 4+ clamping (Tests 10–12)
- Warm/Cold temperature cycle speed factors and frequencies (Tests 13–15)
- Crushing depth activation, shoal collision damage, and dual shear zones (Tests 16–18)
- Level 5 countdown, pause `simTime` freezing, restart reset, and `localStorage` persistence (Tests 19–22)
