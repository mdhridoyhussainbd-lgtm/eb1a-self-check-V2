# EB-1A Self-Check (demo)

A free, private, animated self-check for the U.S. EB-1A green card, built for immigration law firm websites.

## The flow (4 quick steps, about 2 minutes)

1. **Field**: engineering & tech, science & research, business & startups, or arts, media & sports. Examples throughout are tailored to the field.
2. **Major award**: a one-time major international award.
3. **The 10 USCIS criteria on one page**: each rated *Yes, documented* / *Somewhat* / *Not yet*, with a live sticky meter that shows progress toward 3 strong areas.
4. **Acclaim**: international, national, regional or mostly local recognition.

Then the **report**:

- Animated score ring and an overall level (never "you qualify")
- All 10 criteria at a glance, plus what to gather next for each
- An EB-2 NIW suggestion when EB-1A looks less likely today
- **Lead form** (name, email, optional phone and best time, consent checkbox) that sends the report to the firm
- Book a consultation, print / save as PDF, start over

## Two versions

- **Version 1: Report**: the full report, with a simple form and a booking button at the end.
- **Version 2: Lead capture** (default): the same report, plus an offer banner at the top and a last section built to collect leads: why to contact an attorney, what the visitor gets free, a short form and a clear booking button.

Switch in the footer, or open `index.html?version=report` for Version 1. Change the default with `defaultVersion` in `data.js`. The offers in `leadPage` are examples: each firm chooses its own.

## Report gate (Version 2)

In Version 2 the 4 steps are free. Before the report opens, the visitor enters name and email. A separate newsletter box is never pre-ticked, so only people who tick it join the newsletter, and contact consent is required. Turn the gate on or off per version with `gate.versions` in `data.js`, and set the firm privacy page in `firm.privacyUrl`.

## Free checklist (Version 2)

The report offers a free PDF, `eb1a-evidence-checklist.pdf` (a DEMO DRAFT: the firm must review the wording). Visitors download it from the banner at the top of the report or from the card on the last page. Its text lives in `checklist-source.html`; print that page to PDF to rebuild it. No free review or free call is promised: the last page has only the checklist and a "Schedule a Consultation" button.

## Privacy

Answers stay in the browser tab (sessionStorage) and are cleared on "Start over". Nothing is sent unless the visitor submits the lead form **and** `firm.leadEndpoint` is set. In demo mode (`leadEndpoint: null`) nothing ever leaves the browser.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page shell |
| `style.css` | Design, themes, all animations, mobile layout, print styles |
| `app.js` | Flow, scoring, report, lead form |
| `data.js` | **All text and settings**: firm name, links, lead endpoint, themes, questions, examples, tips |

## Customize for a firm

Edit only `data.js`:

1. `firm.name`, `firm.bookingUrl`, and `firm.leadEndpoint` (any service that accepts a JSON POST, such as Formspree).
2. `defaultTheme` (`navy`, `teal` or `plum`), or add a theme in `style.css`.
3. Questions, examples and tips. **The firm's attorney must review and approve all wording before going live.**

Preview a theme with `index.html?theme=teal`.

## Accessibility and motion

- Works with keyboard and screen readers (real radio buttons, labeled groups, focus moves to each new step).
- All animation is turned off for visitors who set "reduce motion" in their system.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server. No build step.

## Notes

- Criteria follow the public list in 8 CFR 204.5(h)(3). All wording is original demo text.
- This is an educational demo. It is not legal advice and does not create an attorney-client relationship.

## Copyright

© 2026 Md Hridoy Hussain. All rights reserved. This code may not be copied, modified or redistributed without written permission.
