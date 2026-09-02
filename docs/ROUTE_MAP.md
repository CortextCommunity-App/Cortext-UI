# Route Map

Status meanings:

| Status | Meaning |
| --- | --- |
| Complete | Route and main mock implementation exist and are usable for demo |
| Partial | Route exists and core UI exists, but missing backend/final polish/real behavior |
| Planned | Route exists mostly as placeholder or future target |
| Missing | Expected route does not currently exist |

## Public And Auth Routes

| Route | Access | Purpose | Status | Main files |
| --- | --- | --- | --- | --- |
| `/` | Guest/public | Landing page | Complete | `src/app/(public)/page.tsx`, `src/components/landing/*` |
| `/login` | Guest/public only | Login with REST API & mock fallback | Complete | `src/app/(auth)/login/page.tsx`, `src/services/auth.service.ts` |
| `/register` | Guest/public only | Multi-step public registration with live API & OTP verification | Complete | `src/app/(auth)/register/page.tsx` |
| `/verify-otp` | Guest/public | Dedicated 6-digit OTP verification page | Complete | `src/app/(auth)/verify-otp/page.tsx` |
| `/forgot-password` | Guest/public | Password recovery request sending OTP code | Complete | `src/app/(auth)/forgot-password/page.tsx` |
| `/reset-password` | Guest/public | Dedicated password reset page with OTP & new password submission | Complete | `src/app/(auth)/reset-password/page.tsx` |
| `/_not-found` | Public | Branded 404 | Complete | `src/app/not-found.tsx` |
| error/loading states | Public/app | Branded error/loading states | Complete | `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/loading.tsx` |

## Protected Community Routes

| Route | Access | Purpose | Status | Main files |
| --- | --- | --- | --- | --- |
| `/questions` | Student, Instructor, Admin authenticated | Main questions feed and community home | Complete | `src/app/(protected)/questions/page.tsx`, `src/components/questions/QuestionsFeed.tsx` |
| `/questions/ask` | Authenticated | Ask a new Markdown question | Complete | `src/app/(protected)/questions/ask/page.tsx`, `src/components/questions/AskQuestionForm.tsx` |
| `/ask-question` | Authenticated | Legacy/alternate ask route placeholder | Planned | `src/app/(protected)/ask-question/page.tsx` |
| `/questions/[id]` | Authenticated | Question detail, answers, answer editor | Partial | `src/app/(protected)/questions/[id]/page.tsx`, `src/components/questions/QuestionDetailRoute.tsx`, `src/components/questions/QuestionDetailView.tsx` |
| `/questions/[id]/edit` | Authenticated | Edit local demo question | Partial | `src/app/(protected)/questions/[id]/edit/page.tsx`, `src/components/questions/QuestionEditRoute.tsx`, `src/components/questions/QuestionEditForm.tsx` |
| `/messages` | Authenticated | Direct and group mock chat | Partial | `src/app/(protected)/messages/page.tsx`, `src/components/messages/MessagesWorkspace.tsx` |
| `/leaderboard` | Authenticated | Community ranking | Complete | `src/app/(protected)/leaderboard/page.tsx`, `src/components/leaderboard/LeaderboardPage.tsx` |
| `/profile` | Authenticated | Current user profile, tabs, badges, achievements | Complete | `src/app/(protected)/profile/page.tsx`, `src/components/profile/*` |
| `/users/[username]` | Authenticated | Public community profile | Complete | `src/app/(protected)/users/[username]/page.tsx`, `src/components/users/PublicUserProfilePage.tsx` |
| `/certificates/[id]` | Authenticated | Certificate preview and PDF download | Partial | `src/app/(protected)/certificates/[id]/page.tsx`, `src/components/certificates/CertificatePreview.tsx` |
| `/notifications` | Authenticated | Notification page placeholder | Planned | `src/app/(protected)/notifications/page.tsx` |
| `/bookmarks` | Authenticated | Bookmarks page placeholder | Planned | `src/app/(protected)/bookmarks/page.tsx` |
| `/settings` | Authenticated | Account security and password settings | Complete | `src/app/(protected)/settings/page.tsx`, `src/components/settings/ChangePasswordForm.tsx` |
| `/topics` | Authenticated | Topics page placeholder | Planned | `src/app/(protected)/topics/page.tsx` |
| `/events` | Authenticated | Live events and hackathons discovery page | Complete | `src/app/(protected)/events/page.tsx`, `src/components/events/EventsOverview.tsx` |
| `/events/[id]` | Authenticated | Event detail full-page view with hero, two-column layout, and RSVP | Complete | `src/app/(protected)/events/[id]/page.tsx` |

## Instructor & Student Shared Routes

Students and Instructors share identical sidebar navigation (`/questions`, `/messages`, `/leaderboard`, `/events`). Instructors retain in-feed question answer endorsement capabilities (`POST /api/v1/answers/{id}/verify`).

## Admin Routes

| Route | Access | Purpose | Status | Main files |
| --- | --- | --- | --- | --- |
| `/admin` | Admin only | KPI Dashboard (`GET /api/v1/admin/stats`), user moderation, and live activity stream | Complete | `src/app/(protected)/(admin)/admin/page.tsx` |
| `/admin/users` | Admin only | Legacy route redirects to the unified admin dashboard | Redirected | `src/app/(protected)/(admin)/admin/users/page.tsx` |
| `/admin/audit-logs` | Admin only | Legacy route redirects to `/admin/users` | Redirected | `src/app/(protected)/(admin)/admin/audit-logs/page.tsx` |
| `/admin/analytics` | Admin only | Analytics placeholder | Planned | `src/app/(protected)/(admin)/admin/analytics/page.tsx` |
| `/admin/feedback` | Admin only | Feedback and polls placeholder | Planned | `src/app/(protected)/(admin)/admin/feedback/page.tsx` |

Admin access is enforced by `src/app/(protected)/(admin)/layout.tsx`.

## API And Utility Routes

| Route | Access | Purpose | Status | Main files |
| --- | --- | --- | --- | --- |
| `/api/auth/[...nextauth]` | Auth system | NextAuth handlers | Complete | `src/app/api/auth/[...nextauth]/route.ts`, `src/auth.ts` |
| `/auth/logout` | Authenticated/browser | Logout route helper | Complete | `src/app/auth/logout/route.ts` |

## Missing Expected Routes

| Route | Status | Note |
| --- | --- | --- |
| `/topics/[slug]` | Missing | Planned after Topics MVP |
| real backend API routes | Missing | Do not add until backend integration is requested |
| WebSocket route | Missing | Future messages/notifications work |
