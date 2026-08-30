# AGENTS.md

Instructions for AI coding agents working on Cortex Community.

## Critical Documentation Warning

Do not trust old documentation blindly. Verify documentation against the actual repository before making changes. If code and documentation conflict, inspect the code, report the conflict, and update the documentation.

Never mark a feature as complete unless the route and implementation actually exist.

## Project Summary

Cortex Community is a student-first Q&A and learning community frontend built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui-style primitives, Phosphor Icons, NextAuth Credentials, Zustand, React Hook Form, Zod, `@uiw/react-md-editor`, Sileo, and `jsPDF`.

The app is currently a mock-data frontend demo. Future backend plans include Spring Boot and PostgreSQL, but no backend is connected today.

## Mandatory Agent Workflow

Before starting any coding task:

1. Read `README.md`.
2. Read `AGENTS.md`.
3. Read `PROJECT_NOTES.md`.
4. Read `docs/PROJECT_CONTEXT.md`.
5. Read `docs/ROUTE_MAP.md`.
6. Read `docs/FEATURE_STATUS.md`.
7. Inspect files related to the requested task.
8. Confirm existing patterns before editing.

After every coding task:

1. Run `npm run lint`.
2. Run `npx tsc --noEmit` if available.
3. Run `npm run build` if reasonable.
4. Update `PROJECT_NOTES.md`.
5. Update `docs/FEATURE_STATUS.md` if feature status changed.
6. Update `docs/ROUTE_MAP.md` if routes changed.
7. Update `docs/NEXT_STEPS.md` if roadmap changed.
8. Report changed files.
9. Report remaining issues.
10. Stop and wait.

For documentation-only tasks, do not modify application code. Static checks are optional unless documentation tooling or generated docs are introduced.

## Files To Inspect First

| Area | Files |
| --- | --- |
| App routes | `src/app/**` |
| Auth | `src/auth.ts`, `src/services/auth.service.ts`, `src/lib/validations/auth.ts`, `src/types/next-auth.d.ts`, `src/proxy.ts` |
| Layout | `src/components/layout/AppShell.tsx`, `src/components/layout/TopNavbar.tsx`, `src/components/sidebar/*` |
| Navigation | `src/config/navigation.ts` |
| Mock users | `src/lib/mock-users.ts`, `src/data/mock-users.ts` |
| Questions | `src/lib/mock-questions.ts`, `src/store/use-question-store.ts`, `src/components/questions/*` |
| Messages | `src/data/mock-messages.ts`, `src/store/use-message-store.ts`, `src/components/messages/*` |
| Notifications | `src/data/mock-notifications.ts`, `src/store/use-notification-store.ts`, `src/components/layout/NotificationsDropdown.tsx` |
| Profile/certificates | `src/components/profile/*`, `src/lib/mock-achievements.ts`, `src/components/certificates/CertificatePreview.tsx` |
| Leaderboard/reputation | `src/lib/leaderboard.ts`, `src/store/use-reputation-store.ts`, `src/data/mock-badges.ts` |
| Styling | `src/app/globals.css`, `src/components/ui/*`, `components.json` |

There is currently no `src/hooks` directory.

## Primary Integration Directive

All UI components MUST fetch and mutate live data via the Spring Boot REST API (`http://localhost:8080/api/v1`). Hardcoded mock data, mock arrays, and mock stores are strictly prohibited and must be progressively replaced with typed REST API services.

## Do Not Change Without Explicit Approval

- Do not rebuild the project from scratch.
- Do not change public URLs or route groups.
- Do not replace Zustand.
- Do not replace Sileo.
- Do not move Profile or Settings into the sidebar.
- Do not add dashboards for Student or Instructor.
- Do not allow Admin registration in the public registration flow.
- Do not reintroduce `html2canvas` certificate export.
- Do not globally wrap public pages in `AppShell`.
- Do not show protected Sidebar or TopNavbar on public/auth pages.
- Do not rename `/Logo.svg` or `/Logo_Notext.svg`.
- Do not run destructive commands or stop/kill dev servers unless explicitly requested.

## Architecture Conventions

- Use Next.js App Router.
- Public route group: `src/app/(public)`.
- Auth route group: `src/app/(auth)`.
- Protected route group: `src/app/(protected)`.
- Protected layout must use `AppShell`.
- Admin pages are inside `src/app/(protected)/(admin)` and guarded by `src/app/(protected)/(admin)/layout.tsx`.
- Route groups must not change public URLs.
- Keep client-side mutable demo state in centralized Zustand stores under `src/store`.
- Avoid direct raw `localStorage` access in UI components; use store persistence instead.
- Keep mock data and helper functions centralized under `src/lib` and `src/data`.
- Keep future-backend TODOs explicit and close to the flow they will replace.

## Authentication Rules

