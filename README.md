# 🏎️ Typeracer: Highway Draft

An arcade typing racing game where your keyboard speed controls your car on a night highway. Type accurately to accelerate, overtake traffic, activate nitro, and beat AI opponents while tracking your race telemetry.

## ✨ Features

- **4 Difficulty Modes:**
  - **Practice** — solo driving with an optional timer.
  - **Easy** — AI opponent at `18 WPM`.
  - **Medium** — AI opponent at `42 WPM`.
  - **Hard** — AI opponent at `68 WPM`.
- **Garage & Customization:** Choose between **Mazda RX-7**, **Toyota Supra**, and **Dodge Charger** in 4 body colors (White, Blue, Red, Yellow).
- **Dynamic Highway Mechanics:**
  - Real-time WPM and accuracy calculation.
  - Highway scroll speed and nitro visual effects activate above `60 WPM`.
  - Automatic lane-dodging and collision detection with highway traffic.
  - Smoke particle effects on typos and crashes.
- **Adaptive Audio Engine:** Menu and race soundtracks with dynamic tempo scaling when typing faster than `60 WPM`.
- **Race Telemetry & Leaderboard:** Tracks average, max, and min WPM, accuracy, top-3 problem characters, driver rank, and saves Top-5 clean finishes to the backend (`database.json`).
- **Multi-language Support:** English (`en`), Українська (`uk`), and Español (`es`).

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express 5, CORS, JSON file storage

## 📁 Project Structure

```text
Typeracer-Highway/
├── backend/
│   ├── server.js        # Express API (texts & Top-5 records)
│   ├── database.json    # Stored leaderboard records
│   └── package.json
└── frontend/
    ├── index.html       # Game screens & modals
    ├── style.css        # Styling & animations
    ├── config.js        # Translations, difficulty data & cars database
    ├── state.js         # Global game state & telemetry
    ├── ui.js            # UI updates, localization & leaderboard rendering
    ├── engine.js        # Core typing, traffic, bot & collision logic
    ├── audio.js         # Music & playback speed control
    ├── main.js          # Event listeners & initialization
    ├── images/          # Car sprites, flags & traffic assets
    └── sounds/          # Background music tracks
```
# 🚀 Getting Started
1. Clone the repository

```text
git clone [https://github.com/Todor86/Typeracer-Highway.git](https://github.com/Todor86/Typeracer-Highway.git)
cd Typeracer-Highway
```

2. Start the Backend

```text
cd backend
npm install
npm start
```
The server will start on http://localhost:3000
