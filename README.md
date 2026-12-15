# PomeTrack website

A one-page website for **PomeTrack**, a smart package that keeps Manfalouty pomegranates from El-Badary, Assiut, fresh and shows their freshness through a red-cabbage colour label.

Grade 11 capstone project, Group 10204, STEM High School for Boys, 6th of October, 2026–2027.
Team: Ahmed Mohamed, Mahmoud Gouda, Momen Mohamed, Omar Yasser.

## What is on the page

- A 3D model of the box (three.js) that takes itself apart as you scroll: the four-layer wall (foil, beeswax, pulp, beeswax), the antifungal pads under the lid, the vents and the freshness label.
- The 7-day test results: key figures, a chart with temperature, humidity and weight tabs, and the design requirements.
- A 3D side-by-side replay of the eight daily readings, PomeTrack against the cardboard control.
- How the box was built, the science behind it, real-world costs and the team.
- Presentation mode: press the right and left arrow keys to step through the page like slides, and F for full screen.

## Files

```
index.html      the whole page: HTML, CSS and JavaScript
img/            photos, logos, the 3D render and the test video
.nojekyll       tells GitHub Pages to serve the files as they are
```

The page loads two things from the internet: the Archivo font from Google Fonts and three.js r128 from cdnjs. Everything else is in this folder.

## Run it on your computer

Open a terminal in this folder and run:

```
python -m http.server 8000
```

Then open http://localhost:8000 in a browser. Opening `index.html` by double-clicking also works.

## Publish it with GitHub Pages

1. Create a new public repository on GitHub, for example `pometrack-website`.
2. Upload everything in this folder (keep the `img` folder as it is), then commit.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the `main` branch and the `/ (root)` folder, then save.
5. After a minute or two the site is live at `https://<your-username>.github.io/pometrack-website/`.
