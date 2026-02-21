# RTL Layout Cheat Sheet

Quick reference for building components in RTL (`dir="rtl"`) projects.

## Flex Direction

- `flex-row` items flow **RIGHT → LEFT** (reversed from LTR)
- First child in DOM = **rightmost** visually
- Last child in DOM = **leftmost** visually
- Do NOT add `flex-row-reverse` — RTL already reverses the row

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

## Common Patterns

**Nav bar** (logo right, links center, switcher left):
```
<nav className="flex items-center justify-between">
  <Logo />        {/* rightmost */}
  <NavLinks />    {/* center */}
  <Switcher />    {/* leftmost */}
</nav>
```

**Two-column hero** (text right, image left):
```
<div className="flex items-center">
  <TextContent />   {/* rightmost */}
  <ImageContent />  {/* leftmost */}
</div>
```

## Form Inputs

- Do NOT use `dir="auto"` on inputs — when the field is empty, browsers fall back to LTR and placeholders appear on the wrong side
- Let inputs inherit `dir="rtl"` from the page. For fields that accept LTR content (emails, URLs), use `dir="ltr"` only on the typed value display if needed

## Directional Icons

- Arrows, chevrons, and "forward/back" icons need `-scale-x-100` to flip for RTL (a right-pointing arrow should point left)
- Non-directional icons (close, settings, search, plus) stay unchanged
