# Code Review Checklist

Run after all sections are built and visually validated. Read ALL component files together.

## Cross-Component Consistency
- `content` object keys follow the same naming conventions across files
- All sections use the same container pattern — no one-off variations
- Consistent section spacing across all sections
- No hardcoded hex for colors that exist in `@theme` tokens

## Code Quality
- No unused imports, variables, or CSS classes
- Correct semantic HTML (`<section>`, `<nav>`, `<header>`, `<footer>`, heading hierarchy)
- Images have meaningful `alt` text, links have labels
- No horizontal overflow on mobile

## Refactoring Opportunities
- Extract shared UI patterns to components only if it reduces meaningful duplication in 3+ places
- Flatten unnecessary wrapper divs, consolidate redundant classes

## Motion & Interaction Consistency
- All below-the-fold sections use `data-reveal` + `useScrollReveal` — no one-off observer implementations
- Consistent hover timing and stagger increments across same element types
- Only animate `transform` and `opacity`

After fixes, run `npm run build` to verify.
