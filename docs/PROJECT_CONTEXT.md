# Project Context

## Product Purpose

Cortex Community is a student-first Q&A and learning community frontend. It is meant to help students ask technical questions, receive trusted answers, join collaborative learning spaces, track progress, and view achievements/certificates.

The current repository is a frontend-only mock demo. It is structured so a Spring Boot API and PostgreSQL database can be connected later, but no backend is currently connected.

## Target Users

| User | Purpose |
| --- | --- |
| Guest | View public landing and auth pages |
| Student | Ask questions, answer discussions, message peers, earn reputation, view profile/certificates |
| Instructor | Participate in questions/messages/leaderboard and eventually manage assignments/announcements/ratings |
| Admin | Eventually manage platform operations; current admin pages are placeholders |

## Current User Roles

Roles are represented by `UserRole` and mock users in `src/lib/mock-users.ts`.

| Role | Mock account | Main redirect |
| --- | --- | --- |
| Student | `student@cortex.com` / `student123` | `/questions` |
| Instructor | `instructor@cortex.com` / `instructor123` | `/questions` |
| Admin | `admin@cortex.com` / `admin123` | `/admin` |

Public registration only allows Student and Instructor.

## Main Workflows

### Guest

- Visit `/`.
- Navigate to `/login`, `/register`, or `/forgot-password`.
- Submit auth forms with Zod and React Hook Form validation.

### Student

- Log in with mock credentials.
- Land on `/questions`.
- Search/filter questions.
- Open `/questions/[id]`.
- Ask questions at `/questions/ask`.
- Edit local demo questions at `/questions/[id]/edit`.
- Answer discussions with Markdown.
- Use `/messages` for direct/group mock chat.
- View `/leaderboard`, `/profile`, `/users/[username]`, and `/certificates/[id]`.

### Instructor

- Logs in and lands on `/questions`.
- Uses the same community flows as Student.
- Has additional sidebar links for instructor tools, but those routes are placeholders.

### Admin

- Logs in and lands on `/admin`.
- Admin route group is guarded by `src/app/(protected)/(admin)/layout.tsx`.
- Admin pages currently use `RoutePlaceholder`.

## Frontend Architecture

| Layer | Location | Notes |
| --- | --- | --- |
| App routes | `src/app` | Next.js App Router |
| Public pages | `src/app/(public)` | Landing page |
| Auth pages | `src/app/(auth)` | Login, register, forgot-password |
| Protected pages | `src/app/(protected)` | Community, instructor, admin routes |
| Shared shell | `src/components/layout`, `src/components/sidebar` | `AppShell`, Sidebar, TopNavbar |
| UI primitives | `src/components/ui` | shadcn/ui-style components |
| Feature components | `src/components/*` | Questions, messages, profile, users, certificates, leaderboard |
| Mock data | `src/lib`, `src/data` | Users, questions, achievements, messages, notifications, badges |
| State | `src/store` | Zustand stores with persistence |
| Auth | `src/auth.ts`, `src/services/auth.service.ts`, `src/proxy.ts` | NextAuth Credentials and route protection |

## Authentication Behavior

Current auth uses NextAuth Credentials in `src/auth.ts`.

- Credentials are checked with `findMockUserByCredentials` from `src/lib/mock-users.ts`.
- JWT sessions are used.
- Session callback adds `id`, `role`, `image`, and `title` to `session.user`.
- Login page uses `src/services/auth.service.ts`.
- Role redirects are resolved through `src/lib/role-redirect.ts`.
- Protected layout calls `auth()` and redirects unauthenticated users to `/login`.
- Admin layout redirects non-admin users to `/questions`.
- `src/proxy.ts` checks auth cookies for selected public/protected route behavior.

Do not change auth behavior during documentation-only work.

## Mock Data Strategy

The app intentionally uses mock data and browser persistence.

| Data | Source |
| --- | --- |
| Users | `src/lib/mock-users.ts` |
| Compatibility user export | `src/data/mock-users.ts` |
| Questions | `src/lib/mock-questions.ts` |
| Messages | `src/data/mock-messages.ts` |
| Notifications | `src/data/mock-notifications.ts` |
| Badges | `src/data/mock-badges.ts` |
| Achievements/certificates | `src/lib/mock-achievements.ts` |

Persisted mock state:

| Store | File | Storage key |
| --- | --- | --- |
| Questions | `src/store/use-question-store.ts` | `cortex_questions_store` |
| Messages | `src/store/use-message-store.ts` | `cortex_messages_store` |
| Notifications | `src/store/use-notification-store.ts` | `cortex_notifications_store` |
| Reputation | `src/store/use-reputation-store.ts` | `cortex_reputation_store` |

## Future Backend Plan

Planned backend direction:

- Spring Boot REST API
- PostgreSQL database
- backend auth endpoint such as `POST /api/auth/login`
- authenticated user endpoint such as `GET /api/users/me`
- question, answer, message, notification, achievement, and certificate APIs
- upload/file storage for real attachments
- WebSocket support for real-time messages and notifications

Expected future login response shape:

```json
{
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "role": "student | instructor | admin"
  },
  "accessToken": "string",
  "refreshToken": "string"
}
```

Do not connect the backend until explicitly requested.

## Important Design Decisions

- `/questions` is the Student and Instructor home page.
- Student and Instructor do not have dashboard pages.
- Admin is the only role with a dashboard route.
- Profile and Settings are accessed from TopNavbar dropdown, not sidebar.
- Landing and auth pages must not render AppShell, Sidebar, or TopNavbar.
- Certificate PDF export uses direct `jsPDF` drawing.
- `html2canvas` should not be used for certificate export because it previously had unstable CSS color parsing behavior.
- Markdown authoring uses `@uiw/react-md-editor`.
- Mock data is intentionally richer than basic auth data so it can support profile, navbar, leaderboard, certificates, and public profiles.

## Current Limitations

- No backend is connected.
- No database is connected.
- No WebSocket support exists.
- No real file upload or durable attachment storage exists.
- Admin pages are placeholders.
- Instructor tool pages are placeholders.
- Topics, video lessons, coding challenges, events, notifications route, bookmarks route, and settings route are placeholders.
- Certificate PDF styling needs polish.
- Some mock data and TODO comments may refer to future APIs that do not exist.
- `src/hooks` does not exist.
- `html2canvas` is present in dependencies but should not be used for certificate export.
