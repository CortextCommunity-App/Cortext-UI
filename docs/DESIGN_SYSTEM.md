# Design System

## Brand Colors

| Token | Hex | Usage |
| --- | --- | --- |
| Primary Blue | `#0B3F8C` | Primary buttons, active states, icon surfaces |
| Deep Navy | `#082B63` | Headings, sidebar/brand surfaces, footer |
| Tech Blue | `#1E73BE` | Supporting accents and icons |
| Light Blue | `#6FA8DC` | Soft accents, glows, secondary visual elements |
| Primary Orange | `#F58220` | CTA accents, highlights, warnings, achievement accents |
| Soft Orange | `#F5A24A` | Supporting orange gradients |
| Peach | `#F6D5B5` | Soft orange borders/backgrounds |
| Light Gray | `#E9EEF5` | Borders and muted surfaces |
| Page Background | `#F8FAFC` | Protected app background |
| White | `#FFFFFF` | Cards and public/auth surfaces |
| Dark Text | `#1F2937` | Body text |

CSS variables live in `src/app/globals.css`.

## Typography

- Font is configured through `next/font` in `src/app/layout.tsx`.
- Primary app font is Plus Jakarta Sans.
- Headings use bold/black weights with tight tracking.
- Common responsive heading pattern:
  - page `h1`: `text-2xl sm:text-3xl`
  - section heading: `text-lg sm:text-xl`
  - body: `text-sm` or `text-sm sm:text-base`

## Spacing

- Protected shell main padding: `px-4 py-4 sm:px-5 sm:py-5 lg:px-6`.
- Page wrappers should prefer `w-full max-w-none min-w-0`.
- Cards generally use `p-4 sm:p-5` or `px-5 py-5`.
- Avoid large centered max-width containers inside protected pages unless the feature needs it.

## Card Style

- Use white cards on `#F8FAFC`.
- Borders usually use `#E9EEF5`.
- Corners usually use `rounded-2xl` or `rounded-3xl`.
- Shadows should be soft and low contrast.
- Preserve subtle gradients and decorative glows already used in Cortex pages.

## Button Style

- Primary buttons: `bg-[#0B3F8C] text-white hover:bg-[#082B63]`.
- Secondary/outline buttons: white background, `#E9EEF5` border, navy text.
- Orange is used for accents and destructive-adjacent callouts, not as the default primary button.
- Mobile action groups should stack or wrap:
  - `flex flex-col gap-2 sm:flex-row`
  - use `w-full sm:w-auto` when a button must fit small screens.

## Responsive Rules

| Range | Rule |
| --- | --- |
| `320px-767px` | Mobile layout, sidebar drawer, stacked panels, compact cards/buttons |
| `768px-1023px` | Tablet layout, stacked/2-column grids where safe |
| `1024px+` | Desktop shell and multi-column layouts |
| `1440px+` | Large desktop spacing can breathe, but avoid wasted centered containers |

General requirements:

- No horizontal page overflow.
- Add `min-w-0` to flex/grid children with long text.
- Use `break-words` for titles and names.
- Use `break-all` only for URLs, certificate IDs, or long emails when needed.
- Code blocks and markdown tables scroll inside their own containers.
- Images use `max-w-full`, `h-auto`, `object-cover`, or `object-contain`.

## Sidebar Behavior

- Desktop:
  - fixed sidebar
  - expanded/collapsed states
  - collapsed mode shows icons only
  - tooltips show labels in collapsed mode
- Mobile:
  - sidebar is hidden by default
  - opens as drawer with backdrop
  - full labels are visible
  - Escape closes drawer
  - navigation closes drawer
- Logout stays at the bottom.
- Profile and Settings do not belong in the sidebar.

## TopNavbar Behavior

- Protected routes only.
- Desktop:
  - search input
  - notifications
  - theme icon
  - avatar/name/role dropdown
- Mobile:
  - sidebar menu button
  - compact search toggle
  - notification/profile controls remain visible
  - user text truncates and must not force overflow
- Dropdown contains Profile and Settings.
- Logout remains in sidebar.

## Form Style

- Use React Hook Form and Zod for validation.
- Use `noValidate` when native browser validation popups should be avoided.
- Labels stay above inputs.
- Inputs use `w-full`.
- Two-column rows collapse to one column on mobile.
- Errors are compact and appear below fields.
- Password visibility:
  - hidden password uses `EyeSlash`
  - visible password uses `Eye`

## Table Style

No full data tables are currently implemented for admin/management pages. When added:

- Desktop can use normal table layout.
- Tablet/mobile must use a horizontal scroll wrapper or a card layout.
- Preserve row actions.
- Toolbars should stack on mobile.
- Pagination should wrap or stack.
- Sticky headers must not break mobile.

## Modal And Dialog Style

- Use `src/components/ui/dialog.tsx` and `src/components/ui/alert-dialog.tsx`.
- Dialog content should fit `w-[calc(100vw-2rem)]`.
- Use `max-h-[90dvh]`.
- Use internal scrolling for long content.
- Footer buttons stack on small screens.
- Dropdown/select content should stay within viewport.

## Icon Library

- Use Phosphor Icons for feature UI.
- Lucide appears in some generated UI primitives; do not expand Lucide usage unless matching existing primitive internals.

## Markdown Editor Style

- Main editor wrapper: `src/components/questions/CortexMarkdownEditor.tsx`.
- Markdown preview: `src/components/questions/MarkdownPreview.tsx`.
- Styling and overflow safeguards are in `src/app/globals.css`.
- Toolbar wraps.
- Code blocks and markdown tables scroll horizontally within their own containers.
- Do not replace the editor without approval.

## Accessibility Expectations

- Buttons need accessible labels when icon-only.
- Mobile menu and drawer close buttons need `aria-label`.
- Dialogs must be keyboard closable through Radix behavior.
- Focus states must remain visible.
- Touch targets should be about `40px` or larger.
- Do not hide important actions behind hover-only behavior.
