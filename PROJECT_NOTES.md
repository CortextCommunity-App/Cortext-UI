# PROJECT_NOTES.md

## 1. Project Overview

Cortex Community is a full-stack-ready learning community platform built first as a polished frontend demo. The current app uses Next.js App Router, mock data, mock auth, protected routes, and Zustand persistence to simulate a real student-first Q&A and collaboration product before backend integration.

Core product direction:

- students and instructors use `/questions` as the main community home
- users can ask questions, answer, message, join groups, earn reputation, unlock badges, and view public community profiles
- admin has a separate protected admin area
- the app is still mock-only today, but the structure is being kept backend-ready for later Spring Boot and WebSocket integration

## 2. Current Tech / Architecture

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui components used across auth, forms, dialogs, dropdowns, cards, tabs, and selects
- Phosphor Icons
- NextAuth/Auth.js mock authentication flow
- react-hook-form + Zod validation
- Zustand stores with persistence for questions, messages, notifications, and reputation
- Sileo toast setup with pending toast bridge
- `@uiw/react-md-editor` / reusable Markdown editor flow for question and answer authoring
- protected route groups under `src/app/(protected)`
- public/auth route groups under `src/app/(public)` and `src/app/(auth)`
- protected shell uses `AppShell` with Sidebar + TopNavbar
- proxy-based route protection via `src/proxy.ts`
- centralized mock data and helper layers for users, questions, messages, badges, notifications, leaderboard, and public user lookup

Brand assets currently in use:

- `/Logo.svg`
- `/Logo_Notext.svg`

## 3. Completed Features

### Public / Auth

- long-form landing page implemented
- login, register, and forgot-password pages implemented
- auth uses split-screen layout
- role-based login redirect works:
  - student -> `/questions`
  - instructor -> `/questions`
  - admin -> `/admin`
- demo accounts UI was removed from the visible login page, but mock credentials still work internally

### Protected Layout / Navigation

- protected route handling is active
- Sidebar + TopNavbar protected shell is active
- sidebar collapse behavior works
- top navbar includes search, notifications, theme, and current-user menu
- logo integration updated to use the new public SVG files
- global and protected loading UI were improved so protected navigation keeps Sidebar and TopNavbar stable

### Questions

- `/questions` feed exists and is the main student/instructor home
- `/questions/ask` page exists
- `/questions/[id]` detail page exists
- `/questions/[id]/edit` route exists
- question authoring uses reusable Markdown editor styling
- answer editor / answers UI exists
- submit/edit question logic exists
- question/answer flows are backed by persisted Zustand state

### Profile / Certificates

- rich `/profile` page exists for the logged-in user
- certificate preview route exists at `/certificates/[id]`
- certificate PDF export uses `jsPDF` direct drawing
- certificate browser preview and PDF export are functional, though final polish is still pending

### Messages

- direct chat feature exists
- group chat feature exists inside `/messages`
- create group modal exists
- member selection exists
- group avatar selection exists
- fixed-height message layout and internal scrolling behavior are in place
- message attachments mock support exists:
  - image
  - file
  - video
  - voice-note placeholder toast only

### Notifications / Reputation / Leaderboard

- notifications dropdown exists in TopNavbar
- mock notification store exists with persisted read state
- reputation + badges system exists with persisted reputation events and badge unlock logic
- leaderboard page exists and was redesigned with podium, ranking list, filters, rewards, and current-user status

### Public Community Profiles

- protected public user profile pages exist at `/users/[username]`
- leaderboard users link to public profiles
- question and answer authors link to public profiles
- notification actor links are connected
- public profiles include public identity, stats, badges, recent questions, recent answers/activity, and message shortcut behavior

## 4. Important Recent UI Changes

- new Cortex logo system integrated using `/Logo.svg` and `/Logo_Notext.svg`
- sidebar logo was resized down for better balance
- landing navbar logo was reduced and polished
- auth brand was redesigned to use icon-only logo + manual `CORTEX / COMMUNITY` text
- auth left panel feature cards were widened to use more of the panel width
- demo accounts card was removed from the login UI
- loading UI was polished with branded global loader and stable protected loading behavior
- leaderboard was redesigned to focus on podium, rewards, status, and ranking
- leaderboard notes panel was removed
- leaderboard top 3 podium cards were enriched with compact stats and contribution labels
- leaderboard filter/search/sort control bar alignment was cleaned up and is currently completed

## 5. Current Routes

### Public

- `/` -> implemented landing page
- `/login` -> implemented
- `/register` -> implemented
- `/forgot-password` -> implemented

