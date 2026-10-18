# LANVERSE — Local Multiplayer Gaming

> **“Your Network. Your Universe.”**

A polished retro desktop and local multiplayer gaming hub for Windows and modern web browsers. Play casual and strategic multiplayer games with friends over the same Wi-Fi, Ethernet LAN, or mobile hotspot — with **zero online game servers, zero accounts, and zero cloud lag**.

---

## 🌟 Key Features

- **10 Complete Authoritative Multiplayer Games:**
  1. **Chess**: Standard 8×8 battlefield with full check/checkmate/draw validation, move history, captured pieces rack, **5 Time Controls** (Blitz 3m, Rapid 10m, Rapid 15m, Rapid 25m, Classic untimed), **4 Board Themes** (Classic Wood, Ivory & Sage, Midnight, Arcade Neon), and **3 Piece Art Sets** (Classic, Retro Comic, Pixel Arcade).
  2. **Connect 4**: 7-column × 6-row vertical grid, gravity drop mechanics, 4-in-a-row detection, and glowing winning line highlights.
  3. **Chain Reaction**: 9×6 molecular grid for 2–5 players, atomic critical mass, explosive cascades, and player elimination.
  4. **Bingo Party**: 5×5 cards with free center space, numbers 1–75, automatic ball caller, lines & 4-corner validation.
  5. **Color Cards (UNO style)**: Shed cards matching color or value, action cards (Skip, Reverse, Draw 2, Wild, Wild Draw 4), color chooser, and UNO shout button.
  6. **Guess Who? (Mystery Persona)**: 20 distinct character cards with traits, secret identity assignment, yes/no question asking & answering, card flipping, and final accusation.
  7. **Ludo Express**: 2–4 players, 4 colored token sets, animated dice roller, safe star squares, token captures, and home stretch race.
  8. **Dots and Boxes**: Grid of dots with tactile horizontal/vertical line drawing, territory box captures, and bonus turns.
  9. **Nine Men's Morris**: 24 intersection points across 3 concentric squares, placing phase (9 pieces each), moving phase, flying phase, and mill captures.
  10. **Wumpus Protocol: The Forgotten Dungeon**: Deduction-driven dungeon exploration with pits, Wumpus clues, treasure, a knowledge map, and classic/co-op/competitive modes.

- **4 Cohesive Application Themes**:
  - **Light**: Warm cream background, charcoal text, muted coral, sage, and teal accents.
  - **Dark**: Deep warm charcoal/espresso surfaces with crisp retro borders and soft contrast.
  - **Fruity**: Playful palette with peach, banana gold, strawberry pink, and fresh mint.
  - **Neon**: Synthwave arcade atmosphere with electric cyan, hot magenta, and sunset orange.

- **5 Original Custom Animal Avatars**:
  - **Dog** (Shiba with reflective gradient shades)
  - **Parrot** (Laser macaw with punk crest and aviators)
  - **Hamster** (Chubby neon-cheeked hamster with round shades)
  - **Goldfish** (Aquatic goldfish with sporty wraparounds)
  - **Chameleon** (Prism-camo chameleon with cyber monoshade)

- **Official Cat Mascot**:
  - Cool black cat lowering reflective neon sunglasses with one paw.

- **Social & Room Experience**:
  - Real-time in-room and in-game chat.
  - Animated floating reaction bubbles (🔥, 👏, 🐱, 👑, 💥, ⚡, 🎉, 🏆).
  - Copyable Room Code, LAN Address, Port, and one-click **Copy Full Invite**.

- **Offline 8-Bit Retro Synthesizer Audio**:
  - Built-in Web Audio API synthesizer for piece moves, clocks, checks, wins, and reactions without external audio files.

---

## 🚀 How to Play Over LAN

### For the Host:
1. Connect your computer to your local Wi-Fi, Ethernet switch, or mobile hotspot.
2. Launch **LANVERSE** and click **Host a Game**.
3. Choose your display name, pick an animal avatar, and select the game you want to launch.
4. Your screen will display:
   - **Your Local IP Address** (e.g. `192.168.1.50`)
   - **Server Port** (`3000`)
   - **Room Code** (e.g. `ABC123`)
5. Click **Copy Full Invite** and send it to your friends on the network.
6. Once friends join, click **Start Game!**.

### For the Joining Players:
1. Make sure you are on the **same network** as the host.
2. Launch **LANVERSE** and click **Join a Game**.
3. Enter:
   - **Host IP**: (e.g. `192.168.1.50` or hostname)
   - **Port**: `3000` (or host's configured port)
   - **Room Code**: The 6-character code from the host
   - **Your Name & Avatar**
4. Click **Connect & Enter Lobby**.
5. Once inside, click **Ready** and wait for the host to start!

---

## 🔧 Network & Firewall Troubleshooting

- **Same Local Network**: Both computers must be on the same local subnet (e.g., both connected to the same home Wi-Fi or router).
- **Windows Firewall**: If other computers cannot reach your host IP, allow the port (`3000`) or the LANVERSE executable through the Windows Defender Firewall.
- **Client Isolation**: Public networks (e.g., college campuses, hotels, cafes) often enable "AP Client Isolation", which blocks peer-to-peer device communication. If on such a network, use a personal mobile hotspot or direct Ethernet connection.
- **Same Computer Testing**: You can test locally by opening two browser windows and connecting to `localhost:3000`.

---

## 💻 Windows Desktop App Installation

Download the installer and portable ZIP from the project’s GitHub Releases. The generated installer is named `LANVERSE-1.0.0-x64.exe`.

Run the installer and launch LANVERSE from your Start Menu or Desktop. The Node.js server runtime is **bundled directly inside the application** — end users **do not** need to install Node.js, Python, Rust, or any developer tools!

---

## 🛠️ Developer Setup & Local Development

### Prerequisites:
- Node.js 18+ or 20+
- npm or bun

### Install dependencies:
```bash
npm install
```

### Run development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Type-check and Lint:
```bash
npm run lint
```

### Build for Production:
```bash
npm run build
```

### Build Windows Desktop Installer:
```bash
# Run on Windows with Node.js 22 LTS installed
npm install
npm run build:windows

The Electron Builder output is written to the release/ directory. The first build can take several minutes because dependencies and the Electron runtime must be downloaded.
```

---

## 👥 Credits

**LANVERSE** is independently designed and developed by:
- **Vachan**
- **Vaishnav**
- **Shubash**
