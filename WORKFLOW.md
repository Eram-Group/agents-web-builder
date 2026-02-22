# Figma-to-Code Workflow

Two commands turn a Figma page into a production Next.js site.

---

## Prerequisites

- **Node.js** (LTS) + `npm install` completed
- **Figma MCP server** connected in Claude Code
- **Chrome** with Claude extension (for visual validation in build phase)
- Figma design page URL (e.g., `https://www.figma.com/design/<fileKey>/<name>?node-id=<id>`)

### Figma Design Preparation

Before running `/plan-design`, prepare the Figma file:

1. **Flatten complex assets** into single "image" variants — logos, badges, phone mockups, icons that are made of multiple layers should have a pre-flattened version. The skill selects the "image" variant, never "edit".
2. **Use correct-language assets** — store badges (App Store, Google Play), banners with baked-in text must match the target language. Wrong-language images are flagged as blockers.
3. **Keep sections as top-level frames** — each top-level frame on the page becomes one React component. Name them descriptively.

---

## Step 1: Plan

```
/plan-design <figma-url>
```

**What happens:**
1. Fetches page metadata and screenshot from Figma
2. Identifies all top-level sections (name, node ID, height)
3. Spawns parallel Explore agents to analyze each section — extracts images, colors, fonts, detects issues
4. Caches raw Figma design context to `.claude/figma-snapshots/` (build agents read these instead of calling the API again)
5. Downloads all images to `public/images/<section>/`
6. Creates project files: `layout.tsx`, `globals.css` (with `@theme` tokens), `page.tsx`, component placeholders, scroll-reveal hook
7. Writes `.claude/design-manifest.json` — the handoff artifact

**You'll be asked to:**
- Confirm section list, language, and direction (LTR/RTL)
- Resolve any blockers (fragmented images, wrong-language assets) in Figma before proceeding

**Output:** Manifest ready. Project compiles and runs with placeholder components.

---

## Step 2: Build

```
/build-design
```

**What happens:**
1. Reads the manifest, shows the build plan, waits for confirmation
2. Creates a team of parallel build agents (one per section)
3. Each agent:
   - Reads cached Figma snapshot (not the API)
   - Applies 11 cleanup rules (Figma artifacts → clean Tailwind)
   - Writes original content (does NOT copy Figma text — uses Figma only for structure)
   - Adds motion: page-load animations, scroll reveals, hover states
   - Organizes all text/paths into a `const content = {}` object (CMS-ready)
4. Lead agent runs `npm run build` to catch compilation errors
5. Visual validation: screenshots each section in Chrome at 1440px, compares against Figma screenshot
6. Code review: checks cross-component consistency, semantics, accessibility, motion patterns

**Output:** Production-ready components with motion, correct tokens, responsive layout.

---

## What Gets Created

```
app/
  layout.tsx          # lang, dir, font config
  globals.css         # @theme tokens, scroll-reveal CSS, keyframes
  page.tsx            # imports all sections in order
  components/
    Hero.tsx          # one component per section
    Features.tsx
    ...
lib/
  use-scroll-reveal.ts  # "use client" hook for scroll animations
public/
  images/
    hero/             # images organized by section
    features/
    shared/           # cross-section images
.claude/
  design-manifest.json  # handoff artifact (routing table)
  figma-snapshots/      # cached Figma design context per section
```

---

## Key Conventions

| Convention | Detail |
|---|---|
| Components | React Server Components by default. `"use client"` only when needed. |
| Images | Standard `<img>` tags, not `next/image`. Paths from manifest. |
| Container | `mx-auto max-w-7xl px-6 lg:px-24` on all sections |
| Colors | `@theme` token classes (`text-primary`), never hardcoded hex for known tokens |
| Text | All text in `const content = {}` at top of file — JSX only references `content.*` |
| Motion | `fadeInUp` for hero, `data-reveal` for below-fold, staggered children, hover states |
| RTL | Logical properties (`ms-*`, `ps-*`, `start-*`), no `flex-row-reverse` |

---

## Recommendations

### Before Starting a New Project

1. **Clean previous project data** — delete `public/images/`, `.claude/design-manifest.json`, `.claude/figma-snapshots/`, and all components in `app/components/`. The starter template carries over from the last run.

2. **Review Figma with the designer** — 80% of build blockers come from unflatten assets (multi-layer logos, fragmented phone mockups). A 5-minute Figma prep pass saves significant rework.

### During Plan Phase

3. **Check the section list carefully** — renaming or reordering sections after the manifest is written means re-running `/plan-design`. Get it right the first time.

4. **Watch the image download log** — plan-design validates file types after download (SVG files with `.png` extension are common from Figma). It renames them automatically, but verify nothing was missed.

### During Build Phase

5. **Let all agents finish before intervening** — the team lead monitors progress. If one agent struggles, it messages the lead. Don't restart the build for a single section issue.

6. **Visual validation is a sanity check, not pixel-matching** — the quality bar is "polished and professional," not "identical to Figma." Proportions, colors, and hierarchy should match; exact pixel spacing won't.

### After Build

7. **Test mobile responsiveness** — the skills build for 1440px desktop first. Resize Chrome to 375px and scroll through. Fixed widths and absolute positioning from Figma are the usual culprits for overflow.

8. **Check `const content` objects** — build agents write original content (they're told not to copy Figma text). Review the content for tone, accuracy, and completeness before shipping.

### Architecture Notes

9. **The manifest is a routing table** — it maps sections to files, images, tokens, and snapshots. It does not store text content or full design data. Build agents read snapshots from disk.

10. **Figma snapshots are disposable** — they're regenerated every time `/plan-design` runs. Don't edit them manually. If a section's Figma design changes, re-run `/plan-design` to refresh.

11. **Cleanup rules are the single source of truth** — all 11 transformation rules live in `.claude/skills/build-design/references/cleanup-rules.md`. If you need to change how Figma output gets cleaned up, edit that file. Build agents read it during every build.
