# PROJECT_NOTES.md

Short working memory for Cortex Community. Keep this file concise and update it after meaningful work.

## Current Focus

Maintain a stable mock-data frontend demo and keep documentation accurate for future development. The next product priority is turning placeholder learning/topic/admin/instructor routes into real mock-backed MVP pages without changing existing auth, routes, or visual identity.

## Recently Completed

- Built "Events & Hackathons" calendar page at `/events` using FullCalendar, custom Form dialog with react-hook-form and Zod validation, and local Zustand event store.
- Added self-healing FlywayMigrationStrategy to Spring Boot API application startup to fix Flyway version 16 checksum mismatch.
- Deployed scope reduction changes: permanently removed Video Lessons and Coding Challenges modules, routes, and navigation items across student, instructor, and admin roles.
- Polished Questions Feed layout: removed PinnedAnnouncement banner, removed redundant title/subtitle text from QuestionFilters card, and adjusted vertical grid list container spacing to sit snug under the main header.
- Secured Events & Hackathons page: enforced strict frontend RBAC so that only "ADMIN" roles see the "+ Create Event" button and can click calendar cells to schedule events, while ensuring "STUDENT" roles can still view event details.
- Enhanced Events & Hackathons page: introduced a view toggle to switch between a monthly calendar grid and a card-based list view, displaying type badges, details, and details click popup for students and admins alike.
- Refactored Leaderboard UI: simplified the Top 3 Podium layout into a compact flex row, converted the community ranking list into a clean shadcn Table component with row hover styling, removed the Rewards and My Status right-hand sidebars to maximize readability, and added dynamic background highlighting for the currently logged-in user's row.
- Upgraded Event Cards in List View: added cover image containers with hover scale-up transitions, built background gradient placeholders with centered icon fallbacks for events without images, and overlapped the event category badges on the image's lower edge for a modern layered look.
- Fixed Event Card badge z-index: removed overflow-hidden on the card cover image container and added z-10 to the Event Type overlapping badge to resolve layout clipping and render the badge correctly on top of the text block dividing line.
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

- `/topics`, `/settings`, `/bookmarks`, `/notifications`, instructor pages, and admin pages currently use `RoutePlaceholder`.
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
