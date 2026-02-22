# Bidirectional Layout Cheat Sheet

Every project supports both RTL (Arabic) and LTR (English). The `dir` attribute on `<html>` switches per locale. This reference explains how layout behavior changes with direction.

## Flex Direction

| `dir` | `flex-row` behavior |
|---|---|
| `rtl` | Items flow RIGHT → LEFT. First child = rightmost. |
| `ltr` | Items flow LEFT → RIGHT. First child = leftmost. |

Because direction switches per locale, use logical properties so layouts adapt automatically.
Do NOT add `flex-row-reverse` in either direction.

## Justify & Align

| Class | RTL Effect |
|---|---|
| `justify-start` | Pushes to **RIGHT** |
| `justify-end` | Pushes to **LEFT** |
| `items-start` (in `flex-col`) | Aligns to **RIGHT** |
| `items-end` (in `flex-col`) | Aligns to **LEFT** |

## Logical Properties (use these instead of physical)

| Physical (don't use) | Logical (use this) | RTL meaning |
|---|---|---|
| `ml-*` | `ms-*` | margin-**right** |
| `mr-*` | `me-*` | margin-**left** |
| `pl-*` | `ps-*` | padding-**right** |
| `pr-*` | `pe-*` | padding-**left** |
| `left-*` | `start-*` | **right** |
| `right-*` | `end-*` | **left** |
| `text-left` | `text-start` | text-**right** |
| `text-right` | `text-end` | text-**left** |

## Text Alignment

- Text is **right-aligned by default** in RTL — no class needed
- Only add `text-start` / `text-end` when overriding the default

## Figma Mirror Hacks

Figma uses `-scale-y-100 rotate-180` wrappers to simulate RTL. **Remove all of these.** The actual RTL `dir` attribute handles directionality. When removing mirror hacks, the DOM order from the Figma code is already correct — just drop the transform wrappers.

## Key Principle

With logical properties, the same code works for both RTL and LTR — no locale-specific layout overrides needed. The `dir` attribute on `<html>` handles all direction switching automatically.

## Form Inputs

- Do NOT use `dir="auto"` on inputs — when the field is empty, browsers fall back to LTR and placeholders appear on the wrong side
- Let inputs inherit `dir="rtl"` from the page. For fields that accept LTR content (emails, URLs), use `dir="ltr"` only on the typed value display if needed

## Directional Icons

Use Tailwind's RTL variant for icons that should flip:
```html
<ChevronRight className="h-5 w-5 rtl:-scale-x-100" />
```
Non-directional icons (close, settings, search, plus) stay unchanged in both directions.
