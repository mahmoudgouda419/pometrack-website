# PomeTrack website

A one-page website for **PomeTrack**, a smart package that keeps Manfalouty pomegranates from El-Badary, Assiut, fresh and shows their freshness through a red-cabbage colour label.

Grade 11 capstone project, Group 10204, STEM High School for Boys, 6th of October, 2026–2027.
Team: Ahmed Mohamed, Mahmoud Gouda, Momen Mohamed, Omar Yasser.

Live site: https://mahmoudgouda419.github.io/pometrack-website/

## What is on the page

| # | Section | What it does |
|---|---|---|
| 00 | The story | A 3D model of the box (three.js) that takes itself apart as you scroll: the four-layer wall, the antifungal pads, the vents and the freshness label. |
| 01 | The problem | 100 arils that decay week by week over seven weeks of storage, plus the causes and the solutions that came before. |
| 02 | Results | The key figures from the 7-day test and a chart with temperature, humidity and weight tabs. |
| 03 | Day by day | A 3D side-by-side replay of the eight daily readings, PomeTrack against the cardboard control. |
| 04 | Label lab | Move the CO₂ slider, or hold the button so the fruit "breathes", and watch the red-cabbage label change colour along the pH scale. |
| 05 | Materials | The twelve materials as a periodic-table grid, filtered by their job in the box. |
| 06 | How we built it | The nine build steps as a photo carousel, the test video and what went wrong. |
| 07 | The science | The equations, a vent-size calculator, and 3D molecules of carvacrol and allicin that you can drag to rotate. |
| 08 | Impact | A map from the school lab to the farms in El-Badary, the costs and the next-generation upgrades. |
| 09 | Team | The team and the acknowledgments. |
| 10 | Sign-off | Evaluators write their name, sign with a finger, pen or mouse (or type their name), and get a signed sheet with a stamp that they can download. |
| 11 | References | All 17 sources, a QR code for phones and the full portfolio as a PDF. |

It also has:

- **Light and dark themes:** use the moon/sun button; your choice is remembered.
- **A full-screen menu** with a QR code.
- **Presentation mode:** use the arrow buttons in the bottom-right corner, or the right and left arrow keys, to step through the page like slides. Press F for full screen.
- **A phone layout,** and **reduced motion** for anyone who has it turned on in their system settings.

## Evaluator signatures

The sign-off section has no server: each signature is saved only in the browser on the device where it was made (in `localStorage`), and nothing is uploaded or sent anywhere. To collect signatures at an exhibition, have evaluators sign on the team's own laptop or tablet. The list under the sheet shows every signature saved on that device, and **Download all on one sheet** saves them together as one image. Clearing the browser's site data deletes them, so download them first.

## Files

```
index.html            the page
css/site.css          all the styles
js/site.js            all the interactions, charts and 3D scenes
js/vendor/three.min.js three.js r128
fonts/                Archivo, Instrument Serif, JetBrains Mono (woff2)
img/                  photos, logos, the 3D render, the test video, icons and the share image
files/                the full project portfolio (PDF)
.nojekyll             tells GitHub Pages to serve the files as they are
```

Everything is in this folder, fonts and three.js included, so the page works offline with no internet connection.

## Run it on your computer

Open a terminal in this folder and run:

```
python -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Publish it with GitHub Pages

1. Make sure the repository is **public**: **Settings → Danger Zone → Change visibility**.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the `main` branch and the `/ (root)` folder, then save.
4. After a minute or two the site is live at https://mahmoudgouda419.github.io/pometrack-website/.

## Credits

- three.js (MIT licence).
- Archivo, Instrument Serif and JetBrains Mono (SIL Open Font Licence).
- Molecule shapes were generated with RDKit.
