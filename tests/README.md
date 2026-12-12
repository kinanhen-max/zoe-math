# The Secret Wave
Static Hebrew game for Zoe. Base gh-pages at 1b75dea. Serve the repository root over HTTP and open /preview-v2/. No bundler or package installation is required to play. This branch does not deploy the site root.

## Code
- preview-v2/stories.js keeps the IDs of the 32 source problems. There are six chapters of five problems and two bonus problems. A signed change gives the operation needed to find the unknown. An optional second change gets its own turn.
- preview-v2/game.js owns scenes, input, math scaffolding and a treble-clef interval activity. Left / right move, Up or Space jumps. The glowing object triggers auto-travel. The keyboard supports digits, Enter and Backspace.
- preview-v2/fox.js and motion.css draw and animate the guide. The backgrounds are original generated illustrations. The other art and 13 piano notes are reused from this repository. The treble clef outline is from Noto Music (see Noto-LICENSE.txt).
- The new journey uses browser-local zoe-wave-1. Existing snow saves and the production Firestore document remain untouched. A reload resumes the last unsolved problem in the current unlocked chapter. The older preview save adapter in progress.js is not called by this game. The original World 16 integration, service worker and root remain unchanged.

## Verification
Node 24: node tests/answers.mjs and node tests/save.test.mjs.
Python with Playwright and WebKit installed: python tests/journey.py 390
Repeat with 375, 1280 and 1440. The suite serves local files with Playwright routing, accelerates delays and animation clocks, exercises both touch and keyboard as well as scripted clicks, and saves screenshots to /tmp/waveWIDTH. The route is isolated from the production service worker and cloud saves. Use a physical iPhone before a production rollout.

## Beach show prototype
Serve /ride/ from the root. It uses the keyboard, piano samples, clef and fonts in preview-v2. All progress lives in the page. The first five missions cover regrouping, place value, sharing and an independent transfer problem. The map offers a separate challenge set. Session marks indicate no help or help used, not mastery or detection of finger counting.

Run python tests/ride.py and python tests/ride_input.py from repository root with Playwright and WebKit installed. The first drives 70 missions through the actual controls using instrumented in-memory source, checking layout and scoring with the lesson's expected values. The second uses physical browser inputs, independently specified answers, errors, retries and the map.

Test alignment by item with zero-based lesson IDs in ride/lessons.js

| Item | Mission |
| --- | --- |
| 1–3 | 5–7, 31 |
| 4 | 10 |
| 5–6 | 8–9 |
| 7 | 0–4, 11–12, 29–30, 33–34 |
| 8 | 13, 17–18 |
| 9–11 | 14–16 |
| 12–16 | 19–23 |
| 17 | 25 |

Tasks model the skills. The game does not grade prose explanations or handwriting.

## Surf session
The default /ride/ entry now opens just the surfing game. The previous seven-section practice preview remains at /ride/practice.html. Run python tests/surf.py from repository root to exercise the first five runs with mouse and keyboard, use hints, test alternate routes and restart. Sound and practice state stay in memory.
