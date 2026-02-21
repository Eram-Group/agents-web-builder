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

**Naming**: Figma layer names are often misleading. Derive display names from the **primary heading text** visible in section screenshots, not from layer names.

**Instance nodes**: Appear as leaf nodes in metadata with no children. Their internals are only visible via `get_design_context`.

### 1.3 Parallel Section Gathering

Spawn one Task agent per section **in a single message** (all launch simultaneously). Use `subagent_type="Explore"` — agents only read Figma data, no file editing.

Each agent receives:

```
Analyze Figma section "<section-name>" (node ID: <section-node-id>).

1. Call `get_design_context(nodeId="<section-node-id>")`.
2. Call `get_screenshot(nodeId="<section-node-id>")`.
3. If the section is >1500px tall, use `get_metadata` to split into sub-nodes and fetch each.
4. If design context has "image"/"edit" variants, ONLY extract from the "image" variant — ignore "edit".

Extract and return:
- **Images**: All localhost:3845 image URLs with descriptions
- **Text content**: All text strings (headings, body, labels, buttons)
- **Colors**: All hex color values used
- **Font weights**: All font weights referenced
- **Layout**: Flex directions, grids, key spacing, positioning patterns

Check for issues:
- **Multi-layer images**: Multiple absolutely-positioned `<img>` elements stacked in one small container = fragments needing Figma flatten. Report as BLOCKER.
- **Wrong-language content**: Text baked into images (badges, banners) in the wrong language. Report as BLOCKER.
- **Placeholder text**: Lorem ipsum, "Your Company", generic text from unrelated industries. Report as WARNING.
- **Layout complexity**: Heavy absolute positioning, interactive elements needing "use client", very tall sub-sections. Report as WARNING.

Return all findings in a structured summary.
```

### 1.4 Aggregate & Build Token Maps

Collect all agent results, then:

- **Colors**: Merge hex values across all sections. 3+ occurrences → semantic token name (e.g., `primary`, `gold`). One-off colors noted as arbitrary values.
- **Fonts**: Family name + all weights referenced across sections.
- **Shared images**: Same image URL appearing in multiple sections → goes to `shared/`.
- **Issues**: Compile all per-section blockers and warnings.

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

Organize into `public/images/<section-kebab>/` per section, `public/images/shared/` for cross-section images. Verify all downloads exist and are non-zero.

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
- Section names from heading text, not Figma layer names
- Instance nodes need `get_design_context` to see internals — metadata alone shows nothing
- Manifest must be self-contained
- Do NOT write component implementation code — only placeholders
- Do NOT start building — stop after manifest
