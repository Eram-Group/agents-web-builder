---
name: build-design
description: Build all sections from the design manifest produced by /plan-design. Spawns parallel build agents per section, then visually validates against Figma. Use when invoking "/build-design".
disable-model-invocation: true
agent: team
---

# Build Design

Build all page sections from the design manifest at `.claude/design-manifest.json`. Each section is built in parallel by a dedicated agent. After all sections complete, visually validate the running site against the Figma design.

**Prerequisite**: `.claude/design-manifest.json` must exist. If it does not, instruct the user to run `/plan-design <figma-url>` first.

## Prerequisites

1. Read `.claude/CLAUDE.md` for workflow reference.
2. Read `.claude/design-manifest.json` to load the full build plan.
3. Read `.claude/skills/build-design/references/cleanup-rules.md` for Figma output transformations.

---

## Phase 1: Load Manifest

### 1.1 Read Manifest

Read `.claude/design-manifest.json`. If it does not exist, instruct the user to run `/plan-design <figma-url>` first and STOP.

### 1.2 Present Build Plan

```
Project: <projectConfig.framework>, direction: <projectConfig.direction>
Ready to build N sections:
1. <ComponentName> - X images, <warnings or "no warnings">
2. ...
Proceed?
```

Wait for user confirmation.

---

## Phase 2: Build Sections (Team)

### 2.1 Create Team

```
TeamCreate(team_name="build-sections")
```

### 2.2 Create Tasks from Manifest

For each section in the manifest, create a task with the description generated from its entry.

### 2.3 Section Agent Task Template

Each agent receives this task (populated from manifest data):

```
Build the <section.name> component.

## Context
Read `.claude/CLAUDE.md` for workflow reference.
Read `.claude/skills/build-design/references/cleanup-rules.md` for all cleanup transformations.

## Project Config
- **Framework**: <projectConfig.framework>
- **Direction**: <projectConfig.direction>

## Section Details
- **Component file**: <section.componentPath>
- **Figma node ID**: <section.figmaNodeId>
- **Layout**: <section.layoutNotes>
- **Needs "use client"**: <section.needsClientDirective>

## Images Available
<for each image in section.images:>
- `<image.codePath>` - <image.type>: <image.description>

## Shared Images Available
<for each image in manifest.sharedImages:>
- `<image.codePath>`

## Text Content
<section.textContent formatted as key-value pairs>

## Design Tokens
<manifest.globalTokens.colors formatted as hex -> class name>

## Warnings
<section.warnings, or "None">

## Build Steps
1. Call `get_design_context(nodeId="<section.figmaNodeId>")` to get the full design spec.
2. If the section is too large, use `get_metadata` to split into sub-nodes and fetch each.
3. Use the `figma:implement-design` skill for structured Figma-to-code translation.
4. Use the `frontend-design` skill for high design quality.
5. Apply ALL cleanup rules from `.claude/skills/build-design/references/cleanup-rules.md`.
6. Replace all image references with the paths listed above - no localhost URLs.
7. Use standard `<img>` tags (NOT next/image).
8. Keep as React Server Component unless `needsClientDirective` is true.
9. If direction is RTL, use logical CSS properties (ms-*/me-*/ps-*/pe-*/start-*/end-*).
10. Mark your task as completed when done.
```

### 2.4 Spawn Agents

For each task, spawn with `subagent_type="general-purpose"` and `team_name="build-sections"`.

### 2.5 Monitor Progress

Monitor via `TaskList`. Address agent issues. When all complete, proceed to Phase 3.

---

## Phase 3: Integration Check

### 3.1 Build Check

```bash
npm run build
```

Fix TypeScript or compilation errors. If an agent's component has errors, fix directly or reassign.

### 3.2 Dev Server

```bash
npm run dev
```

Confirm app starts and all sections render.

---

## Phase 4: Visual Validation

### 4.1 Open Chrome

```
tabs_context_mcp(createIfEmpty=true)
tabs_create_mcp()
resize_window(width=1440, height=900, tabId=<tab-id>)
navigate(url="http://localhost:3000", tabId=<tab-id>)
```

### 4.2 Compare Each Section

For each section (in order):

1. **Chrome screenshot**: Scroll to section, capture with `computer(action="screenshot")`
2. **Figma screenshot**: `get_screenshot(nodeId="<section.figmaNodeId>")`
3. **Compare**: Layout, typography, colors, images, text alignment, directionality

### 4.3 Report Results

If discrepancies found:
- Report each: section name, what's wrong, both screenshots
- Do NOT silently fix - let user decide

If everything matches:
- Confirm completion with summary

---

## Rules

- NEVER start building without a valid manifest at `.claude/design-manifest.json`
- NEVER call `get_design_context` on a node larger than a single section
- ALWAYS use "image" variants over "edit" variants
- NEVER leave `localhost` URLs in component code
- NEVER use `next/image` - use standard `<img>` tags
- ALWAYS use Tailwind @theme token classes instead of hardcoded hex
- Keep components as RSC unless manifest flags `needsClientDirective: true`
- Preserve text content exactly as it appears in Figma
- ALWAYS present build plan to user and wait for confirmation
- ALWAYS visually validate in Chrome against Figma
- ALWAYS report visual discrepancies to user
