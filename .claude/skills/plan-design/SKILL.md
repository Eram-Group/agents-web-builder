---
name: plan-design
description: Analyze a Figma design, set up the project (layout, fonts, design tokens), organize all assets by section, detect issues, and produce a design manifest for the build-design skill. Use when invoking "/plan-design".
disable-model-invocation: true
argument-hint: <figma-url-or-node-id>
---

# Plan Design

Analyze a Figma page design, set up the project's layout, fonts, and design tokens, organize all image assets into section-scoped folders, identify potential issues, and produce a structured manifest at `.claude/design-manifest.json`. This manifest is the handoff artifact for the `/build-design` skill.

**Input**: `$ARGUMENTS` - a Figma URL or raw node ID.

**Output**: `.claude/design-manifest.json` + configured project + organized images + skeleton app.

---

## Phase 1: Parse and Discover Design

### 1.1 Parse Input

Extract the Figma node ID from `$ARGUMENTS`:
- URL format: parse the `node-id` query parameter (e.g., `4699-564` becomes `4699:564`)
- Raw ID: normalize `-` to `:`

### 1.2 Capture Reference Screenshot

```
get_screenshot(nodeId="<page-id>")
```

Save this as the ground truth for the entire design.

### 1.3 Get Page Structure

ALWAYS use `get_metadata` first. NEVER call `get_design_context` on a full page.

```
get_metadata(nodeId="<page-id>")
```

This returns the XML tree with each top-level section's node ID, name, type, position, and dimensions.

### 1.4 Identify Sections

From the metadata, enumerate every top-level section. For each, record:
- Display name (human-readable)
- Component name (PascalCase)
- Figma node ID
- Node type (frame vs instance)
- Approximate height in pixels
- Visual order (top to bottom)

**Naming rule**: Figma layer names are often misleading (e.g., a layer named "Key Features" may actually be the "Why Choose Us" section). To get accurate names, cross-reference with section screenshots. Derive the display name from the **primary heading text** visible in the section, never from the Figma layer name alone.

**Instance nodes**: Sections that are Figma `instance` nodes (not `frame`) appear as single leaf nodes in metadata with no visible children. Their internal structure is only revealed by `get_design_context`. Note which sections are instances — you will need `get_design_context` to assess their complexity and image count.

### 1.5 Present to User for Confirmation

Show the section list and language choice in a single prompt, then wait for approval:

```
Discovered N sections:
1. <SectionName> (node X:Y) ~Hpx --> SectionName.tsx
2. ...

Languages: Arabic and English (default). Change?
Proceed with these sections?
```

If the user specifies different languages, record them in `projectConfig.languages`. If more than one language is specified, set `projectConfig.usesLangProp` to `true` so build agents know to make components multilingual.

Do NOT continue until the user confirms.

---

## Phase 2: Deep Section Analysis

For each confirmed section, gather detailed information.

### 2.1 Get Design Context per Section

Call `get_design_context(nodeId="<section-id>")` for each section.

**Large sections (>1500px height)**: Use `get_metadata` on the section first to identify sub-nodes. Then fetch sub-nodes individually (e.g., heading area + each card/row separately). For the manifest's `layoutNotes`, describe the overall section structure and how the sub-parts compose together.

**Variant filtering**: Components with variants (e.g., "image" and "edit") return code for ALL variants with conditional rendering (`{isEdit && ...} {isImage && ...}`). Only extract data from the "image" variant — ignore the "edit" variant entirely. This dramatically reduces noise in the output.

Collect from each section:
- All `localhost:3845` image URLs
- All text content (strings in whatever language the design uses)
- All colors used (hex values)
- All font weights referenced
- Layout structure (flex directions, grids, key measurements)

### 2.2 Get Section Screenshots

For each section:
```
get_screenshot(nodeId="<section-id>")
```

---

## Phase 3: Asset Organization

### 3.1 Plan Image Folder Structure

Create a folder per section under `public/images/`:

```
public/images/
  <section-kebab-name>/   # One folder per section
  shared/                 # Cross-section: logo, social icons, etc.
```

Folder names are derived from section names in kebab-case.

Rules:
- Image used in one section -> that section's folder
- Image used in multiple sections -> `shared/`

### 3.2 Download Images

Download all images from Figma localhost URLs into their section folders:

```bash
mkdir -p public/images/<section-folder> public/images/shared
curl -sS -o public/images/<section>/<name>.<ext> "<localhost-url>"
```

### 3.3 Verify All Images

After downloading:
- Every image referenced in design context exists on disk
- No broken or zero-byte files
- No orphaned images not referenced by any section
- "image" vs "edit" variant correctly selected (image = single composited image; edit = many fragments — always use "image")

---

## Phase 4: Issue Detection

Analyze for potential build blockers before setting up the project.

### 4.1 Color Audit

Build the color token map from all hex colors found across sections:
- **3+ occurrences**: assign a semantic token name (e.g., `primary`, `dark`, `gold`)
- **One-off colors**: note as arbitrary values `text-[#hex]`

