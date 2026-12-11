# "How I build" redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Build Loop with a self-playing, four-step "one phone, four transformations" section.

**Architecture:** Static markup in `index.html` (`.hib` block inside `.about-build`), styles in a new self-contained block of `css/portfolio.css`, a small controller `ssHowIBuild` in `js/portfolio.js` that sets `data-step` (1-4) on `.hib`; all choreography is CSS keyed off `data-step`.

**Tech Stack:** Vanilla HTML/CSS/JS, container queries (`cqw`) for the phone, no libraries.

**Spec:** docs/superpowers/specs/2026-12-11-how-i-build-design.md

## Global Constraints
- Loop: 4 steps, ~3.4 s each; never pauses on hover; pauses off-screen and in hidden tabs.
- Palette: gold `var(--color-1)` (#ECC47E family), dark surfaces, `--line` borders; numerals `var(--font-2)`.
- Reduced motion: no auto-advance, no keyframes; steps still clickable.
- No new dependencies. No text smaller than ~11px rendered.

## Review Focus
- Hidden tab / scrolled away and back: loop resumes from the current step, timer bar in sync.
- Clicking a step mid-loop: jumps there, restarts that step's choreography, loop continues.
- Narrow phones (320-420px): stage above, accordion below, nothing overflows horizontally.
- Keyboard: steps are buttons, arrow keys move between them, focus ring visible.
- Screen readers: stage is aria-hidden, a text description is present, active step marked `aria-current`.

---

### Task 1: Remove the old Build Loop
**Files:** `index.html` (`.bls` block inside `.about-build`), `css/portfolio.css` (Build Loop rules from `.bl {` to before "Expertise with Hairline", plus the trailing `.bl`/`.wf`/`.ui` tail), `js/portfolio.js` (`SCENES`, `makeLoop`, `ssBuildLoop` and its call).
- [ ] Keep every `.about-*` rule, including the about responsive padding rules.
- [ ] Verify: `grep -c "bl__\|bls\|ssBuildLoop"` on the three files returns 0; `node --check js/portfolio.js` passes.

### Task 2: Markup
**Files:** `index.html` `.about-build`.
**Produces:** `.hib[data-step]`, `.hib__steps button[data-go="1..4"]`, `.hib__stage`, `.hib__bar` per step, `.hib__ph` phone with `.hb` blocks, `.hib__code` overlay, `.hib__card[data-for="1..4"]` evidence cards, `.hib__count[data-to]`.
- [ ] Steps: 01 Sketch / 02 Design / 03 Build / 04 Launch with plain line + tech chips.

### Task 3: Styles
**Files:** `css/portfolio.css` new block "HOW I BUILD".
- [ ] Desktop: 2 columns (steps 40% / stage 60%); <=900px stacked.
- [ ] Per-step states: wireframe (dashed, text hidden), design (filled), build (scan line + code via `clip-path` on `.hib__code`), launch (badges, toast, glow green).

### Task 4: Controller
**Files:** `js/portfolio.js` `ssHowIBuild()`.
- [ ] `go(n)` sets `data-step`, restarts choreography, updates `aria-current`, restarts timer bar; IntersectionObserver + visibilitychange gate the timer; count-up for `.hib__count` on step 4.
- [ ] Verify: `node --check js/portfolio.js`; open the page and watch two full loops at 1440px and 390px.
