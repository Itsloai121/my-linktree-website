<div align="center">

<img src="assets/banner.svg" alt="Forest Linktree: all my links, in a dark forest you light yourself" width="100%">

<br>

![HTML, CSS and JavaScript](https://img.shields.io/badge/HTML%20%7C%20CSS%20%7C%20JS-3776AB?style=for-the-badge) ![Platform](https://img.shields.io/badge/platform-web-0F766E?style=for-the-badge) ![Build](https://img.shields.io/badge/build%20step-none-7C3AED?style=for-the-badge)

**A personal "all my links" page set in a snowy night forest, with music, moving sound waves and a light that follows your cursor.**

[Introduction](#-part-1--introduction) · [Use it safely](#-part-2--how-to-use-it-and-run-it-safely) · [How it works](#-part-3--deep-dive-how-it-works) · [Security & scope](#-part-4--security-scope--metadata)

</div>

---

## 💡 Part 1 · Introduction

### The problem

Profiles let you share very few links, and most link pages look the same.

### The idea

One page with every link, that feels like a place. The forest is dark, and your cursor is the lantern that lights the way.

![The links screen with audio waves and a highlighted button](assets/screenshot-links.jpg)

| What you get | Why it helps |
|---|---|
| An entry screen with a sound hint | Visitors know what to press and that music will play |
| Eight link cards | TikTok, Instagram, YouTube, Facebook, Twitch, Kick, X and Discord in one place |
| A colour that flows through the button you point at | Each link feels alive, and its name stays readable |
| A lantern that follows the cursor or your finger | The page reacts to the visitor |
| Sound waves that move with the music | You can see the beat |
| Volume slider and mute button | The visitor stays in control |

### The goal

> A link page people remember, that still gets them to a link quickly.

---

## 🚀 Part 2 · How to use it and run it safely

### What you need

| Requirement | Why |
|---|---|
| A modern web browser | Shows the page |
| [Git](https://git-scm.com/) | Downloads the project |
| [Python 3](https://www.python.org/) | Runs a small local web server, so you can try the page on your own computer |

### Install

**1. Download the project:**

```powershell
git clone https://github.com/Itsloai121/my-linktree-website.git
```

**2. Go into the website folder:**

```powershell
cd "my-linktree-website/my linktree custom"
```

There is nothing else to install.

### Use it

Start a local web server (a program that hands the page to your browser):

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

On macOS or Linux, type `python3` instead of `python`. You should see:

```text
Serving HTTP on 127.0.0.1 port 8000 (http://127.0.0.1:8000/) ...
```

Open <http://127.0.0.1:8000> and press **Enter the forest**. Press `Ctrl+C` in the terminal to stop.

![The entry screen](assets/screenshot-gate.jpg)

### Run it safely

> [!WARNING]
> Music starts as soon as you press the button. Check your volume first, especially with headphones.

- ✅ Keep `--bind 127.0.0.1`, so only your own computer can open the local server
- ✅ If you publish your own copy, replace the links, picture and name with yours, and use music and video you have the right to share

> [!TIP]
> Change a link in `index.html`: each card has its address, name and the small line under it.

<details>
<summary><b>Something went wrong?</b></summary>

<br>

| What you see | What to do |
|---|---|
| No sound | Press the speaker button at the bottom and check your device volume |
| Flat, slow waves when you double-click `index.html` | Browsers limit sound analysis for local files. Use the local server above |
| "Address already in use" | Replace `8000` with another number, such as `8080` |

</details>

---

## 🔬 Part 3 · Deep-dive: how it works

### The big picture

```mermaid
flowchart LR
    A["Visitor opens the page"] --> B["Entry screen over the dark forest"]
    B -- "presses Enter the forest" --> C["Music fades in"]
    C --> D["Title: 愛してる, i love you"]
    D --> E["Links appear"]
    C --> F["Sound is measured"]
    F --> G["Waves and lantern move with it"]
    G --> E
```

### Step by step

**1. The night.** A looping forest video sits at the back. Over it is a sheet of darkness with a soft hole in it, plus a faint blue-white glow.

**2. The lantern.** The script moves the hole and glow to your cursor, gliding slightly behind it. On touch screens it wanders until you touch the screen.

**3. The entry.** Browsers only allow sound after a click, so the button starts the music.

**4. The title.** Each character drifts in on its own. Only position and transparency animate, which the graphics card handles cheaply.

**5. The waves.** The browser's Web Audio tool (it measures sound) reads bass, middle and high tones. Each one drives a wave drawn on a canvas (a drawing area in the page).

**6. The loop.** The music fades out near its end and fades back in when it restarts.

People who ask their device for reduced motion get simple fades and calmer movement.

### Project structure

```text
.
├── my linktree custom/
│   ├── index.html      the page and the links
│   ├── style.css       looks, layout and animations
│   ├── script.js       music, waves, lantern and screen changes
│   ├── vercel.json     hosting settings for Vercel
│   └── material/       picture, video, music and notes
├── assets/             images used by this README
└── README.md
```

---

## 🔒 Part 4 · Security, Scope & Metadata

### Security

| Question | Answer |
|---|---|
| **What files does it read or change?** | None on the visitor's computer |
| **Does it use the internet?** | Yes: it loads fonts from Google Fonts and icons from cdnjs, and the links open other sites |
| **Does it need special permissions?** | No. Sound starts only after a click |
| **Does it store personal data or passwords?** | No. The page has no forms, cookies, browser storage or tracking code of its own |

**Found a security problem?** Open an [issue](https://github.com/Itsloai121/my-linktree-website/issues), without private details.

### Scope

| ✅ It does | ❌ It doesn't |
|---|---|
| Show links with music and visuals | Count clicks or visitors |
| Work on desktop and phone screen sizes | Offer an editor: you change the code to change links |

**Known limits:** not yet tried on a real phone. iPhone browsers may ignore the volume slider and mute button, because iOS controls volume itself.

### Metadata

| | |
|---|---|
| **Name** | Forest Linktree |
| **Status** | Personal project |
| **Language** | HTML, CSS, JavaScript |
| **Tested on** | Microsoft Edge on Windows 11, desktop and simulated phone size |
| **License** | No license chosen yet. The music and video belong to their owners |
| **Author** | Itsloai121 |

---

<div align="center">

**Forest Linktree** · by **Itsloai121**

</div>
