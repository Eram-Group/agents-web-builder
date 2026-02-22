---
name: build-design
description: Build all sections from the design manifest produced by /plan-design. Spawns parallel build agents per section, then visually validates against Figma. Use when invoking "/build-design".
disable-model-invocation: true
agent: team
compatibility: Claude Code. Requires .claude/design-manifest.json from /plan-design.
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
- Figma file key: <figmaSource.fileKey>
- Figma node: <section.figmaNodeId>
- Direction: <projectConfig.direction>
- Notes: <section.notes>
- Needs "use client": <section.needsClientDirective>

## Assets
<for each image in section.images:>
- `<image.codePath>` — <image.type>: <image.description>

## Shared Assets
<for each image in manifest.sharedImages:>
- `<image.codePath>`

## Design Tokens
<manifest.globalTokens.colors as hex → class name>

## Content Rewriting
<for each item in section.contentNotes:>
- <note>
Write original, polished content for a <pageContext.projectPurpose>.
Do NOT copy Figma text. Use Figma only for structure (element count, type, length).

## Build Warnings
<for each item in section.warnings (non-CONTENT):>
- <warning>

## Page Context
<manifest.pageContext>
You are building section <order> of <total>.

## How to Build
1. Read the cached design context from `<section.figmaSnapshotPath>`.
   If subNodes exist, read each sub-node snapshot file.
   Only call `get_design_context` as fallback if no snapshot exists.
2. Read `.claude/skills/build-design/references/cleanup-rules.md` and apply all 11 rules.
3. If direction is RTL, read `.claude/skills/build-design/references/rtl-cheatsheet.md`.
4. Define ALL text and image paths in `const content = { ... }` at the top. No text or paths inline in JSX.
5. Build the component with clean semantic HTML and Tailwind.
   Preserve the design's visual hierarchy, proportions, and alignment from Figma.
6. Fix obviously wrong assets directly, or ask the team lead if unsure.
7. Mark your task as completed when done.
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
2. **Figma screenshot**: `get_screenshot(nodeId="<section.figmaNodeId>", fileKey="<figmaSource.fileKey>")`
3. **Quality check** — not pixel-matching:
   - Does it look polished and professional?
   - Are key visual elements present (colors, typography, images, spacing)?
   - Is the layout clean?
   - Does the overall feel match the design intent?

Fix obvious issues directly. Escalate subjective design decisions to user.

---

## Phase 4: Code Review

Read ALL component files. Apply `.claude/skills/build-design/references/code-review-checklist.md`. Fix issues, then run `npm run build`.

---

## Rules

- NEVER `get_design_context` on nodes larger than a single section
- ALWAYS "image" variants, never "edit"
- **Content**: Do NOT copy Figma text. Write original, polished content for the project's purpose and language. Use Figma only for structure (element count, type, length).
- **CMS Readiness**: ALL text and image paths go in `const content = { ... }` at the top. JSX only references `content.*`.
