# PROJECT_NOTES.md

Short working memory for Cortex Community. Keep this file concise and update it after meaningful work.

## Current Focus

Maintain a stable mock-data frontend demo and keep documentation accurate for future development. The next product priority is turning placeholder learning/topic/admin/instructor routes into real mock-backed MVP pages without changing existing auth, routes, or visual identity.

## Recently Completed

- Documentation context refresh created/updated:
  - `README.md`
  - `AGENTS.md`
  - `PROJECT_NOTES.md`
  - `docs/PROJECT_CONTEXT.md`
  - `docs/ROUTE_MAP.md`
  - `docs/FEATURE_STATUS.md`
  - `docs/DESIGN_SYSTEM.md`
  - `docs/NEXT_STEPS.md`
- Responsive pass completed before this documentation task:
  - mobile AppShell sidebar drawer/backdrop
  - compact mobile TopNavbar search/menu behavior
  - viewport-safe dropdowns/dialogs/selects
  - markdown/code overflow safeguards
  - targeted responsive fixes for landing, auth, questions, messages, profile, public profiles, certificate preview, and placeholders
- Implemented mock flows already present in repository:
  - landing page
  - auth pages
  - mock role login
  - protected AppShell
  - questions feed
  - ask question
  - question detail and edit
  - messages direct/group chat
  - leaderboard
  - profile
  - public user profiles
  - notification dropdown
  - certificate preview and `jsPDF` export

## In Progress

- No active coding feature is in progress from this documentation task.
- Responsive visual QA still needs browser verification across target widths.
- Placeholder routes need future implementation planning before coding.

## Known Issues

- `/topics`, `/video-lessons`, `/coding-challenges`, `/events`, `/settings`, `/bookmarks`, `/notifications`, instructor pages, and admin pages currently use `RoutePlaceholder`.
- `/ask-question` exists as a placeholder route while the real ask form is at `/questions/ask`.
- Certificate PDF download works through direct `jsPDF` drawing, but the PDF design does not fully match the browser preview.
- Messages are browser/mock-only; file/video attachment persistence is metadata-limited after refresh.
- Voice notes are placeholder-only.
- No backend, database, WebSocket, upload storage, or real admin management exists yet.
- `src/proxy.ts` protects key routes by cookie, while protected layouts also call `auth()`; keep both behaviors in mind when changing auth.
- `html2canvas` is installed in `package.json` but should not be used for certificate export.
- There is no `src/hooks` directory.
- ESLint has known existing warnings for unused variables in mock/certificate-related files unless those have been cleaned later.

## Next Immediate Task

Run live viewport QA with a running dev server and check:

- `/`
- `/login`
- `/register`
- `/forgot-password`
- `/questions`
- `/questions/ask`
- `/questions/[id]`
- `/questions/[id]/edit`
- `/messages`
- `/leaderboard`
- `/profile`
- `/users/[username]`
- `/certificates/[id]`
- placeholder routes

Target widths:

- `320px`
- `375px`
- `430px`
- `768px`
- `1024px`
- `1280px`
- `1440px`

After visual QA, continue with the Topics page MVP unless the user gives a different task.

## Important Constraints

- Do not rebuild the project from scratch.
- Do not change routes without explicit approval.
- Do not connect Spring Boot or PostgreSQL yet.
- Do not replace mock data.
- Do not replace Zustand.
- Do not move Profile or Settings into the sidebar.
- Do not add Student or Instructor dashboards.
- Do not reintroduce `html2canvas` certificate export.
- Preserve Cortex colors, layout direction, and component style.
- Update documentation after meaningful feature/status changes.

## Last Updated

2026-06-30
