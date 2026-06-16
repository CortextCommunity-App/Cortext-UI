# AGENTS.md

## Project Overview

Project: Cortex Community

Type: Student-first Q&A and learning community platform

Main goal:

- Build a student-first platform where students can ask questions, receive trusted answers, join lessons, complete coding challenges, join events and hackathons, and view achievements and certificates.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Phosphor Icons
- NextAuth/Auth.js mock authentication
- react-hook-form
- Zod validation
- jsPDF for certificate PDF generation
- Future backend: Spring Boot API
- Future database: PostgreSQL

## Official Color Palette

- Primary Blue: `#0B3F8C`
- Deep Navy: `#082B63`
- Tech Blue: `#1E73BE`
- Light Blue: `#6FA8DC`
- Primary Orange: `#F58220`
- Soft Orange: `#F5A24A`
- Peach: `#F6D5B5`
- Background: `#FFFFFF`
- Light Gray: `#E9EEF5`
- Dark Text: `#1F2937`

## Global Layout Rules

- Public pages must scroll normally
- Hide visible scrollbars on scrollable pages and app regions, but do not disable scrolling
- Use a shared `scrollbar-hide` utility for page, shell, sidebar, and overflow containers
- Do not apply global `overflow-hidden` to `body`
- Root body should remain normal scrolling
- Landing page and public pages must never lose scroll because of a global body setting
- Only protected app shell layouts may use `h-screen overflow-hidden`
- Only auth shell may use desktop `h-screen overflow-hidden`

## Route Rules

Public pages:

- `/`
- `/login`
- `/register`
- `/forgot-password`
- public loading, error, and 404 states

Protected community pages:

- `/questions`
- `/messages`
- `/leaderboard`
- `/video-lessons`
- `/coding-challenges`
- `/events`
- `/profile`
- `/settings`
- `/certificates/[id]`

Protected instructor pages:

- `/instructor/assignments`
- `/instructor/announcements`
- `/instructor/ratings`

Protected admin pages:

- `/admin`
- `/admin/*`

## Role Rules

- Student login success -> `/questions`
- Instructor login success -> `/questions`
- Admin login success -> `/admin`
- Student and Instructor do not have dashboard
- Admin is the only role with dashboard
- Public registration must allow only Student and Instructor
- Admin account will be manually seeded or created later

## Landing Page Rules

- Keep landing page as a long public marketing page
- Hero order must stay:
  - Badge
  - Heading
  - Subtitle
  - Buttons
  - Person image directly below buttons
- Hero image source:
  - `/person_stand-landingpage.png`
- Do not place cards between hero buttons and the person image
- Landing page must remain scrollable
- Footer must remain dark navy and not switch to plain white

Landing design notes:

- Hero heading:
  - `Building your next learning move.`
- `learning move` uses orange emphasis
- Hero includes decorative dots, rectangles, glow effects, and floating tech cards
- Public pages must never render protected sidebar or protected top navbar

## Auth Rules

Auth routes:

- `/login`
- `/register`
- `/forgot-password`

Current auth UX:

- Full-screen split layout
- Left side brand panel
- Right side form panel
- Desktop auth pages should not scroll
- Do not redesign auth flow unless explicitly requested

Validation rules:

- Use Zod + react-hook-form
- Use `noValidate`
- Do not rely on native required popups
- Show compact field errors under inputs

Password input rules:

- hidden password -> `EyeSlash`
- visible password -> `Eye`

Login implementation notes:

- Do not use `useActionState` for login
- Use react-hook-form + Zod + auth service
- Login service should use NextAuth `signIn(..., { redirect: false })`
- Redirect by role after successful mock auth

## Mock Auth Rules

Current mock accounts:

- Student
  - `student@cortex.com`
  - `student123`
- Instructor
  - `instructor@cortex.com`
  - `instructor123`
- Admin
  - `admin@cortex.com`
  - `admin123`

Current mock user data is richer than basic auth shape and supports:

- login
- role redirect
- TopNavbar display
- profile page
- achievements
- certificates
- saved questions
- registered events

Primary mock user source:

- [src/lib/mock-users.ts](/D:/Setec%20Institute/Year%20III/System%20Analyze/cortex-community/src/lib/mock-users.ts)

Compatibility re-export may also exist at:

- [src/data/mock-users.ts](/D:/Setec%20Institute/Year%20III/System%20Analyze/cortex-community/src/data/mock-users.ts)

## Protected Layout Rules

Protected pages use `AppShell`.

AppShell contains:

- Sidebar
- TopNavbar
- Main content area

Protected content spacing:

- about 20px padding from main content edges
- use available width
- avoid large centered empty containers
- page wrappers should prefer `w-full max-w-none`

Do not apply protected dashboard spacing rules to:

- landing page
- login
- register
- forgot-password
- public error or 404 pages

## Sidebar Rules

Student and Instructor sidebar:

- General
  - Questions Feed
  - Messages
  - Leaderboard
- Learning
  - Video Lessons
  - Coding Challenges
  - Events & Hackathons
- Bottom
  - Logout only

Admin sidebar:

- Dashboard
- User Management
- Category Management
- Moderation
- Analytics
- Feedback & Polls
- Announcements
- Video Lessons Management
- Coding Challenges Management

Sidebar behavior:

- Expanded sidebar shows icons plus labels
- Collapsed sidebar shows icons only
- Collapse button shrinks the sidebar
- Tooltip should show labels on hover in collapsed mode
- Logout stays at the bottom
- Sidebar should not duplicate current user profile info

Important:

- Do not add Profile back to the sidebar
- Do not add Settings back to the sidebar

