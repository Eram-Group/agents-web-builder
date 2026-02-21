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

### 1.3 Get Design Context for Every Section

For each section: `get_design_context` + `get_screenshot`. Do NOT stop to ask the user — gather everything first.

**Figma gotchas**:
- **Variants**: Components with "image"/"edit" variants return ALL variants with conditionals. Only extract data from the "image" variant — ignore "edit" entirely.
- **Large sections (>1500px)**: Use `get_metadata` to split into sub-nodes, then fetch each individually.

Collect from each section: image URLs, text content, colors (hex), font weights, layout structure.

### 1.4 Review All Content for Issues

Analyze all design context for issues:

1. **Multi-layer images**: Multiple absolutely-positioned `<img>` elements stacked in one small container = fragments that should be a single composited asset. User must flatten these in Figma.
2. **Wrong-language content**: Text baked into images (store badges, banners) that doesn't match the project language. User must swap in Figma.
3. **Placeholder/template text**: Generic text from unrelated industries, lorem ipsum, "Your Company" placeholders.
4. **Layout complexity**: Heavy overlapping, interactive elements needing `"use client"`, sections >1500px.

### 1.5 Build Token Maps

- **Colors**: Hex values with 3+ occurrences → semantic token name (e.g., `primary`, `gold`). One-off colors noted as arbitrary values.
- **Fonts**: Family name + all weights referenced.

### 1.6 Present Comprehensive Report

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
