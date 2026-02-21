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

## How to Build
1. **Get design reference:**
   - If the manifest provides `subNodes` for this section, call `get_design_context` on each sub-node ID separately (the full section would truncate).
   - Otherwise, call `get_design_context(nodeId="<section.figmaNodeId>")`.
2. Read `.claude/skills/build-design/references/cleanup-rules.md` and apply all transformations.
3. If direction is RTL, read `.claude/skills/build-design/references/rtl-cheatsheet.md`.
4. Build the component with clean semantic HTML and Tailwind.
5. Mark your task as completed when done.

## Design Philosophy
You are a web design expert, not a pixel copier. Figma output is a reference for design intent — colors, typography, layout, spacing — then build the cleanest version:
- Prefer Tailwind's standard spacing scale over Figma's arbitrary pixel values. Snap to nearest: `pt-[9px]` → `pt-2.5`, `gap-[27px]` → `gap-7`. Only use arbitrary values when no standard class fits.
- Use flex/grid over absolute positioning where logical.
- Use `@theme` token classes, not hardcoded hex.
- Use `<img>` tags, not `next/image`. Replace all localhost URLs with asset paths listed above.
- Fix obviously wrong assets (wrong language, placeholders) directly, or ask the team lead if unsure — never silently use broken assets.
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

## Rules

- **Quality over pixel-perfection.** Figma is a reference, not gospel. If a cleaner layout or better semantics exist — use them.
- NEVER `get_design_context` on nodes larger than a single section
- ALWAYS "image" variants, never "edit"
- **Content**: Do NOT copy Figma text. Act as a professional web content writer — write original, polished content appropriate for the project's purpose and language. Use Figma only as structural reference (what type of text goes where, how many items, relative length).
- **Placeholders**: Contact info, emails, phone numbers, links, and similar editable data must be defined in a `const` object at the top of the component — never hardcoded inline in JSX.
