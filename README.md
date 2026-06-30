# Cortex Community

Cortex Community is a student-first Q&A and learning community frontend. It lets students and instructors work through questions, answers, messages, leaderboard activity, profile achievements, and certificate previews using mock data while the future Spring Boot backend is still planned.

## Main Purpose

Build a polished frontend demo for a learning community where students can:

- ask and answer technical questions
- write Markdown questions and answers with code snippets
- chat directly or in mock study groups
- view reputation, badges, achievements, and certificates
- browse future learning areas such as lessons, challenges, topics, and events

The project is currently mock-only. Do not connect a backend unless that is explicitly requested.

## Tech Stack

| Area | Current Choice |
| --- | --- |
| Framework | Next.js `16.2.7` App Router |
| Language | TypeScript |
| UI styling | Tailwind CSS 4, shadcn/ui-style primitives |
| Icons | Phosphor Icons, limited Lucide usage in UI primitives |
| Auth | NextAuth/Auth.js Credentials with mock users |
| Forms | React Hook Form and Zod |
| State | Zustand with `localStorage` persistence |
| Markdown | `@uiw/react-md-editor` |
| PDF | `jsPDF` direct drawing |
| Toasts | Sileo |
| Future backend | Spring Boot API |
| Future database | PostgreSQL |

## Main Features

| Feature | Status | Notes |
| --- | --- | --- |
| Landing page | Complete | Public marketing page at `/` |
| Auth pages | Complete | Login, register, forgot password with client validation |
| Mock role auth | Complete | Student/instructor redirect to `/questions`; admin redirects to `/admin` |
| Protected app shell | Complete | Sidebar, TopNavbar, mobile drawer, responsive content area |
| Questions feed | Complete | Mock feed, filters, search, topic chips, right panel |
| Ask question | Complete | `/questions/ask` uses Markdown editor and Zustand persistence |
| Question detail | Partial | Detail, answers, answer editor, edit/delete/accept flows exist; final product polish remains |
| Messages | Partial | Direct/group mock chat, attachments, group management; no WebSocket/backend |
| Leaderboard | Complete for mock demo | Mock ranking with filters and public profile links |
| Profile | Complete for MVP | User info, stats, tabs, badges, achievements |
| Public user profiles | Complete for mock demo | Protected route at `/users/[username]` |
| Certificates | Partial | Browser preview and `jsPDF` download work; PDF visual polish remains |
| Notifications dropdown | Partial | TopNavbar dropdown and persisted read state; `/notifications` route is placeholder |
| Topics, lessons, challenges, events | Planned/placeholder | Routes exist but use `RoutePlaceholder` |
| Instructor tools | Planned/placeholder | Routes exist but use `RoutePlaceholder` |
| Admin pages | Planned/placeholder | Admin-only routes exist but use `RoutePlaceholder` |

See [docs/FEATURE_STATUS.md](docs/FEATURE_STATUS.md) for detailed feature status.

## Local Setup

```bash
npm install
npm run dev
```

The app typically runs at `http://localhost:3000`.

## Available Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Create production build |
| `npm run start` | Start production server after build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Type-check the project |

`npm run build` may need network access because `next/font` fetches Google Fonts.

## Mock Accounts

| Role | Email | Password | Redirect |
| --- | --- | --- | --- |
| Student | `student@cortex.com` | `student123` | `/questions` |
| Instructor | `instructor@cortex.com` | `instructor123` | `/questions` |
| Admin | `admin@cortex.com` | `admin123` | `/admin` |

Do not re-add visible demo credential cards to the login UI unless explicitly requested.

## Project Structure

| Path | Purpose |
| --- | --- |
| `src/app` | Next.js App Router routes and route groups |
| `src/app/(public)` | Public landing page |
| `src/app/(auth)` | Login, register, forgot-password pages |
| `src/app/(protected)` | Authenticated community, instructor, and admin routes |
| `src/components` | Shared UI, layout, feature components |
| `src/components/layout` | `AppShell`, `TopNavbar`, notifications dropdown |
| `src/components/sidebar` | Role-based sidebar navigation |
| `src/components/questions` | Question feed, cards, detail, editor, ask/edit flows |
| `src/components/messages` | Mock chat workspace and group dialog |
| `src/components/profile` | Profile cards, tabs, achievements, badge UI |
| `src/components/users` | User avatar and public profile page |
| `src/components/certificates` | Certificate preview and PDF export |
| `src/lib` | Mock data helpers, auth helpers, leaderboard/user utilities |
| `src/data` | Mock messages, notifications, badges, compatibility mock users |
| `src/store` | Zustand stores for questions, messages, notifications, reputation |
| `src/services` | Client auth service wrapper |
| `src/types` | Shared TypeScript types and NextAuth augmentation |
| `src/proxy.ts` | Cookie-based route protection proxy |
| `public` | Logo, avatar, and landing/profile assets |
| `docs` | Project context documentation for humans and AI agents |

There is currently no `src/hooks` directory.

## Current Development Status

The frontend demo is usable with mock data. The strongest implemented flows are auth, protected layout, questions, messages, profile, leaderboard, public user profiles, notifications dropdown, and certificate preview. Many navigation destinations exist intentionally as placeholders for future work.

Backend integration, WebSocket chat, database persistence, real admin management, real instructor workflows, and production deployment are not implemented.

## Documentation

- [AGENTS.md](AGENTS.md): required workflow and rules for AI coding agents
- [PROJECT_NOTES.md](PROJECT_NOTES.md): short working memory for current development
- [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md): full product and architecture context
- [docs/ROUTE_MAP.md](docs/ROUTE_MAP.md): current route list and status
- [docs/FEATURE_STATUS.md](docs/FEATURE_STATUS.md): feature-by-feature implementation status
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): colors, layout, components, responsive rules
- [docs/NEXT_STEPS.md](docs/NEXT_STEPS.md): prioritized roadmap

## Important Constraints

- Do not rebuild the project from scratch.
- Do not change routes or auth behavior without approval.
- Do not connect Spring Boot or PostgreSQL yet.
- Do not replace mock data yet.
- Do not reintroduce `html2canvas` certificate export.
- Preserve Cortex Community branding and visual identity.
- Keep Profile and Settings in the TopNavbar dropdown, not the sidebar.
- Update documentation after meaningful feature or architecture changes.
