# Feature Status

Status meanings:

| Status | Meaning |
| --- | --- |
| Complete | Usable in current mock frontend demo |
| Partial | Core UI or route exists, but final behavior/backend/polish is incomplete |
| Planned | Placeholder or future target |
| Missing | Not present in repository |

| Feature | Role | Status | Current implementation | Missing work | Related route | Related files |
| --- | --- | --- | --- | --- | --- | --- |
| Landing page | Guest | Complete | Long public marketing page with navbar, hero, sections, footer | Ongoing content polish only | `/` | `src/app/(public)/page.tsx`, `src/components/landing/*` |
| Login | Guest | Complete | React Hook Form, Zod, NextAuth Credentials, role redirect | Backend auth integration later | `/login` | `src/app/(auth)/login/page.tsx`, `src/services/auth.service.ts`, `src/auth.ts` |
| Register | Guest | Complete | Multi-step mock registration with role selection and OTP | Real backend registration | `/register` | `src/app/(auth)/register/page.tsx`, `src/lib/validations/auth.ts` |
| Forgot password | Guest | Complete | Mock reset OTP/message flow | Real backend reset flow | `/forgot-password` | `src/app/(auth)/forgot-password/page.tsx` |
| Route protection | All authenticated roles | Complete | Protected layout calls `auth()`, proxy checks cookies, admin layout checks role | Backend auth/session model later | Protected routes | `src/app/(protected)/layout.tsx`, `src/app/(protected)/(admin)/layout.tsx`, `src/proxy.ts` |
| AppShell layout | Authenticated | Complete | Sidebar, TopNavbar, responsive mobile drawer/content area | Visual QA across all widths | All protected routes | `src/components/layout/AppShell.tsx`, `src/components/sidebar/*`, `src/components/layout/TopNavbar.tsx` |
| Sidebar navigation | Student, Instructor, Admin | Complete | Role-based navigation from config, collapse, mobile drawer, logout | None known beyond QA | All protected routes | `src/config/navigation.ts`, `src/components/sidebar/*` |
| TopNavbar | Authenticated | Complete | Search UI, notifications dropdown, theme icon, profile/settings menu | Theme behavior is icon-only/no full theme system | All protected routes | `src/components/layout/TopNavbar.tsx`, `src/components/layout/NotificationsDropdown.tsx` |
| Questions feed | Student, Instructor, Admin | Complete | Mock questions, search, filters, topic chips, right panel, ask link | Backend data later | `/questions` | `src/components/questions/QuestionsFeed.tsx`, `src/lib/mock-questions.ts` |
| Ask question | Authenticated | Complete | Markdown editor, course/topic shadcn Select, tags, Zustand add question | Backend create API later | `/questions/ask` | `src/components/questions/AskQuestionForm.tsx`, `src/store/use-question-store.ts` |
| Legacy ask route | Authenticated | Planned | Placeholder only | Decide whether to remove, redirect, or implement | `/ask-question` | `src/app/(protected)/ask-question/page.tsx` |
| Question detail | Authenticated | Partial | Full question content, Markdown preview, answers, answer editor, accept/edit/delete flows | Backend persistence, final QA/polish, permissions refinement | `/questions/[id]` | `src/components/questions/QuestionDetailRoute.tsx`, `src/components/questions/QuestionDetailView.tsx` |
| Question edit | Authenticated | Partial | Edit form for mock/local question state | Backend update API, permissions refinement | `/questions/[id]/edit` | `src/components/questions/QuestionEditRoute.tsx`, `src/components/questions/QuestionEditForm.tsx` |
| Markdown editor | Authenticated | Complete | `@uiw/react-md-editor` wrapped by Cortex components and global styles | Ongoing mobile/editor QA | Questions routes | `src/components/questions/CortexMarkdownEditor.tsx`, `src/app/globals.css` |
| Messages | Authenticated | Partial | Direct/group mock chat, group create/details, image/file/video mock attachments, unread counts | WebSocket, backend persistence, real uploads, voice notes | `/messages` | `src/components/messages/MessagesWorkspace.tsx`, `src/store/use-message-store.ts`, `src/data/mock-messages.ts` |
| Notifications dropdown | Authenticated | Partial | Persisted notification read/remove state and dropdown UI | Full notifications page, backend events/push | TopNavbar | `src/components/layout/NotificationsDropdown.tsx`, `src/store/use-notification-store.ts` |
| Notifications page | Authenticated | Planned | Placeholder only | Full notification list/settings | `/notifications` | `src/app/(protected)/notifications/page.tsx` |
| Reputation and badges | Student, Instructor, Admin | Partial | Zustand reputation events, badge unlocks, leaderboard/profile integration | Backend rules, admin controls, anti-duplication beyond local keys | Multiple | `src/store/use-reputation-store.ts`, `src/data/mock-badges.ts` |
| Leaderboard | Authenticated | Complete | Podium, ranking, filters, search, current-user status, links to public profiles | Backend data later, responsive visual QA | `/leaderboard` | `src/components/leaderboard/LeaderboardPage.tsx`, `src/lib/leaderboard.ts` |
| Profile | Authenticated | Complete | Rich current-user profile, stats, tabs, questions, saved questions, events, achievements | Edit profile backend flow later | `/profile` | `src/app/(protected)/profile/page.tsx`, `src/components/profile/*` |
| Public user profiles | Authenticated | Complete | User profile pages, stats, questions, answers, badges, message shortcut | Backend profile APIs later | `/users/[username]` | `src/components/users/PublicUserProfilePage.tsx`, `src/lib/users.ts` |
| Certificates | Authenticated | Partial | Browser preview and direct `jsPDF` PDF download | PDF visual polish, backend verification/download | `/certificates/[id]` | `src/app/(protected)/certificates/[id]/page.tsx`, `src/components/certificates/CertificatePreview.tsx` |
| Bookmarks page | Authenticated | Planned | Placeholder only | Saved-question list and actions | `/bookmarks` | `src/app/(protected)/bookmarks/page.tsx` |
| Settings page | Authenticated | Planned | Placeholder only | Account/preferences/notification settings | `/settings` | `src/app/(protected)/settings/page.tsx` |
| Topics | Authenticated | Planned | Placeholder only | Topic search, cards, follow/unfollow, topic detail | `/topics` | `src/app/(protected)/topics/page.tsx` |
| Video lessons | Authenticated | Planned | Placeholder only | Lesson list/player/progress | `/video-lessons` | `src/app/(protected)/video-lessons/page.tsx` |
| Coding challenges | Authenticated | Planned | Placeholder only | Challenge list/detail/editor/results | `/coding-challenges` | `src/app/(protected)/coding-challenges/page.tsx` |
| Events and hackathons | Authenticated | Planned | Placeholder only | Event list/detail/registration modal | `/events` | `src/app/(protected)/events/page.tsx` |
| Instructor assignments | Instructor | Planned | Placeholder only | Assignment management | `/instructor/assignments` | `src/app/(protected)/instructor/assignments/page.tsx` |
| Instructor announcements | Instructor | Planned | Placeholder only | Announcement create/list | `/instructor/announcements` | `src/app/(protected)/instructor/announcements/page.tsx` |
| Instructor ratings | Instructor | Planned | Placeholder only | Ratings/feedback view | `/instructor/ratings` | `src/app/(protected)/instructor/ratings/page.tsx` |
| Admin dashboard | Admin | Planned | Placeholder only | Metrics/actions/dashboard UI | `/admin` | `src/app/(protected)/(admin)/admin/page.tsx` |
| Admin user management | Admin | Planned | Placeholder only | User table/actions/forms | `/admin/users` | `src/app/(protected)/(admin)/admin/users/page.tsx` |
| Admin category management | Admin | Planned | Placeholder only | Category CRUD mock/backend later | `/admin/categories` | `src/app/(protected)/(admin)/admin/categories/page.tsx` |
| Admin moderation | Admin | Planned | Placeholder only | Reports/queue/actions | `/admin/moderation` | `src/app/(protected)/(admin)/admin/moderation/page.tsx` |
| Admin analytics | Admin | Planned | Placeholder only | Charts/KPIs | `/admin/analytics` | `src/app/(protected)/(admin)/admin/analytics/page.tsx` |
| Admin feedback/polls | Admin | Planned | Placeholder only | Polls/feedback lists | `/admin/feedback` | `src/app/(protected)/(admin)/admin/feedback/page.tsx` |
| Admin announcements | Admin | Planned | Placeholder only | Announcements management | `/admin/announcements` | `src/app/(protected)/(admin)/admin/announcements/page.tsx` |
| Admin video lesson management | Admin | Planned | Placeholder only | Lesson CRUD | `/admin/video-lessons` | `src/app/(protected)/(admin)/admin/video-lessons/page.tsx` |
| Admin coding challenge management | Admin | Planned | Placeholder only | Challenge CRUD | `/admin/coding-challenges` | `src/app/(protected)/(admin)/admin/coding-challenges/page.tsx` |
| Backend integration | All | Missing | TODO comments and planned response shapes only | Spring Boot API, PostgreSQL, auth token flow | N/A | Future backend repo/API |
| WebSocket realtime | Authenticated | Missing | Not implemented | Messages, notifications, typing, presence | `/messages` | Future backend/WebSocket |
