---
name: plan-design
description: Analyze a Figma design, set up the project (layout, fonts, design tokens), organize all assets by section, detect issues, and produce a design manifest for the build-design skill. Use when invoking "/plan-design".
disable-model-invocation: true
argument-hint: <figma-url-or-node-id>
---

# Plan Design

Analyze a Figma page, set up the project, organize assets, and produce `.claude/design-manifest.json` — the handoff artifact for `/build-design`.

**Input**: `$ARGUMENTS` — Figma URL or raw node ID.
**Output**: Configured project + organized images + design manifest.

---

## Phase 1: Gather & Review

Get ALL content from every section, analyze everything for issues, and present a single comprehensive report before doing anything else.

### 1.1 Parse Input & Get Overview

Extract the Figma node ID from `$ARGUMENTS` (URL `node-id` param or raw ID, normalize `-` to `:`).

```
get_screenshot(nodeId="<page-id>")
get_metadata(nodeId="<page-id>")
```

NEVER call `get_design_context` on a full page — always use `get_metadata` first.

### 1.2 Identify Sections

From the metadata, enumerate top-level sections. Record: display name, PascalCase component name, node ID, node type (frame vs instance), approximate height, visual order.

**Naming**: Choose the clearest display name using heading text, visual purpose, content type, or Figma layer name — whichever is most descriptive. Names must be unique. Figma layer names can inform but are not authoritative.

**Instance nodes**: Appear as leaf nodes in metadata with no children. Their internals are only visible via `get_design_context`.

### 1.3 Parallel Section Gathering

Spawn one Task agent per section **in a single message** (all launch simultaneously). Use `subagent_type="Explore"` — agents only read Figma data, no file editing.

Each agent receives:

```
Analyze Figma section "<section-name>" (node ID: <section-node-id>).
This page uses the "image" variant — all components should show their flattened "image" property.

**Steps:**
1. Call `get_design_context(nodeId="<section-node-id>")`.
2. Call `get_screenshot(nodeId="<section-node-id>")`.
3. If the section is >1500px tall, use `get_metadata` to split into sub-nodes and fetch each via `get_design_context`. **Record the sub-node IDs** in your output (under LAYOUT) so they can be saved in the manifest for build agents.
4. The design context may return code with conditional rendering for both "edit" and "image" variants. ONLY analyze the code path where the property equals "image". Ignore all code, images, colors, and layout from the "edit" branch entirely.

**Issue detection — run these checks:**

1. **Multi-layer image scan:**
   a. Find every `<img>` tag in the design context output.
   b. For each `<img>`, identify its nearest parent `<div>` with explicit dimensions (w-[Xpx], h-[Ypx], size-[Xpx]).
   c. Group images that share the same parent container.
   d. If a parent container is ≤300px in either dimension AND has 2+ `<img>` tags → **BLOCKER**.
   e. If a parent container is >300px in both dimensions and images are at different positions → valid layout, not a blocker.
   Common fragments: logos, icons, badges, phone mockups with separate frame/screen/notch layers.

2. **Screenshot cross-check:** Compare the screenshot with the design context. If the screenshot shows a single cohesive visual (logo, icon, badge) but the code has multiple `<img>` tags composing it → fragment, apply scan above.

3. **Wrong-language content:**
   a. Check ALL image assets for baked-in text (badges, buttons, banners). Zoom into the screenshot or read the image URL description to verify language.
   b. Store badges (App Store, Google Play) are common offenders — verify the badge text matches the project language.
   c. Text in the wrong language baked into images → **BLOCKER**.

4. **Content issues:** Template text, placeholder data, wrong-industry copy → tag with prefix `CONTENT:` in the warnings list (e.g., "CONTENT: Body text is real estate — rewrite for Hajj/Umrah"). Do NOT report these as blockers.

5. **Layout notes:** Interactive elements needing "use client", complex positioning patterns → note as **WARNING**.

**Return your findings in EXACTLY this format (no prose, no extra sections):**

IMAGES:
- [url] | [description] | [dimensions if known]

TEXT:
- [element]: "[text string]"

COLORS (from "image" variant only):
- [hex] | [usage]

FONTS:
- [family] | [weight] | [sizes]

BLOCKERS:
- [issue] | [component name] | [node ID] | [details]
(or "None")

WARNINGS:
- [issue] | [details]
(or "None")

LAYOUT:
- [key pattern, one line each]

UI PATTERNS:
- Section padding: [value]
- Heading: [size + weight]
- Subtitle: [size + weight]
- Button: [height, radius, style]
- Card: [radius, border, padding]
(report what exists in this section, skip what doesn't)
```

