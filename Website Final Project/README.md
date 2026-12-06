# ChooseWise — Final Website

A responsive, client-side decision comparison app built with HTML, CSS, and vanilla JavaScript.

## Run locally
1. Keep `index.html`, `styles.css`, `script.js`, and `favicon.svg` in the same folder.
2. Open `index.html` in a modern browser. No build step or paid service is required.
3. For the smoothest local development experience, use VS Code with the Live Server extension (optional).

## Features
- Create comparisons with two or more alternatives.
- Add custom criteria and relative importance weights (1–5).
- Rate alternatives from 1–10 for each criterion.
- Calculate weighted scores, rankings, a chart, and rule-based insights.
- Save, search, sort, edit, view, delete, and CSV-export comparisons.
- Export a JSON backup of all saved comparisons.
- Light/dark theme, responsive navigation, accessible form labels, keyboard-friendly modal, FAQ accordion, and contact-form validation.

## Scoring method
For each alternative:

`Weighted score = sum(rating × criterion weight) / sum(criterion weights)`

The result is on a 1–10 scale. The score reflects only the ratings and weights entered by the user; it is not an objective guarantee or an automatic decision.

## Storage and privacy
Comparison records and theme preference are stored in the current browser's LocalStorage. They are not synced between devices and may be removed if browser data is cleared. Use the JSON backup feature to keep a copy. The contact form is a front-end validation demonstration and does not transmit messages.

## Free public hosting with GitHub Pages
1. Create a GitHub repository and upload these files to its root.
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site. Use the URL shown in Settings → Pages.

GitHub account/repository setup and publishing must be completed by the project owner. This package is ready for static hosting; no backend or paid API is required.

## Challenge coverage
The final integrated page carries forward the assignment topics: XHTML-compatible document structure and head metadata, favicon, layout/navigation, CSS styling, block/inline/class/ID examples through the semantic page structure and reusable classes, external responsive CSS, a validated form, an embedded iframe and included local MP4, responsive dashboard layout, and interactive How To-style components (responsive menu, accordion, modal, toast, theme switch, and accessible controls).


## Challenge #12 — How To add-ons (merged)
The standalone "How Tos" page and the ChooseWise app are now one site. The **Quick tools** page holds all twelve components, styled with the app's existing theme (light and dark):

| # | Component | Source |
|---|-----------|--------|
| 01 | Tabs (arrow keys, Home/End) | Challenge #11 |
| 02 | Accordion | Challenge #11 |
| 03 | Modal (focus trap, Esc, focus returns) | Challenge #11 |
| 04 | Toast notification | Challenge #11 |
| 05 | Dropdown menu (opens the matching page; arrow keys, Esc) | Challenge #11 |
| 06 | Back to top (floating button + page button) | Challenge #11 |
| 07 | Scroll progress (top bar + meter) | Add-on |
| 08 | Filter list (highlights matches; tap a criterion to add it to a new comparison) | Add-on |
| 09 | Star rating (hover preview, keyboard, tap again to clear, remembered) | Add-on |
| 10 | Copy to clipboard (with fallback) | Add-on |
| 11 | Tooltips (hover, focus and tap; Esc hides) | Add-on |
| 12 | Closeable alert (with restore) | Add-on |

### Fixes in this version
- Quick tools was missing from the page router, so the sidebar link and the dropdown could not open it. Fixed.
- The add-on styles used colour variables that were never defined (`--card`, `--soft`, `--green`); cards had no background, and dark mode was broken. Fixed.
- The dismissible alert never actually hid (its `display:flex` overrode the `hidden` attribute). Fixed globally.
- The toast no longer overlaps the floating back-to-top button.
- `choosewise-intro.mp4` replaced with the animated 10-second intro (it was a 7-second still frame), with a poster image and `playsinline`.
- Theme preference storage is wrapped in try/catch so a blocked-storage browser doesn't break the page.
