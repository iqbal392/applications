# Island Innovators Applications Design System

## 1. Atmosphere & Identity

A focused Caribbean innovation intake surface: dark, editorial, and premium, with warm parchment form panels and electric-yellow accents. The signature is the black-to-yellow glow system paired with serif hero typography and rounded form cards.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
|------|-------|-------|------|-------|
| Surface/primary | `--background` | #FFFFFF | #060606 | App background, root chooser, success screens |
| Surface/form | `--application-form-surface` | #F3EDE0 | #26211E | Form shells, application cards |
| Surface/elevated | `--card` | #FFFFFF | #1A1A1A | Inner form cards, dialogs, dropdowns |
| Text/primary | `--foreground` | #181D27 | #FFFFFF | Headings and primary copy |
| Text/secondary | `--application-muted-text` | #535862 | #A6A6A6 | Helper copy, descriptions |
| Text/tertiary | `--muted-foreground` | #717680 | #6D6D6D | Placeholder and subdued text |
| Border/default | `--border` | #D5D7DA | rgba(255,255,255,0.1) | Inputs, cards, panels |
| Accent/primary | `--application-accent` | #EEFF00 | #EEFF00 | CTAs, glows, selected marks |
| Status/success | `--application-success` | #00804D | #00804D | Completed step icon |
| Status/error | `--destructive` | #D95656 | #D95656 | Field errors |

### Rules

- Electric yellow is reserved for primary actions, highlight strokes, and glow atmosphere.
- Beige surfaces hold form content; black surfaces hold navigation, success, and chooser context.
- Existing Figma-exported raw values are accepted debt while flows are preserved.

## 3. Typography

### Scale

| Level | Size | Weight | Line Height | Tracking | Usage |
|-------|------|--------|-------------|----------|-------|
| Display | 64px desktop / 32-44px mobile | 400 | 1.05-1.12 | 0 | Route hero titles |
| H1 | 40-48px | 400 | 1.12 | 0 | Form section titles |
| H2 | 28-36px | 400 | 1.12 | 0 | Card titles |
| Body | 16px | 400 | 1.5-1.75 | 0 | Default text |
| Body/sm | 14px | 400-600 | 1.4-1.5 | 0 | Labels and buttons |
| Caption | 12-13px | 400-600 | 1.3 | 0.16em when uppercase | Step and metadata labels |

### Font Stack

- Primary: Public Sans, sans-serif.
- Serif: Instrument Serif, serif.
- Utility: Inter, sans-serif for numeric or legacy input fragments.

### Rules

- Public Sans owns forms, labels, inputs, and buttons.
- Instrument Serif owns page and card headlines.

## 4. Spacing & Layout

### Base Unit

All spacing derives from a base of 4px.

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Tight icon/label gaps |
| `--space-2` | 8px | Compact inline gaps |
| `--space-3` | 12px | Button/input padding |
| `--space-4` | 16px | Mobile card padding |
| `--space-6` | 24px | Default card padding |
| `--space-8` | 32px | Section groups |
| `--space-10` | 40px | Desktop form padding |
| `--space-12` | 48px | Hero/form panel gap |
| `--space-16` | 64px | Desktop section rhythm |

### Grid

- Max content width: 1160px for chooser, 1344-1440px for application flows.
- Breakpoints: mobile below 768px, desktop at 768px and above, wide layout at 1024px and above.

### Rules

- Full-height pages use `min-h-[100dvh]` for viewport stability.
- Forms keep the original desktop sidebar plus mobile horizontal stepper pattern.

## 5. Components

### Application Chooser Card

- **Structure**: Next `Link` card with metadata, serif title, description, and circular SVG affordance.
- **Variants**: member, partner.
- **Spacing**: `--space-6` mobile, `--space-8` desktop.
- **States**: default, hover translate, focus ring.
- **Accessibility**: full-card link, visible focus, text contrast against parchment surface.
- **Motion**: 200ms transform only.

### Multi-step Form Shell

- **Structure**: dark hero/context panel plus parchment form shell and white inner card.
- **Variants**: member four-step flow, partner three-step flow.
- **Spacing**: `--space-6` to `--space-12` depending breakpoint.
- **States**: active, completed, inactive, error, submitting.
- **Accessibility**: labels on required fields, validation messages under fields, keyboard-reachable controls.
- **Motion**: soft page/step entry via opacity and transform.

### Stepper

- **Structure**: desktop vertical icon rail and mobile horizontal progress rail.
- **Variants**: active, inactive, completed.
- **Spacing**: 12px icon-to-copy gap, 24px step padding.
- **States**: opacity-reduced inactive, green completed icon, white active icon surface.
- **Accessibility**: visual progress is supplemental to form headings.
- **Motion**: no decorative motion.

### Success Screen

- **Structure**: dark full-screen success page with logo, headline, supporting copy/card, confetti canvas.
- **Variants**: member copy, partner next-steps card.
- **Spacing**: 24px mobile gaps, 40-64px desktop gaps.
- **States**: entry animation, reduced-motion disabled animation.
- **Accessibility**: confetti canvas is `aria-hidden`; reduced motion respected.
- **Motion**: opacity, transform, and filter only.

## 6. Motion & Interaction

### Timing

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 150-200ms | ease-out | Button/card hover |
| Standard | 420ms | cubic-bezier(0.16, 1, 0.3, 1) | Step entry |
| Emphasis | 620-760ms | cubic-bezier(0.16, 1, 0.3, 1) | Page/success entry |

### Rules

- Animate only `transform`, `opacity`, and `filter`.
- Respect `prefers-reduced-motion` for page, step, and success animations.

## 7. Depth & Surface

### Strategy

Mixed: parchment panels use subtle borders and shadows; dark pages use glow, rings, and tonal shifts.

| Level | Value | Usage |
|-------|-------|-------|
| Subtle | `0 1px 1px rgba(10,13,18,0.05)` | Inputs |
| Default | `0 4px 2px rgba(0,0,0,0.05)` | Form cards |
| Prominent | `0 24px 80px rgba(0,0,0,0.28)` | Chooser cards |

## 8. Accessibility Constraints & Accepted Debt

### Constraints

- Target WCAG 2.2 AA for new UI.
- Every new interactive element must have a visible focus state.
- Reduced motion must be respected for non-essential animation.

### Accepted Debt

| Item | Location | Why accepted | Owner / Exit |
|------|----------|--------------|--------------|
| Figma-exported raw hex and arbitrary Tailwind values | `src/app/App.tsx`, `src/app/member/App.tsx`, imported form components | Required to preserve existing visual behavior while merging apps | Consolidate into primitives during a dedicated UI refactor |
| Legacy country emoji fallback | `src/app/member/App.tsx` | Existing member fallback only appears when flag CDN has no ISO image; backend behavior unaffected | Replace with SVG fallback in a visual cleanup pass |
