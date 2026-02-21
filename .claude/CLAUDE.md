# Project Guide

## Workflow: Figma Design to Code

This project uses two skills in sequence to translate Figma designs into production Next.js components:

1. **`/plan-design <figma-url>`** - Analyzes the Figma design, sets up the project (layout, fonts, design tokens), organizes assets into section folders, detects issues, and produces `.claude/design-manifest.json`.
2. **`/build-design`** - Reads the manifest, spawns parallel build agents (one per section), builds all components, then visually validates against Figma.

Always run plan-design first. Never run build-design without a valid manifest.

## Project-Specific Details

All project-specific configuration (layout, fonts, colors, language, direction, design tokens) is set up by `/plan-design` based on the Figma design and stored in `.claude/design-manifest.json`. Read the manifest for:
- Color token map and font configuration
- Section list with component paths and image paths
- Layout notes and build warnings per section
- Language and directionality settings

## General Conventions

### Components
- One component per section, placed at the path specified in the manifest.
- React Server Components by default (no `"use client"`). Only add it when interactivity is required.
- Standard `<img>` tags - do NOT use `next/image` unless explicitly requested.

### Styling
- Use Tailwind `@theme` token classes from `globals.css`, never hardcoded hex values for known tokens.
- Standard container pattern: `<div className="mx-auto max-w-7xl px-6 lg:px-24">`.
- Do not use fixed pixel widths from Figma (e.g., `w-[1440px]`). Use responsive classes.
- Let content determine section height - do not set fixed heights from Figma.

### Images
- Organized by section folder under `public/images/` (e.g., `public/images/hero/`).
- Cross-section images go in `public/images/shared/`.
- Naming: kebab-case, descriptive (`hero-bg.png`, not `image108.png`).
- In Figma, always select the "image" variant (pre-flattened), never the "edit" variant.
- Never leave `localhost:3845` URLs in code.

### Cleanup Rules
All Figma-to-code output must be cleaned according to `.claude/skills/build-design/references/cleanup-rules.md`. Key transformations:
- Strip `data-node-id`, `data-name`, `id="node-*"` attributes
- Replace Figma font patterns with Tailwind font weight classes
- Replace hex colors with `@theme` token classes
- Replace `w-[1440px]` with responsive width classes
- Convert absolute positioning to flex/grid where logical
- Remove mirror hacks and meaningless wrapper divs
- Replace localhost image URLs with local paths

## Plugins

- `figma@claude-plugins-official` - Figma MCP tools (`get_design_context`, `get_metadata`, `get_screenshot`)
- `frontend-design@claude-plugins-official` - High design quality guidance
- `typescript-lsp@claude-plugins-official` - TypeScript language server
