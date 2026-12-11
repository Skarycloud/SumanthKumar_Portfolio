# "How I build" redesign: design

## Intent
The current Build Loop (3 auto-playing stories x 4 steps, ~50 s, dense mini-UIs,
two rows of tabs) is bland, slow and hard for non-technical visitors to follow.
Replace it with a premium, eye-catching section that a non-technical visitor
understands in seconds, while still showing real technical substance.

## Goals
- Understood at a glance: plain-English step titles, technical detail secondary.
- One short loop (~12-14 s), plays by itself, never pauses on hover.
- One memorable moment: an "X-ray" scan line turns the finished screen into code.
- Matches the site: dark, gold accent (#ECC47E), DM Serif numerals, Inter/Public Sans.
- Works on phones; reduced-motion users get still frames and manual steps.

## Non-goals / anti-goals
- No scroll-jacking, no WebGL, no new libraries (site is vanilla JS + CSS).
- No tiny unreadable text, no multiple stories to wade through.

## Approaches
1. **One object, four transformations (picked).** A single phone screen (a cafe
   menu app, echoing eMenu) morphs: Sketch -> Design -> Build (X-ray to code) ->
   Launch. Self-playing loop, steps clickable.
2. Horizontal-scroll numbered cards: polished but generic.
3. Cursor "lens" peeking at the code under a finished product: eye-catching but
   not a step story, awkward on touch. Its idea is folded into step 3.
User chose 1, self-playing (not scroll-driven), and no pause on hover.

## Design
- Full-width panel. Left: four steps as an accordion (big serif number, title,
  one plain line, small tech chips); the active one is open with a gold timer
  bar. Right: stage with the phone, a giant faint step numeral behind it, a
  soft gold glow, and two floating "evidence" cards per step.
- Steps: 01 Sketch (dashed wireframe draws in) / 02 Design (colour, type and
  dishes fill in, cursor tweaks the button) / 03 Build (gold scan line sweeps,
  code revealed underneath, tests/API badges) / 04 Launch (Play Store badge,
  order notification, users count up).
- Footer line: the same four steps power apps, websites and AI automations.
- Runs only in view and in a visible tab; replaces the old .bls/.bl markup,
  CSS and JS entirely.

## Left to the builder
Exact copy, timings, card contents, colours of the illustrated dishes.
