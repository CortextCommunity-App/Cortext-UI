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
| `/login` | Guest/public only | Login with mock credentials | Complete | `src/app/(auth)/login/page.tsx`, `src/services/auth.service.ts` |
| `/register` | Guest/public only | Multi-step public registration mock | Complete | `src/app/(auth)/register/page.tsx` |
| `/forgot-password` | Guest/public | Mock reset OTP flow | Complete | `src/app/(auth)/forgot-password/page.tsx` |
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
| `/settings` | Authenticated | Settings page placeholder | Planned | `src/app/(protected)/settings/page.tsx` |
| `/topics` | Authenticated | Topics page placeholder | Planned | `src/app/(protected)/topics/page.tsx` |
| `/video-lessons` | Authenticated | Video lessons placeholder | Planned | `src/app/(protected)/video-lessons/page.tsx` |
| `/coding-challenges` | Authenticated | Coding challenges placeholder | Planned | `src/app/(protected)/coding-challenges/page.tsx` |
| `/events` | Authenticated | Events and hackathons placeholder | Planned | `src/app/(protected)/events/page.tsx` |

## Instructor Routes

| Route | Access | Purpose | Status | Main files |
| --- | --- | --- | --- | --- |
| `/instructor/assignments` | Instructor authenticated | Future assignments tool | Planned | `src/app/(protected)/instructor/assignments/page.tsx` |
| `/instructor/announcements` | Instructor authenticated | Future announcements tool | Planned | `src/app/(protected)/instructor/announcements/page.tsx` |
| `/instructor/ratings` | Instructor authenticated | Future ratings/reviews tool | Planned | `src/app/(protected)/instructor/ratings/page.tsx` |

Note: these routes are visible in instructor navigation but currently use `RoutePlaceholder`.

## Admin Routes

| Route | Access | Purpose | Status | Main files |
| --- | --- | --- | --- | --- |
| `/admin` | Admin only | Admin dashboard placeholder | Planned | `src/app/(protected)/(admin)/admin/page.tsx` |
| `/admin/users` | Admin only | User management placeholder | Planned | `src/app/(protected)/(admin)/admin/users/page.tsx` |
| `/admin/categories` | Admin only | Category management placeholder | Planned | `src/app/(protected)/(admin)/admin/categories/page.tsx` |
| `/admin/moderation` | Admin only | Moderation placeholder | Planned | `src/app/(protected)/(admin)/admin/moderation/page.tsx` |
| `/admin/analytics` | Admin only | Analytics placeholder | Planned | `src/app/(protected)/(admin)/admin/analytics/page.tsx` |
| `/admin/feedback` | Admin only | Feedback and polls placeholder | Planned | `src/app/(protected)/(admin)/admin/feedback/page.tsx` |
| `/admin/announcements` | Admin only | Admin announcements placeholder | Planned | `src/app/(protected)/(admin)/admin/announcements/page.tsx` |
| `/admin/video-lessons` | Admin only | Video lesson management placeholder | Planned | `src/app/(protected)/(admin)/admin/video-lessons/page.tsx` |
| `/admin/coding-challenges` | Admin only | Coding challenge management placeholder | Planned | `src/app/(protected)/(admin)/admin/coding-challenges/page.tsx` |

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
