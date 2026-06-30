# Next Steps

Prioritized roadmap for Cortex Community.

## 1. Must Finish For Midterm

| Priority | Task | Why |
| --- | --- | --- |
| 1 | Run live responsive QA at `320`, `375`, `430`, `768`, `1024`, `1280`, `1440` widths | Static checks pass, but visual QA is still needed |
| 2 | Build Topics MVP at `/topics` | Current next recommended feature and route is placeholder |
| 3 | Polish question detail and answer flows | Core product depends on Q&A being credible |
| 4 | Resolve `/ask-question` placeholder decision | Avoid duplicate ask-question experience beside `/questions/ask` |
| 5 | Improve certificate PDF visual match | Current export works but design is not final |
| 6 | Clean known lint warnings if still present | Keep project handoff clean |

## 2. Student Features

| Priority | Task | Route |
| --- | --- | --- |
| 1 | Topics page with search, topic cards, question counts, top contributors, follow/unfollow mock | `/topics` |
| 2 | Topic detail page | `/topics/[slug]` |
| 3 | Bookmarks page backed by saved questions | `/bookmarks` |
| 4 | Full notifications page | `/notifications` |
| 5 | Settings page for profile/preferences/notification toggles | `/settings` |
| 6 | Video lessons mock page with lesson cards and player layout | `/video-lessons` |
| 7 | Coding challenges mock page with challenge list/detail/editor/results | `/coding-challenges` |
| 8 | Events and hackathons page with cards and registration modal | `/events` |
| 9 | Improve profile edit flow once backend direction is clear | `/profile` |

## 3. Instructor Features

| Priority | Task | Route |
| --- | --- | --- |
| 1 | Question assignments MVP | `/instructor/assignments` |
| 2 | Instructor announcements MVP | `/instructor/announcements` |
| 3 | Instructor ratings/feedback MVP | `/instructor/ratings` |
| 4 | Instructor verified-answer workflow rules | `/questions/[id]` |
| 5 | Instructor-specific profile refinements | `/profile` |

## 4. Admin Features

| Priority | Task | Route |
| --- | --- | --- |
| 1 | Admin dashboard mock KPIs | `/admin` |
| 2 | User management table with responsive wrapper | `/admin/users` |
| 3 | Category management mock CRUD | `/admin/categories` |
| 4 | Moderation queue mock UI | `/admin/moderation` |
| 5 | Analytics charts with responsive containers | `/admin/analytics` |
| 6 | Feedback and polls mock management | `/admin/feedback` |
| 7 | Announcement management | `/admin/announcements` |
| 8 | Video lesson management | `/admin/video-lessons` |
| 9 | Coding challenge management | `/admin/coding-challenges` |

## 5. Backend Integration

Do this only after the mock frontend demo is stable.

| Priority | Task | Notes |
| --- | --- | --- |
| 1 | Define Spring Boot API contract | Auth, users, questions, answers, messages, notifications, achievements, certificates |
| 2 | Replace mock login with backend login | Preserve role redirects |
| 3 | Add authenticated `/me` user fetch | Replace mock current-user lookup |
| 4 | Migrate questions/answers from Zustand to API | Keep optimistic UI only if needed |
| 5 | Migrate profile, achievements, certificates | Include certificate verification/download endpoints |
| 6 | Add file upload backend | Needed for real message attachments |
| 7 | Add WebSocket for messages and notifications | Typing/presence can follow later |
| 8 | Replace mock admin/instructor data with API-backed pages | Start after APIs exist |

## 6. Testing And Deployment

| Priority | Task | Notes |
| --- | --- | --- |
| 1 | Keep `npm run lint` passing | Existing warnings should be cleaned when practical |
| 2 | Keep `npx tsc --noEmit` passing | Run before handoff |
| 3 | Keep `npm run build` passing | May need network for Google Fonts |
| 4 | Add component/page smoke tests when test stack is chosen | No test framework is currently configured |
| 5 | Add responsive QA checklist to PR/handoff process | Use widths listed above |
| 6 | Add Docker setup after frontend demo stabilizes | Currently planned, not implemented |
| 7 | Add deployment docs | After target platform is known |

## Current Recommendation

Next development task should be `/topics` MVP unless the user requests a different feature.