### 1.4 Aggregate & Build Token Maps

Parse each agent's structured output, then:

- **Colors**: Merge all hex values from the COLORS section of each agent. Deduplicate. 3+ occurrences across sections → semantic token name (e.g., `primary`, `gold`). One-off colors noted as arbitrary values. Discard any colors that appear to come from "edit" variants (if an agent accidentally included them).
- **Fonts**: Union of all family + weight + size combinations from FONTS sections.
- **Shared images**: Compare IMAGES URLs across all agents. Same URL in 2+ sections → `shared/`.
- **Blockers**: Collect all items from BLOCKERS sections. These gate the workflow — user must fix in Figma.
- **Warnings**: Collect all items from WARNINGS sections, including CONTENT:-prefixed items. CONTENT: warnings are NOT shown to the user — record silently in manifest for build agents.
- **Page context**: Merge UI PATTERNS from all agents. For each pattern type, pick the most common value and snap to Tailwind's standard scale (e.g., `py-[80px]` → `py-20`). Write a concise `pageContext` string covering: section spacing, container, heading scale, button style, card style. Store in manifest.

### 1.5 Present Comprehensive Report

Present ONE report covering everything:

```
## Sections (N total)
1. <SectionName> (node X:Y) ~Hpx → SectionName.tsx
2. ...

## Language & Direction
Detected: <languages>. Direction: <ltr/rtl>. Change?

## Design Tokens
- Font: <family> (weights: <list>)
- Colors: N tokens (primary, gold, dark, ...)

## Issues

### Blockers (must fix in Figma before proceeding)
- [Section] Issue description

### Warnings (noted for build agents)
- [Section] Issue description

## No issues found
(if clean)

Proceed after resolving blockers?
```

**Content issues** (template text, placeholder data, wrong-industry copy) are NOT presented to the user. Record them silently in each section's `warnings` array with a `CONTENT:` prefix (e.g., "CONTENT: Body text is real estate template — write Hajj/Umrah content"). Build agents handle these automatically.

```
```

Wait for user to confirm sections, language, and resolve all blockers. Re-fetch affected sections if changes were made in Figma.

---

## Phase 2: Setup

### 2.1 Download Images

Organize into `public/images/<section-kebab>/` per section, `public/images/shared/` for cross-section images.

**Post-download validation (run for ALL images):**
1. Verify each file exists and is non-zero
2. Check actual file type vs extension using `file <path>`:
   - If `file` reports "SVG" but extension is `.png` → rename to `.svg`
   - If `file` reports "PNG/JPEG/WebP" but extension doesn't match → rename to correct extension
3. Update the manifest image paths to reflect any renames
4. Log: "Downloaded N images. Renamed X files with mismatched extensions."

### 2.2 Create Project Files

1. **`app/layout.tsx`**: `lang`, `dir`, font via `next/font/google` with all needed weights
2. **`app/globals.css`**: `@theme` block with color tokens. Font applied via:
   ```css
   * { font-family: var(--font-sans); }
   button, input, select, textarea { font-family: inherit; }
   ```
   (Form elements need explicit reset — browser UA stylesheets override `*`.)
3. **Component placeholders**: One per section
4. **`app/page.tsx`**: Import and render all sections in visual order

### 2.3 Write Manifest

Create `.claude/design-manifest.json` per `references/manifest-schema.json`. The manifest must be self-contained — a build agent needs ONLY the manifest + Figma node ID.

### 2.4 Verify & Summarize

```bash
npm run dev
```

Present: section count, image count per section, token count, warnings, and: "Manifest ready. Run `/build-design` to start."

---

## Rules

- NEVER `get_design_context` on a full page — always per section or smaller
- ALWAYS "image" variant, never "edit"
- Section names should be unique and descriptive — use heading text, visual purpose, or layer name as appropriate
- Instance nodes need `get_design_context` to see internals — metadata alone shows nothing
- Manifest must be self-contained
- Do NOT write component implementation code — only placeholders
- Do NOT start building — stop after manifest