## TopNavbar Rules

TopNavbar appears only on protected pages.

Current expectations:

- Search input
- Notification icon
- Theme icon
- Current user avatar or image
- Current user full name
- Current user role
- Dropdown caret

Dropdown should stay compact and currently contains:

- Profile
- Settings

Notes:

- Logout currently stays in the sidebar bottom area
- Do not duplicate current user profile info inside the dropdown
- If current route is `/profile` or `/settings`, the matching dropdown item should highlight

## Profile Rules

Current `/profile` state:

- rich student profile UI
- blue header banner
- profile image card using `/Heak.png`
- identity, academic details, bio, skills, and social links
- current stack block
- stats cards
- achievements tab

Profile tabs:

- Overview
- My Questions
- Saved Questions
- Registered Events
- Achievements

Current profile status:

- good enough for MVP
- do not keep polishing heavily right now
- next major priority should be `/questions`

## Certificate and PDF Notes

Certificate route:

- `/certificates/[id]`

Current state:

- browser preview page exists
- certificate preview includes recipient name, profile image, achievement details, issue date, issuer, and certificate ID
- PDF export currently uses `jsPDF` direct drawing only
- do not use `html2canvas`

Important export note:

- `html2canvas` caused unstable export behavior because of unsupported CSS color functions such as `lab()` and `oklch()`
- keep direct `jsPDF` generation for stability

Current known PDF limitation:

- downloaded PDF works more reliably than the old html2canvas approach
- downloaded PDF design still needs more polish to fully match the browser preview

## Public Assets In Use

- `/Heak.png`
- `/next.svg`
- `/spring.svg`
- `/docker.svg`
- `/person_stand-landingpage.png`
- `/Spring_Boot.png`
- `/Docker_Logo.png`

## Future Product Priorities

1. Questions Feed page
2. Ask Question page or modal
3. Question detail page with answers
4. Upvote, downvote, and bookmark flows
5. Video Lessons page
6. Coding Challenges page
7. Events & Hackathons page
8. Certificate PDF polish later

Questions Feed recommendation:

- `/questions` should become the real student and instructor home page
- students should see pinned announcements inside Questions Feed instead of a sidebar Announcements item

## Future Backend Integration Notes

Later Spring Boot APIs may include:

- `POST /api/auth/login`
- `GET /api/users/me`
- `GET /api/users/me/achievements`
- `GET /api/certificates/{id}`
- `GET /api/certificates/{id}/download`

Expected login response:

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

## Do-Not-Change Rules

- Do not globally wrap public pages in `AppShell`
- Do not show sidebar or protected TopNavbar on public routes
- Do not add dashboard to Student or Instructor flows
- Do not allow Admin in public registration
- Do not redesign landing or auth layout during documentation-only tasks
- Do not move Profile or Settings back into the sidebar
- Do not replace mock auth with Spring Boot until explicitly requested
- Do not reintroduce html2canvas-based certificate export

## How To Verify Work

- `/` scrolls normally with no protected shell
- `/login`, `/register`, and `/forgot-password` are public and show no sidebar
- Student login redirects to `/questions`
- Instructor login redirects to `/questions`
- Admin login redirects to `/admin`
- Protected community and admin pages use AppShell
- Sidebar collapse still works
- TopNavbar shows the current user
- `/profile` shows the logged-in mock user
- `/certificates/[id]` renders preview and allows PDF download

## Codex Session Continuity Rules

### Always Read First

Before changing anything in future sessions, read:

- `README.md`
- `AGENTS.md`
- `PROJECT_NOTES.md`

### Preserve Existing Core Features

Do not break these unless explicitly asked:

- landing page
- auth flow
- proxy route protection
- Sidebar
- TopNavbar
- Sileo toast setup
- logout confirmation dialog
- Questions
- Messages
- Notifications
- Profile
- Leaderboard
- Zustand stores
- mock data
- `/Logo.svg`
- `/Logo_Notext.svg`

### Do Not Do These Unless Explicitly Asked

- connect backend
- add WebSocket
- use API routes
- use server actions
- use Node.js fs
- replace Zustand
- replace Sileo
- refactor unrelated files
- redesign unrelated pages
- kill or stop the dev server
- run destructive commands

### Development Style

- use mock data only for now
- keep features future-backend friendly
- keep Zustand actions centralized
- avoid direct raw localStorage usage in UI components
- keep UI consistent with Cortex Community styling
- use deep navy, Cortex blue, soft blue, and orange accent
- prefer `rounded-2xl` / `rounded-3xl`, subtle borders, and soft shadows
- avoid harsh gradients and default/raw-looking UI
- keep responsive behavior intact on desktop, tablet, and mobile

### Routing And Layout Rules

- use Next.js App Router
- protected pages should use the shared protected layout
- Sidebar and TopNavbar should stay stable during protected navigation
- route groups should not change public URLs
- do not create duplicate route conflicts
- protected route URLs should remain stable

### Logo Rules

- use `/Logo.svg` for the full logo
- use `/Logo_Notext.svg` for icon-only logo
- do not rename the logo files
- keep the sidebar logo compact
- auth left panel should use icon-only logo plus manual text treatment

### Messages Rules

- messages are mock-only for now
- direct chat and group chat use Zustand persistence
- attachments are mock/browser-only
- voice notes are placeholder-only until later
- future WebSocket support should be considered in structure, but not implemented yet

### Documentation Rule

After finishing any feature, update `PROJECT_NOTES.md` with:

- what changed
- changed files
- how to test
- next recommended step

### Reporting Rule

After each task, stop and report:

- changed files
- summary of work
- how to test
- any known issues