- Login uses React Hook Form, Zod, and `loginWithCredentials`.
- `loginWithCredentials` calls NextAuth `signIn("credentials", { redirect: false })`.
- Mock credentials are resolved through `src/lib/mock-users.ts`.
- Student login redirects to `/questions`.
- Instructor login redirects to `/questions`.
- Admin login redirects to `/admin`.
- Public registration only allows Student and Instructor.
- `src/proxy.ts` performs cookie-based route protection for key protected routes.
- Protected layouts also call `auth()` and redirect unauthenticated users.

## Route And Role Rules

Public pages:

- `/`
- `/login`
- `/register`
- `/forgot-password`
- public loading, error, and not-found states

Protected community pages:

- `/questions`
- `/questions/ask`
- `/questions/[id]`
- `/questions/[id]/edit`
- `/messages`
- `/leaderboard`
- `/profile`
- `/users/[username]`
- `/certificates/[id]`
- `/notifications`
- `/settings`
- `/bookmarks`
- `/topics`
- `/video-lessons`
- `/coding-challenges`
- `/events`

Protected instructor pages:

- `/instructor/assignments`
- `/instructor/announcements`
- `/instructor/ratings`

Protected admin pages:

- `/admin`
- `/admin/*`

See `docs/ROUTE_MAP.md` for status by route.

## Styling Conventions

- Preserve Cortex Community visual identity.
- Use deep navy, Cortex blue, soft blue, orange accents, white cards, subtle borders, and soft shadows.
- Prefer `rounded-2xl` and `rounded-3xl`.
- Use Phosphor Icons for feature UI.
- Keep shadcn/ui-style primitives in `src/components/ui`.
- Use Zod and React Hook Form for auth form validation.
- Use `noValidate` where native validation popups should be avoided.
- Use compact field errors under inputs.

## Responsive Rules

Target breakpoints:

| Range | Meaning |
| --- | --- |
| `320px-767px` | Mobile |
| `768px-1023px` | Tablet |
| `1024px+` | Desktop |
| `1440px+` | Large desktop |

Layout requirements:

- Public pages must scroll normally.
- Do not apply global `overflow-hidden` to `body`.
- Hide visible scrollbars only with `scrollbar-hide`; do not disable scrolling.
- Protected shell may use viewport-height internal scrolling.
- AppShell desktop uses fixed/collapsible sidebar and TopNavbar.
- AppShell mobile uses sidebar drawer with backdrop and close-after-navigation behavior.
- Protected page spacing should prefer `px-4 sm:px-5 lg:px-6` and `py-4 sm:py-5`.
- Use `w-full max-w-none min-w-0` for page wrappers and dense grid/flex children.
- Side panels should stack under main content below desktop unless the page has its own mobile detail pattern.
- Tables need horizontal scroll wrappers or card layouts on smaller screens.
- Markdown/code/table content must scroll inside its own container instead of forcing page-level horizontal overflow.
- Dialogs should use viewport-safe width and `max-h-[90dvh]`.

## Sidebar Rules

Student and Instructor navigation:

- Questions Feed
- Messages
- Leaderboard
- Video Lessons
- Coding Challenges
- Events & Hackathons

Instructor adds:

- Question Assignments
- Announcements
- My Ratings

Admin navigation:

- Dashboard
- Messages
- User Management
- Category Management
- Moderation
- Analytics
- Feedback & Polls
- Announcements
- Video Lessons Management
- Coding Challenges Management

Sidebar behavior:

- Expanded desktop sidebar shows icons and labels.
- Collapsed desktop sidebar shows icons only with tooltips.
- Mobile sidebar always shows full labels.
- Logout stays at the bottom.
- Do not duplicate profile/settings in the sidebar.

## TopNavbar Rules

- TopNavbar appears only on protected pages.
- Includes search, notifications, theme icon, current user avatar, name, role/title, and dropdown.
- Mobile navbar includes sidebar menu button and compact search toggle.
- Profile and Settings live in the dropdown.
- Logout stays in sidebar bottom area.
- Dropdown content must stay inside viewport.

## Naming Conventions

- Components use PascalCase.
- Zustand stores use `use-*-store.ts`.
- Mock data files use `mock-*`.
- Route folders follow App Router segment naming.
- Keep route-level page components thin and delegate UI to feature components.
- Use `*Route` components when route logic must bridge server data and client store hydration.

## Commands

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

`npm run build` may require network access because `next/font` fetches Google Fonts.

## Reporting Rule

After each task, report:

- changed files
- summary of work
- verification commands and results
- known issues or skipped checks
- next recommended step

## Documentation Maintenance

After meaningful feature, architecture, route, or status changes:

- update `PROJECT_NOTES.md`
- update `docs/FEATURE_STATUS.md`
- update `docs/ROUTE_MAP.md` if routes changed
- update `docs/NEXT_STEPS.md` if priorities changed
- keep completed, partially completed, planned, and known issues clearly separated
    