### Protected Community

- `/questions` -> implemented
- `/questions/ask` -> implemented
- `/questions/[id]` -> implemented
- `/questions/[id]/edit` -> implemented
- `/messages` -> implemented
- `/profile` -> implemented
- `/leaderboard` -> implemented
- `/users/[username]` -> implemented
- `/topics` -> placeholder / next major feature target
- `/video-lessons` -> placeholder / partial
- `/coding-challenges` -> placeholder / partial
- `/events` -> placeholder / partial
- `/settings` -> exists
- `/certificates/[id]` -> implemented preview + PDF export
- `/notifications` -> route exists
- `/bookmarks` -> route exists
- `/ask-question` -> route folder exists alongside `/questions/ask`

### Instructor

- `/instructor/assignments` -> exists
- `/instructor/announcements` -> exists
- `/instructor/ratings` -> exists

### Admin

- `/admin` -> exists
- `/admin/analytics` -> exists
- `/admin/announcements` -> exists
- `/admin/categories` -> exists
- `/admin/coding-challenges` -> exists
- `/admin/feedback` -> exists
- `/admin/moderation` -> exists
- `/admin/users` -> exists
- `/admin/video-lessons` -> exists

## 6. Stores / Data Files

Important stores and data sources:

- mock users:
  - `src/lib/mock-users.ts`
  - `src/data/mock-users.ts`
- mock questions:
  - `src/lib/mock-questions.ts`
- mock messages:
  - `src/data/mock-messages.ts`
- mock notifications:
  - `src/data/mock-notifications.ts`
- badge catalog:
  - `src/data/mock-badges.ts`
- question store:
  - `src/store/use-question-store.ts`
- message store:
  - `src/store/use-message-store.ts`
- notification store:
  - `src/store/use-notification-store.ts`
- reputation store:
  - `src/store/use-reputation-store.ts`
- leaderboard helpers:
  - `src/lib/leaderboard.ts`
- public user helpers:
  - `src/lib/users.ts`
- achievements mock data:
  - `src/lib/mock-achievements.ts`

## 7. Known Issues / UI TODOs

- confirm leaderboard control bar alignment visually across all breakpoints after the recent cleanup
- review leaderboard cards for any remaining empty spacing or density issues
- confirm all public profile links from leaderboard, questions, answers, notifications, and messages behave correctly
- confirm message attachment persistence behavior after refresh, especially metadata-only file/video cases
- re-check auth page spacing and visual balance after demo accounts removal
- continue responsive QA across desktop, tablet, and mobile for messages, leaderboard, profile, and public profiles
- keep checking protected navigation loading behavior to avoid full-shell flicker
- favicon/app-icon setup may still need a final polish pass if browser tab metadata is not fully settled
- replace any remaining unsafe or remote avatar URLs with stable local mock avatars if still present
- certificate PDF output still needs final visual polish to match browser preview more closely

## 8. Next Recommended Feature

Next feature should be **Topics Page**:

- `/topics`
- topic search
- topic cards
- popular topics
- question count
- follower count mock
- top contributors
- follow / unfollow topic mock

Then continue with:

- `/topics/[slug]`
- Video Lessons
- Coding Challenges
- Settings polish
- Docker setup
- backend planning
- WebSocket real-time chat later

## 9. Future Backend / WebSocket Plan

- the current app is still mock-only
- no backend is connected yet
- Zustand stores are being used as a frontend persistence layer, but the store actions are intentionally structured so they can migrate to backend APIs later
- messages should later support WebSocket for real-time delivery, typing, and presence
- attachments will later need backend upload and file storage
- notifications should later be driven by backend events and/or WebSocket push
- reputation, badges, leaderboard, and public profiles should later read from backend data instead of mock-only sources

## 10. How to Continue Later

Recommended resume flow:

1. run:

```bash
npm run dev
```

2. manually verify the main flows:

- `/questions`
- `/messages`
- `/leaderboard`
- `/profile`
- `/login`

3. after confirming the current UI is stable, continue from the Topics Page
4. do not start backend integration until the frontend demo flow feels stable and polished

Useful checks:

```bash
npx tsc --noEmit
npm run lint
```

When finishing the next feature batch:

- update `PROJECT_NOTES.md`
- record changed files
- record how to test the feature
- record the next recommended step instead of leaving the handoff implicit

## Current Mock Credentials

Keep for developer testing only. Do not re-add them to visible auth UI.

- `student@cortex.com` / `student123`
- `instructor@cortex.com` / `instructor123`
- `admin@cortex.com` / `admin123`
