# mvtt | student developer

Personal portfolio of **mvtt** (Matt Andrei N
 Crisostomo), a front-end & full-stack developer based in Dagupan City, Philippines.

Built with plain HTML, CSS, and JavaScript, with no build step. Open `index.html` or serve the project root as a static site.

## Features

- Dark-only presentation; there is no light-mode toggle or system theme switch.
- Hero video with picture-in-picture and remote playback disabled.
- Adaptive low-power mode keeps the same sections and controls while switching to the smaller video on phones/low-spec devices and skipping canvas, cursor tracking, rain/spark layers, and scroll reveals. Reduced-motion, data-saver, and 2G settings skip video playback.
- No remote font downloads; the page uses installed system fonts.
- The hero video has a 960×400 desktop encode (about 3.4 MB) and a 640×266 mobile/low-spec encode (about 1.5 MB). It starts muted and inline automatically except when reduced motion, data saver, or 2G is enabled. The 3 MB music file stays unloaded until the Play music control is used.
- Pull-the-pin burst, reading progress, section navigation, and back-to-top.
- Project filtering for all 5 projects: 2 websites and 3 products.
- Optional music, started only by a visitor action.
- Reveal-on-scroll support with `prefers-reduced-motion` handling.
- Manila (PHT) live clock in the hero.

## Contact setup

In `script.js`, replace `you@domain.com` with the contact address you intend to publish so the form can open a prepared email.

## Optional design studies

The four standalone experiments remain under `versions/`. The root `index.html` opens the original portfolio.

— mvtt · 2026
