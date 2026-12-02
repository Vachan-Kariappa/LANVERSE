# LANVERSE — Local Multiplayer Gaming

> **“Your Network. Your Universe.”**

A polished retro desktop and local multiplayer gaming hub for Windows and modern web browsers. Play casual and strategic multiplayer games with friends over the same Wi-Fi, Ethernet LAN, or mobile hotspot — with **zero online game servers, zero accounts, and zero cloud lag**.

---

## 🌟 Key Features

- **Complete Authoritative Multiplayer Game Library**:
  Chess, Connect 4, Chain Reaction, Bingo Party, Color Cards, Guess Who,
  Ludo Express, Dots and Boxes, Nine Men's Morris, Wumpus World,
  BLOCKADE, FLIP SEVEN, Werewolf, LOSER'S GAMBLE, and FUTURE KINGDOM.
  - Chain Reaction includes Classic, Cairo Pentagon, truncated-square Octagon,
    and regular Hexagon graph-based boards.
  - Hidden-information games use per-player WebSocket state projections.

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

Download the installer from GitHub Releases:
- `LANVERSE-1.1.0-x64.exe` (self-extracting per-user installer), or
- `LANVERSE-1.1.0-Windows-x64.zip` (portable application bundle)

Run the installer to extract and launch LANVERSE under your user profile, or extract the ZIP and launch `LANVERSE.exe` from its `LANVERSE` folder. The Node.js server runtime is bundled with the Electron application; end users do not need to install Node.js or developer tools. Tauri NSIS/MSI installers are excluded from this release because their packaged runtime does not start the LANVERSE server.

---

## 🛠️ Developer Setup & Local Development

### Prerequisites:
- Node.js 20+
- npm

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
# Recommended fresh Electron Windows executable/ZIP
npm run build:windows

# Tauri v2 shell build only; not a supported production LANVERSE package
npx --yes @tauri-apps/cli build --target x86_64-pc-windows-msvc
```

---

## 👥 Credits

**LANVERSE** is independently designed and developed by:
- **Vachan**
- **Vaishnav**
- **Shubash**
