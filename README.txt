THE FOREST TREASURY v0.2 — LANDSCAPE
Extract and upload all files together to an HTTPS static host (e.g. GitHub Pages).
Open in Safari on iPhone, rotate to landscape, Share > Add to Home Screen.
Load online once to cache the app. iOS may ignore the manifest orientation preference; turn off portrait orientation lock if needed.
Desktop testing: run python3 -m http.server 8000 inside this folder and open http://localhost:8000.
Three square counters form a wrapping carousel; the middle counter is always selected.
Draw clockwise or anticlockwise circles anywhere in the app to move one item per detected turn. Tap a side counter to select it.
Minus/plus save immediately; undo reverses the last change (up to 100). Tax changes by two.
Keyboard: Left/Right select, Down/Up adjust, Enter undo. Reset starts a new game and can be undone.
Storage is local to the browser/device. The existing v0.1 storage key is retained for upgrades on the same origin.
No actual iPhone testing yet; gesture sensitivity and safe-area fit may need refinement.