This map becomes the `@theme` block in `globals.css` and the `globalTokens.colors` in the manifest.

### 4.2 Font Audit

Identify from the design:
- **Font family** used (e.g., IBM Plex Sans Arabic, Inter, etc.)
- **All font weights** referenced (300, 400, 500, 600, 700, etc.)

These will be configured in `layout.tsx` in Phase 5.

### 4.3 Template / Placeholder Text Detection

Check all text content for placeholder or template text that doesn't match the app's domain. Common signs:
- Text about real estate, food delivery, or other unrelated industries in a non-matching app
- Lorem ipsum or generic "Your Company" placeholders
- Headings or descriptions that reference a different product category

Flag any template text as a **Warning** — the build agent will reproduce it literally if not caught here. Include it in the section's `warnings` array so the build agent (or user) knows to replace it.

### 4.4 Layout Complexity Warnings

Flag sections that need special attention:
- Heavy overlapping/absolute positioning
- Interactive elements requiring `"use client"`
- Sections >1500px height (may need sub-splitting)

### 4.5 Report Issues to User

Present all findings to the user in chat, categorized by severity:
- **Blocker**: Missing images, font family not available in next/font — must resolve before continuing
- **Warning**: Complex layouts, very tall sections — added to `section.warnings` in the manifest
- **Info**: Optimization suggestions, directionality considerations

Resolve all blockers before proceeding to Phase 5. Do NOT write blockers/info to the manifest — report them in chat only. Per-section warnings (including template text) are stored in each section's `warnings` array.

---

## Phase 5: Plan and Create Project Structure

### 5.1 Plan Project Structure

Based on the design analysis, determine the optimal project structure:
- Component directory and file path for each section
- Image directory structure (already organized in Phase 3)
- Layout file path and configuration
- Globals/CSS file path and tokens
- Page file path and section wiring
- Any shared utilities needed (e.g., if multiple sections share a common pattern)

### 5.2 Present Structure to User

Show the full proposed directory tree and wait for confirmation:

```
Proposed project structure:
app/
  layout.tsx            (lang, dir, font config)
  globals.css           (@theme tokens: N colors)
  page.tsx              (imports all N sections)
  components/
    HeroSection.tsx
    KeyFeatures.tsx
    ...
public/
  images/
    hero/               (3 images)
    features/           (6 images)
    shared/             (4 images)
.claude/
  design-manifest.json

Proceed with this structure?
```

Do NOT create any files until the user confirms.

### 5.3 Create Project Files

After user confirmation, create the full project structure:

1. **`app/layout.tsx`**: Set `lang`, `dir`, import the font from `next/font/google` (or `next/font/local`) with all needed weights, apply globally
2. **`app/globals.css`**: Add `@theme` block with all color tokens from the color audit. Apply font globally via `* { font-family: var(--font-sans) }` or equivalent
3. **Component placeholders**: For each section, create a placeholder:
   ```tsx
   export default function SectionName() {
     return <section>{/* TODO: implement from design manifest */}</section>;
   }
   ```
4. **`app/page.tsx`**: Import and render all section components in visual order

### 5.4 Write Design Manifest

Create `.claude/design-manifest.json` following the schema in `references/manifest-schema.json`.

The manifest must contain:
- **projectConfig**: framework, language, direction, supported languages
- **globalTokens**: color map (hex → token name) + font info (family, weights)
- **sharedImages**: images used across multiple sections (codePath + description)
- **sections**: per-section info (componentPath, figmaNodeId, images, textContent, layoutNotes, warnings)

A build agent should need ONLY the manifest + Figma node ID to build a section.

### 5.5 Verify App Compiles

```bash
npm run dev
```

Confirm app starts without errors.

### 5.6 Present Summary

Display:
1. Project structure created (directories, files)
2. Configuration (language, direction, font, token count)
3. Section count and names
4. Image count per section
5. Any warnings per section
6. Manifest file location
7. Confirmation: "Manifest ready. Run `/build-design` to start building."

---

## Rules

- NEVER call `get_design_context` on a full page node - always per section or smaller
- ALWAYS use "image" variants, never "edit" variants
- ALWAYS set up project files (layout, globals, tokens) based on design analysis before generating manifest
- ALWAYS wait for user confirmation after presenting sections (Phase 1.5)
- ALWAYS resolve blockers before finalizing manifest (Phase 4.5)
- ALWAYS derive section display names from the primary heading text, never from the Figma layer name
- When `get_design_context` returns variant-toggled code, only extract data from the "image" variant — ignore the "edit" variant entirely
- For instance nodes, always call `get_design_context` to see internals — metadata alone shows no children
- The manifest must be self-contained - a build agent needs ONLY the manifest + Figma node ID
- Do NOT write any component implementation code - only placeholders
- Do NOT start the build-design workflow - stop after manifest is generated
