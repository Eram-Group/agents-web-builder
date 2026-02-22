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
Project: <framework>, locales: ar, en (default: <defaultLocale>)
Ready to build N sections:
1. <ComponentName> — X images, <warnings or "no warnings">
2. ...
Proceed?
```

If `generatedAt` is older than 24 hours, add: "Manifest is >24h old. Project state may be stale. Consider re-running /plan-design."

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
- Locales: ar, en (default: <projectConfig.defaultLocale>)
- Notes: <section.notes>
- Needs "use client": <section.needsClientDirective>

## Assets
<for each image in section.images:>
- `<image.codePath>` — <image.type>: <image.description>

## Shared Assets
<for each image in manifest.sharedImages:>
- `<image.codePath>`

## Shared Components
<for each in manifest.sharedComponents:>
- `<componentPath>` — <description>
Import these. Do not recreate them.

## Design Tokens
<manifest.globalTokens.colors as hex → class name>

## Content Rewriting
<for each item in section.contentNotes:>
- <note>
Write original, polished content for a <pageContext.projectPurpose>.
Do NOT copy Figma text. Use Figma only for structure (element count, type, length).
Write content in BOTH Arabic and English.
Arabic: formal Modern Standard Arabic. English: natural professional marketing copy — NOT a literal translation.

## Build Warnings
<for each item in section.warnings (non-CONTENT):>
- <warning>

## Page Context
<manifest.pageContext>
You are building section <order> of <total>.

## Design Judgment
Your goal is a correct product, not a faithful copy. The design is your reference, not your spec.
- If a directional element points wrong for the page direction, fix it.
- When told "don't use asset X" — keep the visual design, only replace the broken part.
- After any modification, verify it didn't break something adjacent.

## How to Build
1. Plan first. Read snapshot, notes, warnings. Before writing code, outline:
   layout strategy, design corrections needed, SVG viewBox checks.
2. Read the cached design context from `<section.figmaSnapshotPath>`.
   If subNodes exist, read each sub-node snapshot. Only call `get_design_context` as fallback.
3. Verify your section images exist at the paths in Assets. If missing, tell team lead.
4. Read `.claude/skills/build-design/references/cleanup-rules.md`.
5. Read `.claude/skills/build-design/references/rtl-cheatsheet.md` (ALWAYS — both directions are active).
6. Write translations for this section:
   - `messages/ar/<ComponentName>.json` — Arabic content
   - `messages/en/<ComponentName>.json` — English content
   Key structure: flat keys (no namespace wrapper — filename IS the namespace).
   Read existing file first if it exists, then write. Arabic: formal MSA. English: natural professional copy.
7. Build the component using `getTranslations('<ComponentName>')` for server components
   or `useTranslations('<ComponentName>')` for client components.
   Image paths go directly in JSX (not translated).
   Use ONLY logical CSS properties (ms-*, me-*, ps-*, pe-*, start-*, end-*, text-start, text-end).
   Never use physical directional classes (ml-*, mr-*, pl-*, pr-*, left-*, right-*, text-left, text-right).
   Directional icons (arrows, chevrons): use `rtl:-scale-x-100` to auto-flip per locale.
8. Self-validate: call `get_screenshot(nodeId="<section.figmaNodeId>", fileKey="<figmaSource.fileKey>")`.
   Compare your code's layout, element order, alignment, and directional elements
   against the screenshot. Fix discrepancies.
9. Mark task completed.
```

### 2.3 Monitor Progress

Monitor via `TaskList`. Address agent issues. When all complete, proceed to Phase 3.

---

## Phase 3: Integrate & Validate

### 3.0 Merge Translations

Merge per-section translation files into unified locale files:
- Read all `messages/ar/*.json`, combine into `messages/ar.json` keyed by filename stem
- Read all `messages/en/*.json`, combine into `messages/en.json` keyed by filename stem
- Delete the per-section directories

### 3.1 Build Check

```bash
npm run build
```

Fix compilation errors. If an agent's component has errors, fix directly.

### 3.2 Visual Validation

```bash
npm run dev
```

Open Chrome at 1440x900. Validate BOTH locales. For each section:

1. **Default locale** (`localhost:3000/<defaultLocale>`): Scroll to section, capture Chrome screenshot.
   Compare against Figma screenshot: `get_screenshot(nodeId="<section.figmaNodeId>", fileKey="<figmaSource.fileKey>")`
   Quality check — polished, key visual elements present, layout clean, design intent matched.

2. **Secondary locale** (`localhost:3000/<secondaryLocale>`): Scroll to section, capture Chrome screenshot.
   Verify: text is in the correct language, layout direction is correct (LTR/RTL), directional icons flipped, no broken elements.

Fix obvious issues directly. Escalate subjective design decisions to user.

---

## Phase 4: Code Review

Read ALL component files. Apply `.claude/skills/build-design/references/code-review-checklist.md`. Fix issues, then run `npm run build`.

---

## Rules

- NEVER `get_design_context` on nodes larger than a single section
- ALWAYS "image" variants, never "edit"
- **i18n Readiness**: ALL translatable text goes in `messages/ar/<Component>.json` and `messages/en/<Component>.json`. Components use `getTranslations` / `useTranslations`. Image paths are inline in JSX.
