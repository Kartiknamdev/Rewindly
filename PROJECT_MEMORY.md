# Rewindly — Project Memory & Architecture Snapshot

## Overview
**Rewindly** is a retro-inspired, tactile web & mobile music experience that recreates physical audio mediums (Cassette Tapes, Walkman, Turntables, AM/FM Radios, and Boomboxes) using modern web technologies, GPU-accelerated CSS/Framer Motion, and procedural Web Audio DSP.

---

## Complete Log of Key Features & Implementations

### 1. Audio Postcards (Front-View Sharing System)
* **Modal Component:** `src/components/AudioPostcardModal.jsx` ([AudioPostcardModal.jsx](file:///d:/My%20Loved%20Projects/Rewindly/src/components/AudioPostcardModal.jsx))
  * Single front-view retro airmail postcard with diagonal border striping (`repeating-linear-gradient`).
  * Centered album art with drop shadows and a circular overlapping airmail postmark (`REWINDLY AIRMAIL SERVICE SEP 1988`).
  * Track title, artist, and vintage 25¢ airmail postal stamp.
  * Editable personal message (140-character limit with live counter).
  * **Color Theme Adaptability:** Supports `Default Vintage 📮`, `Player Theme 🎨` (inherits active player colors dynamically), `Soft Romance 🌸`, `Midnight 🌌`, `Golden Hour ✨`, and `Fresh Mint 🌱`.
  * **Interactive Tappable Mood Stamps:** Tapping the stamp badge directly on the postcard opens an inline popover picker with 7 retro badges (`❤️ Sent with Love`, `⭐ Favorite Track`, `🎧 Late Night Vibes`, `🔥 Absolute Banger`, `☕ Chill Sunday`, `✨ Nostalgic Feels`, `🌧️ Rainy Day Mood`, `🚫 No Stamp`).
  * **Clean Scrollbars:** Native scrollbars are suppressed on horizontal pill bars using utility classes (`[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]`).
  * **High-Res Canvas Export:** `Download Image` button draws a 1000x1180 offscreen canvas with text wrapping, shadows, postmarks, and badges into a downloadable PNG.
  * **Deep-Link URL Generation:** Encodes parameters into the URL hash (`#postcard?title=...&artist=...&art=...&note=...&color=...&badge=...`).

* **Receiver Modal Component:** `src/components/ReceivedPostcardModal.jsx` ([ReceivedPostcardModal.jsx](file:///d:/My%20Loved%20Projects/Rewindly/src/components/ReceivedPostcardModal.jsx))
  * Detected on initial load via URL hash in `src/App.jsx` ([App.jsx](file:///d:/My%20Loved%20Projects/Rewindly/src/App.jsx)).
  * Displays sender's note, mood badge, album art, and color palette.
  * Single-click action to play the track, apply theme colors, and launch the player.

* **UI Access:** Dedicated floating button (`📮`) at `bottom-48 right-4` in `src/App.jsx`.

---

### 2. Full-Viewport Dynamic Ambient Waves & Gradient Background
* **File:** `src/App.jsx` ([App.jsx](file:///d:/My%20Loved%20Projects/Rewindly/src/App.jsx))
* Multi-layered SVG sine curves (`viewBox="0 0 1440 900"`) spanning the entire viewport.
* Layer 1 (Upper Fluid Wave) and Layer 2 (Lower Fluid Swell) with animated path transitions reacting to `isPlaying`.
* Dual glowing harmonic equalizer sine wave lines (`strokeWidth="3.5"`) undulating in real-time.
* 3 floating ambient mesh aurora gradient orbs (`opacity-55` to `opacity-75`) moving dynamically on gentle LFO motion paths.
* Base canvas: `radial-gradient(ellipse at 50% 30%, ${playerColor}45 0%, ${accentColor}25 45%, #080c14 100%)`.
* Album art background blur tuned to `8px` for optimal clarity and depth.

---

### 3. Emotion & Mood Color Engine
* **File:** `src/components/ColorPicker.jsx` ([ColorPicker.jsx](file:///d:/My%20Loved%20Projects/Rewindly/src/components/ColorPicker.jsx))
* 17 exclusive Emotion & Mood themes:
  * Sad Melancholy 🌧️ (`#334155` / `#94a3b8`)
  * Heartbreak 💔 (`#450a0a` / `#f87171`)
  * Pure Happiness ☀️ (`#ca8a04` / `#fef08a`)
  * Euphoria ✨ (`#c026d3` / `#f0abfc`)
  * Deep Love ❤️ (`#991b1b` / `#f43f5e`)
  * Sweet Romance 💕 (`#db2777` / `#fbcfe8`)
  * Nostalgia 🍂 (`#4a3b32` / `#d97706`)
  * Morning Coffee ☕ (`#78350f` / `#fde68a`)
  * Sunrise Glow 🌅 (`#ea580c` / `#fef08a`)
  * Golden Hour 🌇 (`#b45309` / `#fef3c7`)
  * Midnight Rain 🌌 (`#0f172a` / `#38bdf8`)
  * Starlight Night 🌟 (`#1e1b4b` / `#c084fc`)
  * Chill Lo-Fi 🎧 (`#581c87` / `#fdba74`)
  * Serenity Calm 🧘 (`#0f766e` / `#99f6e4`)
  * Dreamy Sky ☁️ (`#4338ca` / `#f472b6`)
  * Anger / Fire 🔥 (`#7f1d1d` / `#ef4444`)
  * Hope & Joy 🌱 (`#15803d` / `#86efac`)
* Retains all 40+ classic vintage presets with custom hex color pickers.

---

### 4. Playlist & Mixtape Management
* **File:** `src/components/PlaylistManager.jsx` ([PlaylistManager.jsx](file:///d:/My%20Loved%20Projects/Rewindly/src/components/PlaylistManager.jsx))
* Multi-select modal allowing users to batch-select tracks from library/saved tracks and add them directly to custom mixtapes.
* Fixed icon sizing bug by replacing invalid `h-4.5 w-4.5` classes with standard `h-4 w-4 text-white`.

---

### 5. Audio Playback & Vintage DSP Pipeline
* **File:** `src/components/AudioPlayer.jsx` ([AudioPlayer.jsx](file:///d:/My%20Loved%20Projects/Rewindly/src/components/AudioPlayer.jsx))
* **Audio Filter Removal for FM Radio:** Permanently removed the narrow bandpass EQ filter and static hiss distortion for the `radio` theme so it plays in crisp, high-fidelity audio.
* **Vinyl Mode:** Wow & flutter delay modulation with mathematical vinyl crackle pop buffers.
* **Cassette/Walkman Mode:** Tape motor rumble flutter with soft pink-noise tape hiss.
* **Speaker Mode:** Bass punch boost peaking filter.
* **Queue Auto-Advance:** `loop = false` triggers `onTrackEnded` for smooth auto-play progression across active cassettes.

---

## Key File Index
| File | Role |
|---|---|
| `src/App.jsx` | Main application shell, state management, audio postcard deep-link routing, and dynamic wave background |
| `src/components/AudioPostcardModal.jsx` | Front-view postcard creator, mood stamps, canvas PNG export, deep-link share link generator |
| `src/components/ReceivedPostcardModal.jsx` | Deep-link receiver modal for opening shared postcards |
| `src/components/AudioPlayer.jsx` | Web Audio API graph, DSP effects pipeline, playback controls |
| `src/components/ColorPicker.jsx` | Emotion, mood, and vintage color palettes |
| `src/components/PlaylistManager.jsx` | Mixtape multi-select modal and playlist organization |
| `src/components/PlayerControls.jsx` | Bottom playback bar, scrub line, transport controls |
| `TECHNICAL_INSIGHTS.md` | Comprehensive architectural report and technical overview |
