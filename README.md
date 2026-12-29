# IGCSE Study — Prototype App

Complete 1 solution for IGCSE students (Class 9–10, Bangladeshi students):
complete book + chapter notes + chapter Q&A + exam-style practice for all
12 book-list subjects, with practice flashcards, timed mock exams
(self-marked), revision plan, progress tracking and search.

## How to open
- Simplest: open `index.html` in any browser (double-click). Works offline,
  no server, no internet needed after download.
- Or serve the folder: `python3 -m http.server 8000` then open
  http://localhost:8000
- On phone: copy the folder (or unzip `igcse-app-prototype.zip`) and open
  `index.html` in Chrome.

Progress is saved in the browser (localStorage) on that device.

## Content
Original material generated from `../qa/<subject>/` markdown by `build.py`
(re-run after content updates): `data/index.js` + one lazy-loaded
`data/<slug>.js` per subject. 12 subjects, 128 chapters, 1,920 Q&A,
1,298 exam-style questions. PDFs live in the Drive IGCSE folder (linked
from the Resources page).

Not an official Cambridge app; not endorsed by Cambridge Assessment
International Education.
