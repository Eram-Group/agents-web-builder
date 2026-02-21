---
name: build-design
description: Build all sections from the design manifest produced by /plan-design. Spawns parallel build agents per section, then visually validates against Figma. Use when invoking "/build-design".
disable-model-invocation: true
agent: team
---

# Build Design

Build all page sections from `.claude/design-manifest.json`. Each section is built in parallel by a dedicated agent, then visually validated against Figma.

**Prerequisite**: `.claude/design-manifest.json` must exist. If not, instruct user to run `/plan-design` first.

---

## Phase 1: Load & Confirm

Read `.claude/design-manifest.json`. Present the build plan:

```
Project: <framework>, direction: <direction>
Ready to build N sections:
1. <ComponentName> — X images, <warnings or "no warnings">
2. ...
Proceed?
```

Wait for user confirmation.

---

## Phase 2: Build (Team)

### 2.1 Create Team & Tasks

```
TeamCreate(team_name="build-sections")
```

Create one task per section. Spawn each with `subagent_type="general-purpose"` and `team_name="build-sections"`.

### 2.2 Agent Task Template

Each agent receives this task (populated from manifest data):

```
Build the <section.name> component at <section.componentPath>.

## Design Reference
- Figma node: <section.figmaNodeId>
- Direction: <projectConfig.direction>
- Layout: <section.layoutNotes>
- Needs "use client": <section.needsClientDirective>

## Assets
<for each image in section.images:>
- `<image.codePath>` — <image.type>: <image.description>

## Shared Assets
<for each image in manifest.sharedImages:>
- `<image.codePath>`

## Text Content
<section.textContent as key-value pairs>

## Design Tokens
<manifest.globalTokens.colors as hex → class name>

## Warnings
<section.warnings, or "None">

## Page Context
<manifest.pageContext>
You are building section <order> of <total>.

## How to Build
1. **Get design reference:**
   - If the manifest provides `subNodes` for this section, call `get_design_context` on each sub-node ID separately (the full section would truncate).
   - Otherwise, call `get_design_context(nodeId="<section.figmaNodeId>")`.
2. Read `.claude/skills/build-design/references/cleanup-rules.md` and apply all transformations.
3. If direction is RTL, read `.claude/skills/build-design/references/rtl-cheatsheet.md`.
4. **CMS Readiness:** Extract ALL text and image paths into a single `const content = { ... }` object at the top of the file. Reference via `content.heading`, `content.cards[0].title`, `content.heroImage`, etc. No text or paths hardcoded in JSX — future Sanity integration becomes a single-point swap of the `content` object.
5. Build the component with clean semantic HTML and Tailwind.
6. **Polish pass** — Add motion per the "Bring the design to life" philosophy above and cleanup-rules.md Rule 10:
   - Hero/above-the-fold: `fadeInUp` keyframes with staggered delays
   - Below-the-fold sections: `data-reveal` attributes on key elements. Import `useScrollReveal` from `lib/use-scroll-reveal.ts`, attach the ref to the section wrapper, and add `"use client"` directive.
   - Hover states on all interactive elements (cards, buttons, links)
   - Floating animation on phone mockups / decorative images
   - Stagger repeated items with `transitionDelay`
7. Mark your task as completed when done.

## Design Philosophy
You are a senior frontend engineer translating a Figma design into clean, production-ready code. Preserve the design's visual intent while writing better code than Figma generates.

**Preserve from Figma** (the "what it looks like"):
- Content alignment (centered, top-aligned, bottom-aligned — match the design)
- Section proportions — if a section is compact/tall, keep that feel
- Relative sizing between elements (e.g., image takes ~40% of width, content takes ~60%)
- Visual hierarchy and spacing rhythm

**Improve freely** (the "how it's coded"):
- Use flex/grid over absolute positioning
- Add hover states, transitions, and micro-interactions
- Build responsive behavior from scratch — Figma only shows desktop
- Use `@theme` token classes, not hardcoded hex
- Use `<img>` tags, not `next/image`. Replace all localhost URLs with asset paths listed above

**Bring the design to life** (the "how it feels"):
Figma is static — you own how the design animates in the browser.
- **Page-load reveals**: Hero/above-the-fold elements use `fadeInUp` keyframes with staggered `animation-delay` (0s, 0.15s, 0.3s…)
- **Scroll reveals**: Below-the-fold sections use `data-reveal` attributes. Import `useScrollReveal` from `lib/use-scroll-reveal.ts` and attach to the section container. This requires `"use client"`.
- **Hover depth**: Cards lift (`hover:-translate-y-1 hover:shadow-lg`), buttons press (`hover:scale-[0.98]`), links transition color, icons brighten
- **Floating mockups**: Phone images and decorative elements use `animate-[float_4s_ease-in-out_infinite]`
- **Form polish**: Focus rings, input transitions, textarea character counters
- **Stagger pattern**: Repeated items (cards, steps) get `transitionDelay: ${index * 100}ms` on their `data-reveal` elements
- **Performance**: Only animate `transform` and `opacity`. Durations: 150–200ms hover, 400–800ms reveals
- **Restraint**: Motion should feel natural and purposeful. If a section is already visually rich, less animation is better. One well-orchestrated reveal beats scattered micro-interactions

**Spacing rules:**
- Snap Figma's arbitrary values to the nearest Tailwind class (`pt-[9px]` → `pt-2.5`, `gap-[27px]` → `gap-7`)
- But check proportions: if the Figma section is ~350px tall, don't add `py-16` (128px of padding alone). Use the Figma value as a guide for the right ballpark.
- For compact UI elements (buttons, toggles, badges, icon containers under ~60px): preserve Figma's exact dimensions. Use Tailwind when it matches exactly (`h-[44px]` → `h-11`), otherwise keep the arbitrary value.

- Fix obviously wrong assets directly, or ask the team lead if unsure
```

