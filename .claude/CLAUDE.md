# Project Guide

## Workflow: Figma Design to Code

This project uses two skills in sequence to translate Figma designs into production Next.js components:

1. **`/plan-design <figma-url>`** - Analyzes the Figma design, sets up the project (layout, fonts, design tokens), organizes assets into section folders, detects issues, and produces `.claude/design-manifest.json`.
2. **`/build-design`** - Reads the manifest, spawns parallel build agents (one per section), builds all components, then visually validates against Figma.

Always run plan-design first. Never run build-design without a valid manifest.

## Project-Specific Details

All project-specific configuration (layout, fonts, colors, locales, design tokens) is set up by `/plan-design` based on the Figma design and stored in `.claude/design-manifest.json`. Read the manifest for:
- Color token map and font configuration
- Section list with component paths and image paths
- Notes, content rewriting guidance, and build warnings per section
- Figma snapshot paths for cached design context
- Locale configuration (always AR + EN) and default locale

## General Conventions

### Components
- One component per section, placed at the path specified in the manifest.
- React Server Components by default (no `"use client"`). Only add it when interactivity is required.
- Standard `<img>` tags - do NOT use `next/image` unless explicitly requested.

### Styling
- Use Tailwind `@theme` token classes from `globals.css`, never hardcoded hex values for known tokens.
- Use a consistent container pattern across all sections.
- Do not use fixed pixel widths from Figma (e.g., `w-[1440px]`). Use responsive classes.
- Let content determine section height - do not set fixed heights from Figma.
- ALWAYS use logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`). Never use physical directional properties since all projects support both RTL and LTR.

### Images
- Organized by section folder under `public/images/` (e.g., `public/images/hero/`).
- Cross-section images go in `public/images/shared/`.
- Naming: kebab-case, descriptive (`hero-bg.png`, not `image108.png`).
- In Figma, always select the "image" variant (pre-flattened), never the "edit" variant.
- Never leave `localhost:3845` URLs in code.
- Images are downloaded and type-verified during plan-design. The manifest records resolved local paths with correct extensions.

### Internationalization
- All projects are bilingual (Arabic + English) using `next-intl`.
- App Router structure: `app/[locale]/layout.tsx` and `app/[locale]/page.tsx`.
- Translation files: `messages/ar.json` and `messages/en.json`, keyed by component name.
- Server components: `const t = await getTranslations('ComponentName')`
- Client components: `const t = useTranslations('ComponentName')`
- Image paths are NOT translated — use directly in JSX.
- Direction is derived from locale (`ar`=RTL, `en`=LTR), set on `<html>` element.

### Figma Snapshots
- `/plan-design` agents cache raw `get_design_context` output in `.claude/figma-snapshots/` during their analysis pass (no separate caching step).
- `/build-design` agents read these files instead of calling the Figma API.
- Regenerated each time `/plan-design` runs.

## Plugins

- `figma@claude-plugins-official` - Figma MCP tools (`get_design_context`, `get_metadata`, `get_screenshot`)
- `frontend-design@claude-plugins-official` - High design quality guidance
- `typescript-lsp@claude-plugins-official` - TypeScript language server
