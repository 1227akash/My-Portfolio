<div align="center">

<img src="assets/images/img_01.png" alt="Akash Tiwari Portfolio Banner" width="100%" />

# Akash Tiwari · Creative Portfolio

*A tactile, editorial & interactive personal portfolio — featuring original novels, a physical page-turn memory diary, a Technics-inspired turntable music player, and a retro plug-in contact gadget.*

[![Live Demo](https://img.shields.io/badge/Live-Portfolio-f33929?style=for-the-badge)](https://1227akash.github.io/My-Portfolio/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](index.html)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](index.html)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](index.html)

</div>

---

## ✨ Highlights & Features

- **Turntable Music Player (`Technics · AT-1200` style)**
  - Spinning vinyl platter with dynamic album art, animated tonearm, interactive seekable progress bar, and a 14-disc CD collection grid.
- **Physical Page-Turn Memory Diary**
  - Interactive two-page spread with drag-to-flip physics, keyboard navigation, polaroid photo frames, and personal stories.
- **Original Books & PDFs**
  - Curated bookshelf showcasing original novels and downloadable PDFs.
- **Retro Handheld Contact Gadget**
  - Orange tactile device with a plug-in USB-C cable animation that boots up the contact card (Email, WhatsApp, GitHub, Instagram).
- **Fast & Lightweight**
  - Externalized image assets in `assets/images/` for fast initial page loads and smooth scrolling.

---

## 📁 Project Structure

```text
My-Portfolio/
├── index.html          # Main portfolio application
├── README.md           # Project overview
└── assets/
    ├── books/          # Original novels & PDFs
    ├── diary/          # Memory diary photographs
    ├── images/         # Optimized UI & cover images
    └── music/          # Local audio tracks
```

---

## 🚀 Run Locally

```bash
git clone https://github.com/1227akash/My-Portfolio.git
cd My-Portfolio
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

<div align="center">

**Made with ❤️ by [Akash Tiwari](https://github.com/1227akash)**

</div>

## Motion & winter enhancement

The existing design, content and responsive layout are preserved. The new transparent
snowfall layer uses GPU-rendered particles on suitable desktop devices, with a
lightweight Canvas 2D fallback for touch devices, low-memory devices, and browsers
without WebGL. The existing **Pause Motion** control pauses snow and new decorative
effects; the operating system's reduced-motion preference is also honored. Hidden
tabs stop the new animation loops.

- **Lenis**: smooth desktop wheel/trackpad scrolling; touch scrolling remains native.
- **GSAP + ScrollTrigger**: small button and card-heading transitions while preserving
  the existing sticky timeline and document scroll calculations.
- **Vanta.js + Three.js**: transparent, custom GPU-driven snow on capable desktops;
  loaded only after the initial page is ready.
- **React Bits / ClickSpark-inspired feedback**: a small static-site adaptation of the
  radial spark interaction, no React runtime required.
- **Video-inspired microinteractions**: real loading shimmer, input/volume feedback,
  particle confirmation, accessible contact power controls, and the existing
  scroll progress and swipeable diary interactions.

All required runtime scripts are served locally. No new external CDN or broader
Content Security Policy is required. Third-party versions and licenses are listed
in [assets/vendor/NOTICE.md](assets/vendor/NOTICE.md).