### 2.3 Monitor Progress

Monitor via `TaskList`. Address agent issues. When all complete, proceed to Phase 3.

---

## Phase 3: Integrate & Validate

### 3.1 Build Check

```bash
npm run build
```

Fix compilation errors. If an agent's component has errors, fix directly.

### 3.2 Visual Validation

```bash
npm run dev
```

Open Chrome at 1440x900, navigate to `localhost:3000`. For each section:

1. **Chrome screenshot**: Scroll to section, capture
2. **Figma screenshot**: `get_screenshot(nodeId="<section.figmaNodeId>")`
3. **Quality check** — not pixel-matching:
   - Does it look polished and professional?
   - Are key visual elements present (colors, typography, images, spacing)?
   - Is the layout clean?
   - Does the overall feel match the design intent?

Fix obvious issues directly. Escalate subjective design decisions to user.

---

## Phase 4: Code Review

After visual validation passes, read ALL component files together and review for:

### 4.1 Cross-Component Consistency
- **Naming**: `content` object keys follow the same conventions across files (e.g., all use `heading` not mix `heading`/`title`/`header`)
- **Container pattern**: All sections use the same container (`mx-auto max-w-7xl px-6 lg:px-24`) — no one-off variations
- **Section spacing**: Consistent `py-20` (or whatever `pageContext` specifies) across all sections
- **Color tokens**: No hardcoded hex for colors that exist in `@theme` tokens

### 4.2 Code Quality
- **Dead code**: Remove unused imports, variables, or CSS classes
- **Semantic HTML**: Correct use of `<section>`, `<nav>`, `<header>`, `<footer>`, `<h1>`-`<h6>` hierarchy
- **Accessibility**: Images have meaningful `alt` text (not empty string for decorative, descriptive for content), links have labels
- **Responsive**: No horizontal overflow on mobile — check for fixed widths that break small screens

### 4.3 Refactoring Opportunities
- **Shared patterns**: If 2+ sections use the same UI pattern (e.g., gradient button, card style), extract to a shared component only if it reduces meaningful duplication
- **Simplification**: Flatten unnecessary wrapper divs, consolidate redundant classes
- Do NOT over-abstract — only extract when the duplication is exact and in 3+ places

### 4.4 Motion & Interaction Consistency
- **Reveal pattern**: All below-the-fold sections should use the same `data-reveal` + `useScrollReveal` pattern — no one-off IntersectionObserver implementations
- **Hover timing**: All cards use the same `duration-200`, all buttons the same `duration-150` — no mixed durations for the same element type
- **Stagger increment**: Consistent `100ms` stagger across all repeated-item sections
- **No layout-shifting animations**: Verify no element animates `width`, `height`, `margin`, or `padding` — only `transform` and `opacity`
- **Shared utilities**: If scroll-reveal logic is duplicated in 3+ section components, ensure they all import from `lib/use-scroll-reveal.ts` rather than inlining their own observer

Apply fixes directly. Run `npm run build` after changes to verify nothing breaks.

---

## Rules

- NEVER `get_design_context` on nodes larger than a single section
- ALWAYS "image" variants, never "edit"
- **Content**: Do NOT copy Figma text. Act as a professional web content writer — write original, polished content appropriate for the project's purpose and language. Use Figma only as structural reference (what type of text goes where, how many items, relative length).
- **CMS Readiness**: ALL text and image paths go in a `const content = { ... }` at the top of each component. JSX only references `content.*`. This enables a single-point swap to Sanity queries later.
