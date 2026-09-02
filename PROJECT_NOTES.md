# PROJECT_NOTES.md

Short working memory for Cortex Community. Keep this file concise and update it after meaningful work.

## Current Focus

- **Live Events & Hackathons Module (this session):**
  - Replaced the mocked `/events` calendar overview with API-backed responsive discovery cards, type tabs, search, attendee counts, optimistic registration/cancellation, and role-gated event creation.
  - Added `CreateEventModal` with validation and authenticated multipart banner upload through the Spring Boot MinIO endpoint.
  - The existing event detail, ticket, and QR check-in flows remain available while their data contract now supports banner URLs and registration state.

**Primary Integration Directive:** All UI components MUST fetch and mutate live data via the Spring Boot REST API (`http://localhost:8080/api/v1`). Hardcoded mock data, mock arrays, and mock stores are strictly prohibited and are being systematically replaced with typed REST API services.

- **Leaderboard & Profile Search Endpoints Fix (this session):**
  - **`LeaderboardController.java`** (Spring Boot) — Added `@Transactional(readOnly = true)` to resolve `LazyInitializationException` when serializing `UserProfile.getUser()` entities.
  - **`UserProfileController.java`** (Spring Boot) — Moved `@GetMapping("/search")` before `@GetMapping("/{id}")` so requests to `/profiles/search` do not incorrectly match `/{id}` and fail UUID path variable conversion.
  - Verified live: Both `GET /api/v1/leaderboard?size=50` and `GET /api/v1/profiles/search` return **HTTP 200 OK** with complete user list and live MinIO avatars.
  - Static checks: `mvn test-compile` (BUILD SUCCESS), `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors).

- **Telegram-Style Delivery & Seen Receipts (`/messages`) (this session):**
  - **`MessagesWorkspace.tsx`** — Implemented Telegram/WhatsApp-style single-check (`✓`) and double-check (`✓✓`) status indicators next to the timestamp on all outgoing messages:
    - **Single Check (`✓`)** with pulse indicator when a message is pending/sending.
    - **Double Check (`✓✓`)** in bright cyan/sky blue when delivered and confirmed by the server.
  - Static checks: `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors).

- **Message Delivery & Entity Persistence Fix (`/messages`) (this session):**
  - **`Message.java` & `MessageServiceImpl.java`** (Spring Boot) — Fixed missing `sentAt` timestamp causing `DataIntegrityViolationException` / 500 error when saving messages. Added explicit `sentAt`, `isDeleted`, and `@PrePersist` callbacks across `Message`, `Conversation`, `ConversationMember`, and `MessageReaction` entities.
  - Verified live: `POST /api/v1/conversations/{id}/messages` successfully sends messages, saves to PostgreSQL, returns HTTP 201 Created with sender profile avatar, and delivers instantly.
  - Static checks: `mvn compile` (BUILD SUCCESS, 201 source files compiled), `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors).

- **Live Avatar & Profile Synchronization Across Login & Top Navbar (this session):**
  - **`AuthenticatedUserResponse.java`** (Spring Boot) — Added `avatarUrl` field to the authentication DTO.
  - **`AuthServiceImpl.java`** (Spring Boot) — Injected `UserProfileRepository` into `AuthServiceImpl` and resolved `UserProfile.profileImageUrl` for `login()` and `getCurrentUser()`.
  - **`src/services/auth.service.ts`** (Next.js) — Mapped `rawUser.avatarUrl` directly into `user.avatar` and `user.profileImageUrl` upon `loginWithApi()`, synchronizing Zustand `useAuthStore` and session storage on login.
  - **`AppShell.tsx`** — Added on-mount profile synchronization query to `profileService.getMyProfile()`, ensuring top navbar user avatar reacts dynamically and accurately without requiring page reloads.
  - **`ProtectedLayout.tsx`** — Injected server-side profile fetch to hydrate SSR user avatar immediately with MinIO/S3 avatar URL.
  - Verified live: `POST /api/v1/auth/login` and `GET /api/v1/auth/me` return live MinIO avatar URL (`http://localhost:9000/cortex-media/avatars/...`), and static checks pass (`npx tsc --noEmit` and `npm run lint` 0 errors).

  - **`UserProfileController.java`** (Spring Boot) — Added authenticated `@PostMapping("/change-password")` alias endpoint.
  - **`AuthServiceImpl.java`** (Spring Boot) — Validates current password using `BCryptPasswordEncoder.matches()`, ensures new password matches confirm password and differs from current password, encrypts new password, and persists to PostgreSQL.
  - **`src/services/auth.service.ts`** (Next.js) — Connected `authService.changePassword(data)` to `POST /api/v1/auth/change-password`.
  - **`ChangePasswordForm.tsx`** — Wired React Hook Form to `authService.changePassword`, with instant visual feedback via Sileo toasts, live password strength meter calculation, and field error rendering.
  - **`AccountSettingsWorkspace.tsx`** — Cleaned up redundant outer card wrapper to display the IDE terminal header `~/cortex/settings/security.ts` cleanly in the `Password & Security` tab.
  - Verified live: tested invalid current password (properly rejected with 401) and valid password change (200 OK persisted to database).
  - Static checks: `mvn compile` (BUILD SUCCESS, 201 source files compiled), `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors).


- **Multipart FormData Upload & Server-Side Token Resolution (this session):**
  - **`src/lib/api-client.ts`** — Fixed issue where manually passing `Content-Type: multipart/form-data` stripped the browser's boundary delimiter (causing Spring Boot multipart parsing to fail silently). `fetchApi` now explicitly deletes `Content-Type` for `FormData` requests so the browser computes `multipart/form-data; boundary=...` properly.
  - **`src/lib/api-client.ts`** — Added server-side cookie resolution using `next/headers` `cookies()` for SSR requests, enabling server components to fetch authenticated profile data (`GET /api/v1/profiles/me`) directly.
  - **`src/services/profile.service.ts`** — Removed manual `Content-Type` header from `uploadAvatar(file)`.
  - **`src/components/profile/EditProfileModal.tsx`** — Made upload errors explicit rather than swallowed silently, updated avatar preview immediately, and propagated URL on save.
  - **`src/components/profile/ProfileView.tsx`** — Added on-mount fresh profile fetch (`GET /api/v1/profiles/me`) and bound `profileImagePath` reactively to Zustand `authUser.avatar || authUser.profileImageUrl`.
  - Verified static checks with `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors).

- **MinIO S3 Object Storage in Docker (this session):**
  - **`docker-compose.yml`** — Configured `minio/minio:latest` storage container on ports `9000` (S3 API) and `9001` (Web Console UI) with persistent volume `storage_data`.
  - Switched Docker context to `default` and started container `cortex-storage` (`docker compose up -d storage`).
  - **`application.yaml` & `RustFsProperties.java`** — Updated S3 credentials to `cortex_admin` / `cortex_password123` with bucket `cortex-media`.
  - **`RustFsStorageService.java`** — Added `@PostConstruct` startup routine that automatically creates bucket `cortex-media` and configures a public read policy (`s3:GetObject` on `arn:aws:s3:::cortex-media/*`).
  - Verified live upload: avatar uploaded to MinIO S3 bucket, returned `http://localhost:9000/cortex-media/avatars/...`, streamed 161KB image with HTTP 200, and persisted URL in PostgreSQL.

- **Avatar Upload Persistence & Local Storage Fallback (this session):**
  - Identified root cause of avatar disappearing after page refresh: MinIO/RustFS S3 was not running on local port 9000, causing uploaded avatars to store unreachable `http://localhost:9000/...` URLs that failed in the browser and reverted to fallback initials "SK".
  - **`RustFsStorageService.java`** (Spring Boot) — Implemented local disk storage fallback (`uploads/avatars/{filename}`) when S3 is unavailable, serving active HTTP URLs via `http://localhost:8080/api/v1/profiles/avatar-file/{filename}`.
  - **`UserProfileController.java`** (Spring Boot) — Added public `@GetMapping("/avatar-file/{filename:.+}")` image streaming endpoint with caching headers.
  - **`SecurityConfig.java`** (Spring Boot) — Added `GET` and `HEAD` permitAll for `"/api/v1/profiles/avatar-file/**"`.
  - **`UpdateFullProfileRequest.java` & `UserProfileServiceImpl.java`** — Added `avatarUrl` and `profileImageUrl` to the `PUT /api/v1/profiles/me` request DTO and persisted directly to PostgreSQL.
  - **`src/services/profile.service.ts` & `AccountSettingsWorkspace.tsx`** — Wired `avatarUrl` into `updateMyProfile` payload and synchronized Zustand `useAuthStore`.
  - Verified live: uploaded real Spiderman avatar, fetched binary stream with HTTP 200, and verified `GET /profiles/me` returned the active serveable URL.

- **Settings Page Live Backend Persistence (this session):**
  - **`src/app/(protected)/settings/page.tsx`** — Purged static mock user defaults and connected server component directly to `profileService.getMyProfile()`.
  - **`AccountSettingsWorkspace.tsx`** — Added on-mount fresh data fetching (`GET /api/v1/profiles/me`) and connected `onSaveProfile` directly to `profileService.updateMyProfile` (`PUT /api/v1/profiles/me`) and `profileService.uploadAvatar` (`POST /api/v1/profiles/avatar`).
  - Synchronized Zustand `useAuthStore` with updated first name, last name, username, and avatar URL so the top navbar immediately reflects live profile changes.
  - Verified live database persistence with `PUT /profiles/me` and `GET /profiles/me` and static checks (`npx tsc --noEmit` & `npm run lint` with 0 errors).

- **Profile Service & Live Profile Management (this session):**
  - **`src/services/profile.service.ts`** — Built typed `UserProfile`, `UpdateProfileRequest`, and connected `getMyProfile()` (`GET /api/v1/profiles/me`), `getProfileById()` (`GET /api/v1/profiles/{id}`), `updateMyProfile()` (`PUT /api/v1/profiles/me`), and `uploadAvatar()` (`POST /api/v1/profiles/avatar`).
  - **`UserProfileController.java`** (Spring Boot) — Added `GET /api/v1/profiles/{id}` endpoint and verified with `mvn compile -DskipTests`.
  - **`EditProfileModal.tsx`** — Created interactive Edit Profile modal with image upload, full name, username, bio, department/university, location, portfolio URL, and interactive skill tags.
  - **`ProfileView.tsx` & `ProfileHeader.tsx`** — Integrated `onEditProfile` modal trigger, live profile state updates, and synchronized Zustand auth store.
  - **`src/app/(protected)/profile/page.tsx`** — Purged static mock arrays and connected directly to live `profileService.getMyProfile()`.
  - Verified with `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), and `npm run build` (29 routes compiled cleanly).

- **Collapsible & Responsive Messaging Sidebar (this session):**
  - **`MessagesWorkspace.tsx`** — Made the conversation list collapsible to compact avatar-only mode (`w-16 md:w-20`) with a smooth toggle button (`SidebarSimple`).
  - Added full mobile and split-screen responsive handling (`< 768px`): hides sidebar when conversation is active and shows a prominent `"← Back to Messages"` button in the chat header.
  - Fixed badge text wrapping and overflow with `shrink-0 whitespace-nowrap` and `truncate` text handling on titles and message snippets.
  - Verified with `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors).

- **Chat Ordering, Timestamps & Date Dividers (this session):**
  - **`MessagesWorkspace.tsx`** — Fixed chat inversion by sorting messages strictly in ascending chronological order (`oldest -> newest`).
  - Added formatted timestamp metadata on incoming and outgoing message bubbles (e.g. `10:35 PM`).
  - Added dynamic centered date separators (`"Today"`, `"Yesterday"`, or formatted calendar date) when consecutive messages span multiple calendar days.
  - Implemented auto-scroll to bottom on message list updates and optimistic message appends.
  - Passed `npx tsc --noEmit`, `npm run lint`, and Next.js production build (`npm run build`) with 0 errors.

- **1-on-1 Messaging & Spring Boot Backend Fixes (this session):**
  - **`CreateConversationRequest.java`** — Added `participantIds`, `isGroup`, `title` fields and helper methods (`getConversationType()`, `getName()`, `getResolvedRecipientUserIds()`) so Spring Boot correctly maps both JSON payloads and Multipart form data from Next.js.
  - **`MessageController.java`** — Added dedicated `@RequestBody` handler for `consumes = MediaType.APPLICATION_JSON_VALUE` on `POST /api/v1/conversations`, resolving the empty object binding caused by `@ModelAttribute`.
  - **`MessageServiceImpl.java`** — Implemented direct 1-on-1 conversation deduplication: when a chat between User A and User B already exists, returns the existing thread. Added both creator and recipient to `ConversationMember` records so `getMyConversations()` returns the conversation in both users' inboxes.
  - **`UserProfileServiceImpl.java` & `UserProfileController.java`** — Updated `searchProfiles` to query all registered users via `UserRepository.findUsersWithFilters` (searching `firstName`, `lastName`, `username`, `email`), resolving avatars dynamically and making query parameter optional (`defaultValue = ""`).
  - **`MessagesWorkspace.tsx`** — Added 3-second background auto-polling for conversations and active messages, window focus synchronization, and dual participant ID dispatch. All static checks and Maven compile pass cleanly.

- **AnswerItem & Question Detail Role Boundaries (this session):**
  - **`AnswerItem.tsx`** — Created dedicated component encapsulating strict role permissions:
    - `"Accept Solution"` strictly restricted to the question's author (`isQuestionAuthor = currentUser?.id === questionAuthorId || currentUser?.fullName === questionAuthorName`). Calls `PATCH /api/v1/answers/{id}/accept` / `unaccept`.
    - `"Verify / Endorse"` strictly restricted to `INSTRUCTOR` and `ADMIN` roles (`isInstructorOrAdmin = role === 'INSTRUCTOR' || role === 'ADMIN'`). Calls `POST /api/v1/answers/{id}/verify` / `unverify`.
    - Real-time `onRefresh` callback refetches live question details and answers from `GET /api/v1/questions/{id}`.
  - **`QuestionDetailView.tsx`** — Replaced manual answer markup with `AnswerItem` and added automatic state refresh after answer CRUD actions.
  - **`question.service.ts` & `mock-questions.ts`** — Added `authorId` and `isVerified` mapping to `MockAnswer` and `MockQuestion`.

- **Dynamic Taxonomy & Question Creation (`taxonomy.service.ts`, `AskQuestionForm.tsx`):**
  - **`taxonomy.service.ts`** — Updated `getCategories` (`GET /api/v1/categories`) and `getTags` (`GET /api/v1/tags`) with typed `Category` and `Tag` interfaces and safe envelope unwrapping.
  - **`AskQuestionForm.tsx`** — Form dynamically loads live categories, synchronizes topic/domain, and cross-references user-entered tags with live database tags with `(verified)` badge indicators.
  - **`Dockerfile` & `.dockerignore`** — Production multi-stage standalone Dockerfile and `.dockerignore` created for lightweight deployment. Output standalone enabled in `next.config.ts`.

- **Questions Ecosystem — Full Live API Integration (this session):**
  - **`question.service.ts`** — Extended with 6 new typed service methods: `getUserSnapshot`, `getPopularTags`, `getTopContributors`, `getBookmarks`, `upvoteAnswer`, `deleteAnswer`. Added `SnapshotDTO`, `PopularTagDTO`, `TopContributorDTO` interfaces and `normalizePopularTag`, `normalizeContributor` normalizers.
  - **`QuestionsFeed.tsx`** — Removed `popularTopics` and `topContributors` static mock imports. Parallel `Promise.allSettled` fetch on mount for all three sidebar data sources (snapshot, tags, contributors) — fails silently. `snapshot` now prefers live API response and falls back to Zustand → static mock. Right panel receives live `liveTags` and `liveContributors`.
  - **`QuestionsRightPanel.tsx`** — Removed `getMockUserByFullName` mock user lookup. Props now accept live DTO shapes (`LiveTopicCount`, `LiveContributor`). Contributors link directly via `contributor.username` from API. Empty state shown when no data is available.
  - **`QuestionDetailView.tsx`** — All six mutating actions now call the live API with optimistic UI: upvote question, bookmark, upvote answer, verify answer, accept answer, delete answer, delete question. API calls are async with error revert.
  - **`BookmarksClient.tsx`** + **`bookmarks/page.tsx`** — `/bookmarks` upgraded from `RoutePlaceholder` to a full live page: skeleton loaders, error banner with Retry, empty state, and `QuestionCard` list. Un-bookmarking a card immediately removes it from the list. Auth guard uses `cortex_access_token` cookie pattern.

- **Messages Route Auth Fix ([`messages/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/messages/page.tsx))**: Fixed `/messages` redirecting JWT-authenticated users to `/login`. Page now reads `cortex_access_token` / `cortex_auth` cookie alongside NextAuth session, mirroring the protected layout pattern.

- **Messages Workspace Conversation Fallback ([`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx), [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts))**: `initializeMessages` now maps live user IDs into seed conversations and selects a default conversation so the chat panel always has content visible. `effectiveUserId` fallback in the workspace ensures JWT-authenticated users always see their conversations.

- **Questions 500 Fix — `filter=latest` → no param ([`question.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/question.service.ts))**: `buildBackendParams()` is now actually called in `getQuestions()`. When `filter` is `"latest"` (the default), the param is **omitted entirely** to avoid Spring Boot enum-parse 500. Other tabs map to uppercase enums (`UNANSWERED`, `ANSWERED`, `POPULAR`, `NEEDS_ATTENTION`).

- **`normalizeBackendQuestion` Shape Mismatch Fixed ([`question.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/question.service.ts))**: Rewrote to return the correct flat `MockQuestion` shape (`authorName`, `authorRole`, `authorAvatarUrl`, `excerpt`) that `QuestionCard` / `QuestionsFeed` use. Previous version had a nested `author: {}` object that caused silent render failures.

- **Feed Refetch After Question Creation ([`QuestionsFeed.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsFeed.tsx), [`AskQuestionForm.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/AskQuestionForm.tsx))**: `AskQuestionForm` now redirects to `/questions?refresh=<timestamp>`. `QuestionsFeed` reads the `?refresh` URL param via `useSearchParams` and includes it in the fetch effect deps — no inner `setState` in effect (lint compliant). Added a **Retry** button for network error states.

- **Error Banner in Questions Feed**: When Spring Boot is unreachable, shows a red error card with the error message, server hint, and a Retry button (increments `retryCount` state to re-trigger the fetch effect).

- **Removed `apiClient.defaults.headers` TS Errors ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx), [`useAuthStore.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/useAuthStore.ts))**: `apiClient` is a native-fetch wrapper, not Axios — `.defaults` doesn't exist. Token is already picked up automatically by `resolveAuthToken()` inside `api-client.ts` on every request. Removed the dead code.

- **TypeScript Strict Fixes**: Removed `status`, `profileImageUrl`, `reputation` from `UserSummary` literal (not in interface); added role union cast in `auth.service.ts`; removed non-existent `badges` field and added all required `MockUser` fields in `profile.service.ts`; replaced `twitter` with `telegram` in `MockUserSocialLinks`.

- **"Mock submit only" Placeholder Removed ([`AskQuestionForm.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/AskQuestionForm.tsx))**: Replaced the stale `"Mock submit only / TODO: Add Ask Question create flow"` card with a "Tips for a great question" card. The form is fully wired to `POST /api/v1/questions`.

- 100% Live Spring Boot REST API Service Integration Across Core Domains:
  - **Questions Feed & Q&A Service ([`question.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/question.service.ts), [`QuestionsFeed.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsFeed.tsx)): Implemented `getQuestions` (params: page, size, tag, search, filter), `getQuestionById`, `createQuestion`, `toggleUpvote`, `addAnswer`, `acceptAnswer`, and `verifyAnswer`. Replaced mock questions state with live querying, search keyword filtering, skeleton loaders, and empty state views.
  - **Events & QR Check-in Service ([`event.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/event.service.ts), [`CalendarWrapper.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/CalendarWrapper.tsx)): Implemented `getEvents`, `getEventById`, `registerForEvent` (RSVP), `getEventTicket` (QR pass token), `checkInAttendee` (camera scanner check-in validation), and `getMyRegistrations`. Connected live events and RSVP actions to the calendar and list views.
  - **Leaderboard & User Profiles ([`profile.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/profile.service.ts), [`LeaderboardPage.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/leaderboard/LeaderboardPage.tsx)): Implemented `getLeaderboard`, `getMyProfile`, and `getInstructorStats`. Wired live ranking scores and user standings to the `/leaderboard` table.
  - **Admin Command Center ([`admin.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/admin.service.ts), [`admin/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/(admin)/admin/page.tsx)): Implemented `getAdminStats`, `getUsers`, `updateUserStatus`, `updateUserRole`, `getAuditLogs`, and `deleteUser`. Wired platform KPI cards, user management table, suspend/restore, and role updates to live API endpoints.

- Live Authenticated User & Dynamic State Integration Across All Pages:
  - **Profile Page ([`ProfileView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/profile/ProfileView.tsx), [`profile/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/profile/page.tsx))**: Replaced hardcoded default profile identity with live dynamic binding to `useAuthStore.user`, showing the actual logged-in user's name, username, email, and role.
  - **App Shell & Top Navigation ([`AppShell.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/layout/AppShell.tsx))**: Dynamically reflects the live authenticated user's name, role badge, avatar, and ID across top navigation and sidebars.
  - **Settings Workspace ([`AccountSettingsWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/settings/AccountSettingsWorkspace.tsx))**: Pre-fills and updates live user profile attributes in `useAuthStore` on save.
  - **Question & Answer Authoring ([`AskQuestionForm.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/AskQuestionForm.tsx), [`QuestionDetailView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionDetailView.tsx))**: Automatically associates newly created questions and posted answers with the active authenticated user rather than static mock defaults.

- Auth Redirection & Middleware Route Guard Synchronization ([`proxy.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/proxy.ts), [`(protected)/layout.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/layout.tsx), [`(protected)/(admin)/layout.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/(admin)/layout.tsx), [`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx)):
  - **Synchronous Cookie Write on Login**: Sets `cortex_access_token` and `cortex_auth` with `SameSite=Lax; Path=/; max-age=86400`, sets `localStorage`, and triggers smooth `router.replace(destination)`.
  - **Middleware Guard Synchronization**: Directly inspects `cortex_access_token` in `src/proxy.ts` request cookies, preventing unauthenticated redirect loops.
  - **Protected Layout Token Inspection**: Updated `ProtectedLayout` and `AdminLayout` to evaluate `cookies().get("cortex_access_token")` alongside NextAuth session, eliminating hydration bounce.

- Eliminated Login Redirection Flicker & Hydration Lag ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx)):
  - **Removed Concurrent Refresh/Push**: Replaced concurrent `router.push()` + `router.refresh()` with a clean, unified location navigation cycle (`saveClientAuthSessionAndRedirect`).
  - **Synchronous Session Persistence**: Synchronously sets `cortex_access_token` (cookies & localStorage), updates `useAuthStore`, and sets Axios headers before triggering navigation to `/questions` or `/admin`, preventing intermediate unauthenticated white flashes.

- Spring Boot `response.data.payload` Envelope Support ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx), [`auth.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/auth.service.ts), [`api-client.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/lib/api-client.ts), [`auth.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/auth.ts)):
  - **Envelope Parser**: Supported Spring Boot's `{ success: true, payload: { accessToken: "...", user: { ... } } }` alongside `{ data: { ... } }` and flat keys across all token extraction and API unwrapping helpers.
  - **Role Resolution**: Evaluates `user?.role`, `user?.authorities?.[0]?.authority`, or `user?.roles?.[0]` with `ROLE_` prefix stripping.

- Spring Boot ApiResponse Envelope Token Path Extraction Fix ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx), [`auth.actions.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/actions/auth.actions.ts)):
  - **Multi-key Fallback Chain**: Fixed `"Authentication succeeded but no access token was returned"` by inspecting `body?.data?.accessToken`, `body?.accessToken`, `body?.data?.token`, `body?.token`, `body?.data?.access_token`, `body?.access_token`, `body?.data?.jwt`, and `body?.jwt`.
  - **User Object Resolution**: Checks `body?.data?.user`, `body?.user`, `body?.data?.userInfo`, `body?.userInfo`, and `body?.data`.
  - **Session & Header Storage**: Persists `cortex_access_token` and `cortex_auth` to `document.cookie` (Lax, 1-day/7-day), `localStorage`, `apiClient` default header, and Zustand `useAuthStore`.

- Next.js Server Actions for Spring Boot Auth Proxying ([`auth.actions.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/actions/auth.actions.ts)):
  - **`loginAction`**: Next.js Server Action (`'use server'`) proxying to `${BACKEND_API_URL}/auth/login`, setting HTTP-only `cortex_access_token` cookies with 7-day TTL, and returning user session data for store sync.
  - **`logoutAction`**: Server Action reading token, notifying `${BACKEND_API_URL}/auth/logout`, deleting session cookies, and redirecting to `/login`.
  - **`registerAction`**, **`verifyOtpAction`**, **`resendOtpAction`**, **`forgotPasswordAction`**, **`resetPasswordAction`**: Typed Server Actions connecting full auth flows.
  - **Login Form Integration ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx))**: Wired to `loginAction` with client-side Zustand store and toast notification synchronization.

- Direct Spring Boot API Login Function with Trimmed Credentials ([`auth.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/auth.service.ts)):
  - **Direct `login` Export**: Implemented `login(credentials)` posting directly to `${API_BASE_URL}/auth/login` with trimmed email and `withCredentials: true`.
  - **Exact Error Extraction**: Extracts backend messages from `error.response.data.message`, `error.response.data.errors[0]`, or `error.message`.
  - **Session Synchronization**: Populates `cortex_access_token` in cookies, localStorage, `apiClient` default header, and Zustand `useAuthStore`.

- Unified Login State Lifecycle & Error Handling ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx), [`api-client.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/lib/api-client.ts)):
  - **Reset State on Submit**: `setIsLoading(true)` and `setErrorMessage(null)` execute immediately at the start of `onSubmit`.
  - **Unified Notification Pattern**: Success logic executes strictly inside `try` with `sileo.success` toast before redirection; error handling displays `sileo.error` toast and sets `errorMessage`.
  - **Prevented Redundant Interceptor Toasts**: Scoped `api-client.ts` 401 handling so auth login errors don't trigger global session purge redirects or double error popups.

- Scrubbed Mock Text, Test Badges, and Bypass Fallbacks Across Auth Forms:
  - **Reset Password Form ([`reset-password/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/reset-password/page.tsx))**: Removed `Mock OTP: 123456` hint, set neutral placeholder `placeholder="••••••"`, and removed mock code bypass logic.
  - **OTP Verification Page ([`verify-otp/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/verify-otp/page.tsx))**: Removed `Mock OTP: 123456` label and hardcoded test code bypass.
  - **Register Form ([`register/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/register/page.tsx))**: Removed `Mock OTP: 123456` text and fallback bypass in `handleOtpSubmit`.
  - **Forgot Password Form ([`forgot-password/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/forgot-password/page.tsx))**: Cleaned error handling and feedback messages.

- Robust Spring Boot Login Response Parser & Token Extraction ([`auth.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/auth.service.ts), [`api-client.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/lib/api-client.ts)):
  - **Flexible Response Handling**: Fixed `Cannot destructure property 'accessToken' of 'response.data.data'` by safely parsing both standard `ApiResponse<AuthResponse>` (`response.data.data`) and flat Spring Boot DTO objects (`response.data`).
  - **Multi-key Token Fallback**: Supports `accessToken`, `token`, `access_token`, and `jwt`.
  - **Multi-key User Extraction**: Safely extracts user summary from `payload.user`, `payload.userInfo`, `payload.principal`, or top-level payload attributes.

- Exclusive Spring Boot API Login Integration & Purge of Mock Credentials:
  - **Direct `loginWithApi` ([`auth.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/auth.service.ts))**: Removed all `mock-users.ts` fallbacks. Authentication exclusively queries `POST /api/v1/auth/login`. On success, stores Bearer token in `cortex_access_token` cookies/localStorage, updates `useAuthStore`, and sets role redirect path.
  - **Login Form Direct Submission ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx))**: Wired directly to `loginWithApi(values)`, displaying server-provided error messages on failure and routing to `/admin` or `/questions` on success.
  - **NextAuth Authorize Integration ([`auth.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/auth.ts))**: Authorize callback connects directly to `POST /auth/login` endpoint without local mock credentials.

- Spring Boot Auth REST API Integration & Session Management:
  - **Base API Client & Interceptors ([`api-client.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/lib/api-client.ts))**: Singleton Axios client configured with `NEXT_PUBLIC_API_BASE_URL` (`http://localhost:8080/api/v1`), automatic Bearer token injection from `cortex_access_token` cookies/localStorage, 401 redirection to `/login`, and `unwrapApi<T>()` envelope extraction.
  - **Typed Auth Service ([`auth.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/auth.service.ts))**: Implemented full OpenAPI 3.1 contract (`login`, `register`, `verifyOtp`, `resendOtp`, `getMe`, `forgotPassword`, `resetPassword`, `changePassword`, `logout`) with hybrid NextAuth credentials fallback.
  - **Global Auth Store ([`useAuthStore.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/useAuthStore.ts))**: Centralized Zustand store managing `user`, `accessToken`, `isAuthenticated`, `isLoading`, and cookie/localStorage synchronization.
  - **Auth UI Wiring**:
    - **Login (`/login`)**: Connected form submit to `authService.login()` with automatic role-based redirect (`ROLE_ADMIN` -> `/admin`, `ROLE_STUDENT`/`ROLE_INSTRUCTOR` -> `/questions`).
    - **Register (`/register`)**: Connected to `authService.register()`, transitioning to inline OTP verification (`authService.verifyOtp()`) and resend OTP (`authService.resendOtp()`).
    - **OTP Verification (`/verify-otp`)**: Dedicated 6-digit OTP verification page pre-filling email from query parameters.
    - **Password Recovery (`/forgot-password`, `/reset-password`)**: Connected forgot-password request and dedicated `/reset-password` page with OTP and new password submission.
    - **Logout**: Sidebar logout wired to `authService.logout()`, `clearAuth()`, and NextAuth `signOut()`.

- Strict Visibility Rules for QR Actions & Attendee Roster ([`events/[id]/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/events/[id]/page.tsx)):
  - **Scenario A (Unregistered User, `!isUserRegistered && !isManager`)**: Displays only the primary "Register for Event" / RSVP dialog button. Hides all QR ticket and scanner actions.
  - **Scenario B (Registered Student, `isUserRegistered && !isManager`)**: Replaces registration button with green confirmed badge (`✓ Registration Confirmed`) and "View My Ticket & QR Pass" button. Hides scanner and attendee roster.
  - **Scenario C (Admin / Event Organizer, `isManager`)**: Displays gradient "Scan Attendee QR" camera button, "View Attendee Roster" button, and the full interactive "Manage Attendees" roster.

- Global `#qr-reader video` CSS Mirror & Rounded Styling ([`globals.css`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/globals.css), [`EventScannerDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventScannerDialog.tsx)):
  - Added global and scoped `#qr-reader video` CSS rules (`transform: scaleX(-1); -webkit-transform: scaleX(-1); object-fit: cover; border-radius: 1rem;`) ensuring standard horizontal mirror orientation and clean rounded border display.
  - Strict built-in webcam hardware filter and enlarged 280x280 QR scan frame verified.

- Strict Built-In Webcam Hardware Lock & Enlarged QR Frame ([`EventScannerDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventScannerDialog.tsx)):
  - **Strict Built-In Filter**: Queries `Html5Qrcode.getCameras()`, strictly rejects virtual and phone link devices (`redmi`, `phone`, `link`, `virtual`, `obs`, `droid`, `iriun`, `ipwebcam`), and locks onto internal laptop camera hardware (`usb`, `integrated`, `uvc`, `webcam`, `internal`, `front`, `hd camera`).
  - **Enlarged QR Scan Frame**: Increased `qrbox` dimensions to `280x280` and the glowing reticle container to `w-[270px] h-[270px]` for faster, higher-tolerance QR pass detection.
  - **Clean Teardown**: Guaranteed stream stop and clear on modal unmount / close.

- Physical Laptop Webcam Device ID Enforcement via `Html5Qrcode` ([`EventScannerDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventScannerDialog.tsx)):
  - **Device Filtering**: Discovers cameras via `Html5Qrcode.getCameras()`, strictly filtering out phone and virtual devices (`redmi`, `phone`, `link`, `virtual`, `obs`, `droid`, `iriun`), and selecting physical laptop hardware (`usb`, `integrated`, `uvc`, `webcam`, `internal`, `camera`).
  - **Explicit Device Initialization**: Binds directly to `laptopCam.id` with `Html5Qrcode.start()` on `#qr-reader` with 15 FPS and `aspectRatio: 1.0`.
  - **Mirrored Video & Strict Cleanup**: Applied `transform: scaleX(-1)` to `#qr-reader video` for mirror orientation and guaranteed `stop().then(() => clear())` on unmount.

- Direct Webcam Initialization in Event QR Scanner Modal ([`EventScannerDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventScannerDialog.tsx)):
  - **Removed Camera Selector UI**: Completely removed the camera dropdown selector row so the modal connects directly and seamlessly to the laptop's front webcam.
  - **Direct Webcam Constraints**: Automatically initializes `{ facingMode: "user" }` on modal open and strictly tears down/stops all media tracks on modal close or unmount.
  - **Mirrored Video & Frosted Styling**: Retained `transform: scaleX(-1)` mirrored video preview, glowing orange crosshairs scan reticle, live pulse indicator (`● Auto-detecting QR ticket code`), and frosted white modal aesthetic.

- Light-Themed Frosted White Event QR Scanner Modal ([`EventScannerDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventScannerDialog.tsx)):
  - **Frosted White Container**: Replaced dark navy container with `bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-6 shadow-2xl max-w-md w-full`.
  - **Clean Header & Live Badge**: `text-xl font-bold text-slate-900` with orange QR icon and soft blue `LIVE SCANNER` status badge (`bg-blue-50 text-blue-700 border border-blue-200/60 font-mono text-[11px]`).
  - **Camera Selector Row**: Styled with `bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2` and white dropdown select.
  - **Square Viewfinder with Crosshairs**: `aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-950` with glowing orange reticle, laser animation, and `scale-x-[-1]` mirrored video preview.
  - **Auto-Detection**: Integrated video frame QR scan loop and subtle pulse status indicator (`● Auto-detecting QR ticket code`). Removed manual ID input form entirely.

- Event Camera Scanner Mirrored Video & Streamlined Modal ([`EventScannerDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventScannerDialog.tsx)):
  - **Mirrored Video Preview**: Applied horizontal flip (`transform: scaleX(-1)`) to the scanner `<video>` element for natural, mirror-like camera feedback.
  - **Streamlined Scanner UI**: Removed obsolete mock simulation test buttons, keeping only the focused live video viewfinder and the manual Ticket/Attendee ID input verification form.
  - **API Check-In Dispatch**: Dispatches check-in to `/events/{id}/check-in` on scan, awards +20 reputation points, and presents verified status badges.

- Event Camera Scanner Integrated Webcam Priority & Device Switcher ([`EventScannerDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventScannerDialog.tsx)):
  - **Prioritized Integrated Webcams**: Enumerates available video input devices via `navigator.mediaDevices.enumerateDevices()` and prefers laptop integrated cameras (`/integrated|internal|webcam|facetime|front|hd camera|built-in|laptop/i`) over wireless/phone-linked cameras (`Redmi K40 Gaming`, Phone Link, virtual devices).
  - **Camera Switcher Dropdown**: Rendered sleek monospace device selector at the top of the scanner modal allowing seamless hot-switching between connected cameras.
  - **Strict Stream Lifecycle & Cleanup**: Cleanly stops all previous tracks before re-initializing streams and frees video device locks immediately upon modal closure or unmount.

- Event QR Ticket Pass & Live Camera Scanner Workflow ([`events/[id]/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/events/[id]/page.tsx), [`EventTicketModal.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventTicketModal.tsx)):
  - **Task 5 Event Pass**: "View QR Ticket" modal with branded frosted ticket card, event metadata, attendee identification, crisp deterministic SVG QR code matrix, and "Download Ticket" canvas-based image export.
  - **Task 5 Camera QR Scanner**: Admin/Organizer live camera scanner dialog with animated laser reticle, device camera selector, live test scan buttons, +20 reputation points automatic award with notification, and real-time Attendee Roster check-in badge update.
  - **Task 1 Environment & API Client**: Configured `.env.local` (`NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_WS_BASE_URL`, `NEXT_PUBLIC_STORAGE_BASE_URL`), verified `next.config.ts` remote patterns, and enhanced `src/lib/api-client.ts` with token forwarding, `ApiResponse<T>` unwrapping, and `sileo` validation error toasts.
  - **Tasks 2, 3, 4 Alignment**: Verified Question Details (`/questions/[id]`), Leaderboard Top 3 Podium (`/leaderboard`), and Admin Command Center (`/admin`) tabbed IDE container and KPI deck.

- Fixed `Toaster` `setState-in-render` Console Error ([`QuestionDetailView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionDetailView.tsx)):
  - Removed side-effect calls (`sileo.success()` / secondary `setState` calls) from inside `useState` functional updater callbacks in `handleToggleQuestionUpvote`, `handleToggleVerifyAnswer`, and `handleToggleBookmark`.
  - Side effects now execute cleanly in event handler scope, eliminating the React `Cannot update a component (Toaster) while rendering a different component` console warning.

- Question Details Landing Page Design System Alignment ([`QuestionDetailView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionDetailView.tsx), [`globals.css`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/globals.css)):
  - **Landing Page Frosted Cards**: Restyled primary question card and all answer cards with `bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]`.
  - **Upvote Button Tokens**: Upgraded upvote buttons on question and answer cards to `bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-600 border border-slate-200 hover:border-orange-200 rounded-xl px-3 py-1.5 font-mono text-xs font-semibold` (active: `bg-orange-50 text-orange-600 border-orange-300 font-bold`).
  - **Deep Navy `#0B192C` Terminal Blocks**: Styled all markdown pre/code blocks with Landing Page Deep Navy (`bg-[#0B192C] border border-[#1E3E62]/45 rounded-xl p-4 text-slate-100 font-mono text-xs shadow-inner`).
  - **Landing Page Tab Switcher & Gradient Action**:
    - Write / Preview tab switcher: `bg-slate-100/80 p-1 rounded-xl border border-slate-200/60` with active `bg-white text-[#0B192C] shadow-xs`.
    - Submit button: `bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all`.

- Question Details Page UX/UI Redesign ([`QuestionDetailView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionDetailView.tsx)):
  - **Task 1: Primary Question Card**: Top white card container (`bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs mb-6`) with title, author avatar, role badge, timestamp, full Markdown body, topic tags, upvote toggle (`↑ N votes`), bookmark toggle, share button, and owner/admin `Edit` / `Delete` actions.
  - **Task 2: Answers Header & Sorting**: Section header displaying `Answers (N)` with interactive sort switcher (`Top Voted`, `Newest`, `Oldest`).
  - **Task 3: Distinct Verified vs Accepted Badges**:
    - **Instructor Verified Answer**: Highlighted blue container (`bg-blue-50/20 border-2 border-blue-500/40 rounded-2xl p-6`) with top badge `Verified Instructor Answer` (`bg-blue-600 text-white font-mono text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center gap-1.5`).
    - **Student Accepted Answer**: Highlighted emerald container (`bg-emerald-50/20 border-2 border-emerald-500/40 rounded-2xl p-6`) with top badge `Accepted Solution` (`bg-emerald-600 text-white font-mono text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center gap-1.5`).
    - **Action Bar**: Upvote tally button (`↑ N votes`), Question Author `Mark as Accepted` / `Unmark accepted`, Instructor `Verify Answer` / `Unverify` toggle, and Answer Author/Admin `Edit` and `Delete`.
  - **Task 4: Terminal Code Block Styling**: Dark monospace code blocks inside Markdown answers (`bg-slate-900 text-slate-100 font-mono text-xs p-4 rounded-xl border border-white/10`).
  - **Task 5: "Write an Answer" Composer**: Clean bottom card with `MARKDOWN SUPPORTED` pill tag, interactive Write / Preview tab switcher, and brand orange submit button (`bg-orange-500 hover:bg-orange-600 text-white font-medium px-5 py-2.5 rounded-xl`).

- Leaderboard Page Redesign & Scoring Logic Integration ([`LeaderboardPage.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/leaderboard/LeaderboardPage.tsx)):
  - **Task 1: Top 3 Podium Frosted Cards**: 3-column podium for Rank #1 (Gold/Amber `#1 Top Contributor`), Rank #2 (Silver/Slate `#2 Rising Star`), and Rank #3 (Bronze/Orange `#3 Master Guide`) featuring `bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]`, top-right blueprint dot matrix clusters, 56px avatars with rank rings, bold JetBrains Mono reputation score (`text-3xl font-extrabold`), and inline point breakdown tags (`N verified (+15)`, `N accepted (+10)`, `N answers (+5)`).
  - **Task 2: IDE Frame Container (`~/cortex/community/leaderboard.tsx`)**: Mac window traffic dots (`● ● ●`), live telemetry status (`rankings // updated live`), search bar, active orange role filter pills (`All Roles`, `Students`, `Instructors`), active orange timeframe tabs (`All Time`, `This Month`, `This Week`), and 5-column table (Rank, Developer/Member with tech stack preview tags, Verified Answers, Accepted Solutions, Total Reputation + `+pts this week` green micro-indicator) with full client-side pagination.
  - **Task 3: "How Points Work" Modal**: Clean dialog triggered next to the leaderboard header showcasing the scoring rule matrix (`+15 pts` Instructor Verified Answer, `+10 pts` Author Accepted Answer, `+5 pts` Helpful Answer Upvote, `+2 pts` Good Question Upvote, `+20 pts` Hackathon & Event Participation).

- Questions Feed & Brand Token Design Polish ([`QuestionCard.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionCard.tsx), [`QuestionFilters.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionFilters.tsx)):

- Unified Admin Command Center ([`admin/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/(admin)/admin/page.tsx), [`navigation.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/config/navigation.ts)):
  - **Consolidated `/admin` and `/admin/users`** into a single Admin Command Center at `/admin`.
  - **Frosted KPI Cards**: 4 dashboard metrics (Total Users, Active Events, Total Questions, Active Conversations) with `bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl` + dot-matrix accents + embossed icon pills.
  - **Tabbed IDE Workspace**: Mac-style title bar (`~/cortex/admin/workspace.tsx`) with two flat sub-tabs (`users.json` / `activity.log`) separated by `border-b-2 border-orange-500` active indicator.
  - **`users.json` tab**: Full user management table ported from `/admin/users` (search, role filter pills, status indicators, row action menus, pagination, Change Role / Suspend / Delete dialogs).
  - **`activity.log` tab**: Recent Platform Activity stream restyled with monospace headers and IDE-consistent table layout.
  - **Sidebar Cleanup**: Removed "User Management" (`/admin/users`) link and unused `UserGear` import from `adminNavigation` in `navigation.ts`. The `/admin/users` route file is preserved for direct URL access.

- Streamlined Notification Dropdown ([`NotificationsDropdown.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/layout/NotificationsDropdown.tsx)):
  - **Compact Header**: Monospace `NOTIFICATIONS (N)` tag with inline unread count + subtle "Mark all as read" link. Removed bulky title/description text.
  - **Flat List Rows**: Replaced heavy rounded inner cards with clean `divide-y divide-slate-100` rows (`p-3 hover:bg-slate-50/80 flex items-start gap-3`). Smaller 8×8 avatars/icons, `line-clamp-1` titles with blue unread dot, `text-[11px]` message previews, monospace `text-[10px]` timestamps.
  - **Frosted Container**: `bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-xl overflow-hidden p-0` with `max-h-80 overflow-y-auto`.
  - **Compact Footer**: `bg-slate-50/60 border-t border-slate-100 py-2.5` with monospace "View all" and "Messages" links.
  - Removed `ScrollArea` dependency (replaced with native overflow scroll), removed `DropdownMenuSeparator` import.

- Brand-Aesthetic Frosted KPI Cards & User Management ([`admin/users/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/(admin)/admin/users/page.tsx)):
  - **Frosted Glass Cards**: 4 premium floating cards (`bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-300`).
  - **Floating Dot Matrix Accents**: Subtle radial dot cluster in top-right corner (`bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:6px_6px] opacity-40`).
  - **Embossed White Icon Pills**: Each icon in a soft white pill with inner depth (`bg-white border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] rounded-xl`):
    - `Total Members`: `Users` in Cortex Blue (`text-blue-600`) + `+12% monthly` rounded-full pill.
    - `Active Students`: `GraduationCap` in Indigo (`text-indigo-600`) + `50% total ratio` pill.
    - `Verified Mentors`: `ShieldCheck` in Cortex Orange (`text-orange-500`) + `100% verified` pill.
    - `System Status`: `Activity` in Emerald (`text-emerald-500`) + pulsing dot with `99.9% live` pill.
  - **Functional Row Action Dropdown (`...`)**: Built Radix/Shadcn `DropdownMenu` on each user row containing **"View Profile"** (`/users/[username]`), **"Change Role"**, **"Suspend Account" / "Reactivate Account"** with confirmation dialogs, and **"Delete User"**.
  - **Active Filter Styling & Pagination**: Styled role filters with brand orange accent (`bg-orange-500`) and added table footer with record count and pagination.

- Admin Login Redirection & Platform Moderation Dashboard Integration ([`login/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(auth)/login/page.tsx), [`navigation.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/config/navigation.ts), [`QuestionsRightPanel.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsRightPanel.tsx)):
  - **Admin Login Redirection**: Fixed `getSafeRedirectPath` in `src/app/(auth)/login/page.tsx` so `callbackUrl === null` safely falls back to `result.redirectTo` (`/admin` for Admin, `/questions` for Student/Instructor).
  - **Admin Sidebar Navigation**: Added `Questions Feed` (`/questions`) to `adminNavigation` in `src/config/navigation.ts` so administrators can directly navigate between their Admin Dashboard and the community feed to moderate content.
  - **Platform Moderation Right Snapshot**: Updated right panel in `QuestionsRightPanel.tsx` when viewed by an Admin to show "Platform Moderation" with platform-wide metrics (Total Questions, Verified / Endorsed, Active Topics, Active Members) instead of student learning metrics.

- Contextual Admin Moderation Controls for Question Feed & Details ([`QuestionCard.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionCard.tsx), [`QuestionsFeed.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsFeed.tsx), [`QuestionDetailView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionDetailView.tsx), [`use-question-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-question-store.ts)):
  - **Contextual 3-Dot Moderation Menu**: Added `MoreHorizontal` dropdown menu in the top-right corner of question cards rendered exclusively for users with the `ADMIN` role (completely hidden for `STUDENT` and `INSTRUCTOR`).
  - **Delete Question Confirmation**: Integrated `AlertDialog` delete confirmation modal with destructive action calling `deleteQuestion(id)` in Zustand store and showing `sileo.success` toast.
  - **Suspend / Ban User Modal**: Integrated `Dialog` modal allowing admins to select violation reason (Spam, Inappropriate Behavior, Academic Dishonesty, etc.) and duration (24h, 3d, 7d, 30d, Permanent) with a destructive "Ban User" submit action.
  - **View User Details Link**: Linked directly to `/admin/users?id=[userId]` for seamless user management navigation.

- Unified Single-Window Developer Workspace & Secondary Orange Accents for Events ([`CalendarWrapper.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/CalendarWrapper.tsx), [`EventListView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventListView.tsx)):
  - **Task 1: Active Category Filter Pill Accent**: Updated active filter pill classes from blue to brand secondary orange accent (`bg-orange-500 hover:bg-orange-600 text-white shadow-sm font-medium border-orange-500`).
  - **Task 2: Active View & Tab Accents**: Updated active view mode switcher (`calendar` vs `list`) to `text-orange-600 bg-orange-50 border-orange-200 font-bold`, active file tab (`events.tsx` / `registered.json` / `managed.json`) to `data-[state=active]:border-orange-500 data-[state=active]:text-orange-600`, and active today cell highlight in FullCalendar to orange (`bg-orange-50/60`, `text-orange-600 font-bold`).
  - **Task 3: Interaction Transitions**: Ensured smooth hover and click transitions (`transition-colors duration-150`, `active:scale-[0.98]`).

- Developer Workspace / IDE-Style Questions Page Redesign ([`QuestionsFeed.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsFeed.tsx), [`QuestionCard.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionCard.tsx), [`QuestionFilters.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionFilters.tsx), [`QuestionsRightPanel.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsRightPanel.tsx)):
  - **Task 1: Restyled Ask Question CTA**: Replaced default solid black button with Cortex Primary Blue CTA (`bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-all duration-150 active:scale-[0.98]`) featuring leading Lucide `Plus` icon across header and empty state.
  - **Task 2: IDE / Code-Styled Question Cards**: Wrapped cards in subtle developer borders (`border border-slate-200/80 bg-white hover:border-blue-300 transition-colors duration-150 rounded-xl p-5 mb-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]`), question titles with `hover:text-blue-600`, monospace metadata (`font-mono text-xs text-slate-500` for time, votes, answers, views), and inline code tag badges (`font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200/60`).
  - **Task 3: Terminal Filter Tabs & Sidebar Widgets**: Formatted sub-filters into terminal-style tabs with active blue indicator underlines and monospace topic badges. Restyled right sidebar ("Your Learning Snapshot", "Popular Tags", "Top Contributors") with white developer card containers (`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs`), clean divider lines (`divide-y divide-slate-100`), and monospace numerical scores.

- Smooth Client Routing, Interactive Micro-Interactions & Zero-CLS Skeletons ([`button.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/ui/button.tsx), [`tabs.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/ui/tabs.tsx), [`SidebarItem.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/sidebar/SidebarItem.tsx), [`Sidebar.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/sidebar/Sidebar.tsx), [`AppShell.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/layout/AppShell.tsx), [`ProfileLoadingSkeleton.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/loading/ProfileLoadingSkeleton.tsx), [`PublicUserProfileSkeleton.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/loading/PublicUserProfileSkeleton.tsx)):
  - **Task 1: Optimize Routing & Layout Persistence**: Verified shell elements (`Sidebar`, `TopNavbar`) persist smoothly in root protected layout without unmounting. Replaced logout `window.location` redirect with `router.push("/login")` and `router.refresh()`.
  - **Task 2: Interactive Transitions & Click States**: Added `transition-all duration-150 ease-in-out active:scale-[0.98]` across `buttonVariants`, `TabsTrigger`, `SidebarItem`, profile tabs, settings tabs, and topic filter badges (`active:scale-[0.96]`). Configured smooth `transition-colors duration-150` on hover backgrounds.
  - **Task 3: Prevent Content Flash & Zero CLS Skeletons**: Added `animate-in fade-in duration-200` to `<main>` in `AppShell` and tabbed workspaces. Fully rebuilt `ProfileLoadingSkeleton` and `PublicUserProfileSkeleton` to exactly match modern IDE window dimensions and split-pane grids.

- Centralized Axios API Client & Spring Boot Auth Service Scaffolding ([`axios.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/lib/axios.ts), [`auth.service.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/services/auth.service.ts)):
  - **Task 1: Centralized Axios Instance**: Created `src/lib/axios.ts` configured with `baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"`, JSON content-type default headers, and timeout.
  - **Task 2: JWT & 401 Interceptors**: Implemented request interceptor attaching NextAuth session JWT (`Bearer ${token}`) to outgoing requests, and response interceptor catching `401 Unauthorized` to trigger client `signOut()` and redirect to `/login`.
  - **Task 3: Typed Auth Service**: Created `authService` in `src/services/auth.service.ts` with `LoginRequest`, `LoginResponse`, `BackendUserDto`, and API callers for `POST /auth/login`, `POST /auth/register`, and `GET /auth/me`.

- Unified Account Settings & Profile Edit Workspace ([`AccountSettingsWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/settings/AccountSettingsWorkspace.tsx), [`ChangePasswordForm.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/settings/ChangePasswordForm.tsx), [`settings/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/settings/page.tsx)):
  - **Task 1: IDE-Style Settings Header**: Built a top window frame with traffic-light dots (red/yellow/green), monospace file path (`~/cortex/settings/account.ts`), and title "Account Settings & Credentials".
  - **Task 2: Tabbed Sections**: Organized into 3 IDE-style file tabs:
    - `profile.tsx`: Edit Profile form for Full Name, Username, Title, Bio, University, Location, Portfolio URL, interactive Avatar upload file picker & instant preview/remove, and Tech Stack pills editor (add/remove skills).
    - `security.ts`: Full Change Password form with Eye toggles, live strength indicator, and security policies.
    - `preferences.json`: Appearance & theme mode selector (Light/Dark) and granular email notification checkboxes (Replies, Acceptances, Events, Weekly Digest).
  - **Task 3: UX & Deep Navy Actions**: Styled with low-contrast light palette (`bg-slate-50/50`, `border-slate-200`, `focus:ring-2 focus:ring-slate-400/20`), prominent deep Cortex navy buttons (`bg-[#0B3F8C] hover:bg-[#082B63]`), loading states, and `sileo.success` toast notifications.

- Developer Workspace / IDE-Style Profile Redesign ([`PublicUserProfilePage.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/users/PublicUserProfilePage.tsx), [`ProfileHeader.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/profile/ProfileHeader.tsx), [`ProfileTabs.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/profile/ProfileTabs.tsx)):
  - **Task 1: IDE-Style Header Window Frame with Animated Code Overlay**: Replaced the solid cover banner with an IDE window title bar featuring 3 muted traffic-light controls (red/yellow/green), monospace file paths (`~/cortex/users/[username].ts`), active environment indicators, and a subtle animated pulsing code pattern background (`opacity-[0.03]`) with ambient corner tech glows.
  - **Task 2: CLI-Inspired Profile Header & Status Bar**: Replaced overlapping avatar cards with a clean workspace container aligning the Avatar next to a terminal `$ user.meta` command line block (`const username = "@..."`, `location`, `university`, `joined`). Built a low-profile Terminal Status Bar row displaying monospace stats (`STATUS | 430 Reputation | 12 Questions | 28 Answers | 4 Badges`). Made the "Edit Profile" action button navigate to `/settings` using Next.js `<Link>`.
  - **Task 3: Split-Pane Content Layout**: Built a 2-column split-pane layout with IDE file tabs (`overview.tsx`, `questions.ts`, `saved.ts`, `events.json`), clean borderless activity lists (`divide-y divide-slate-100`), and a right-pane metadata drawer for compact badge pills and monospace skill tags.

- Minimalist Tech-Inspired Leaderboard Redesign ([`LeaderboardPage.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/leaderboard/LeaderboardPage.tsx)):
  - **Task 1: Tech-Inspired Hero Header**: Built a cardless hero header with an absolute-positioned subtle binary code matrix overlay (`opacity-[0.035] font-mono`) and pulsing live status badge (`sys.leaderboard // live`).
  - **Task 2: Minimalist Top 3 Podium**: Replaced bulky white cards with a unified, transparent 3-column card row. Applied rank colored rings (Gold `ring-amber-400`, Silver `ring-slate-300`, Bronze `ring-amber-700/60`), crowns/medals, and JetBrains Mono monospace reputation score pills.
  - **Task 3: Streamlined Filters & Monospace Table**: Removed heavy white containers wrapping the filters in favor of an inline role filter pill bar, compact search input, and select dropdowns. Stripped thick borders from the table and rendered all numerical metrics (Rank `#01`, Reputation, Answers, Accepted) in JetBrains Mono monospace font.

- Full-App Internationalization & Root Translation Provider ([`TranslationProvider.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/providers/TranslationProvider.tsx), [`layout.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/layout.tsx), [`en.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/dictionaries/en.ts), [`km.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/dictionaries/km.ts), [`Sidebar.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/sidebar/Sidebar.tsx), [`QuestionFilters.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionFilters.tsx), [`Footer.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/landing/Footer.tsx), & [`LanguageSwitcher.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/ui/LanguageSwitcher.tsx)):
  - **Task 1: Global Dictionaries**: Created nested TypeScript dictionaries `src/dictionaries/en.ts` and `src/dictionaries/km.ts` typed to `Dictionary` interface covering `nav`, `hero`, `feed`, `questions_preview`, `faq`, `auth`, and `common`.
  - **Task 2: Root TranslationProvider & Hook**: Built `src/providers/TranslationProvider.tsx` using `useSyncExternalStore` for hydration-safe `localStorage` synchronization (`cortex_locale`). Exposed `useTranslation()` returning `locale`, `setLocale`, `dict`, and `t(key)` helper.
  - **Task 3: Root Layout & Switcher Integration**: Wrapped `{children}` with `<TranslationProvider>` in root `layout.tsx`. Wired `LanguageSwitcher.tsx` to `setLocale('km')` and `setLocale('en')`.
  - **Task 4: Global Shell Translation**: Connected `LandingNavbar`, Hero, `QuestionsPreviewSection`, `FaqSection`, `Footer`, `Sidebar` navigation sections & logout alert dialog, and `QuestionFilters` feed tabs to translate reactively across the entire application.

- FAQ Section Light IDE Mockup with JetBrains Mono & Premium Syntax Theme ([`FaqSection.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/landing/FaqSection.tsx)):
  - **Task 1: JetBrains Mono Integration**: Configured `JetBrains_Mono` via `next/font/google` (`subsets: ["latin"]`, weights `400`, `500`, `600`) and applied it to the entire editor container (code lines, numbers, file tab, environment, and status bar).
  - **Task 2: Premium Light Theme Palette**: Replaced stark white with soft off-white background (`bg-[#FAFAFA]`), deep purple keywords (`text-purple-600 font-medium`), warm amber strings (`text-amber-600`), strong indigo functions/classes (`text-indigo-600 font-semibold`), muted slate brackets/punctuation (`text-slate-400`), soft italic gray comments (`text-slate-400 italic`), and ultra-subtle line numbers (`text-slate-300`).
  - **Task 3: Refined Window Chrome**: Softened Mac window control opacity (`bg-rose-400/50`, `bg-amber-400/50`, `bg-emerald-400/50`), refined tab borders and badge (`border-indigo-600`, `bg-indigo-100/70 text-indigo-700`), and formatted clean status bar (`Cortex SDK v1.4 (Active)` with emerald indicator).

- Global Typography Dual-Font Setup: Inter + Kantumruy Pro Fallback ([`layout.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/layout.tsx) & [`globals.css`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/globals.css)):
  - **Task 1: Fonts Initialization**: Configured `Inter` (`subsets: ["latin"]`, `variable: "--font-inter"`) as the primary font and `Kantumruy_Pro` (`subsets: ["khmer"]`, `variable: "--font-khmer"`) as the dedicated Khmer fallback font via `next/font/google`.
  - **Task 2: DOM Injection**: Injected `inter.variable`, `kantumruy.variable`, and `plusJakartaSans.variable` onto both root `<html>` and `<body>` tags with `font-sans` and hydration-safe classes.
  - **Task 3: Tailwind v4 Theme Font Stack**: Configured `--font-sans` and `--font-heading` in `@theme inline` as `var(--font-inter), var(--font-khmer), ui-sans-serif, system-ui, sans-serif` and updated `body` font-family fallback to seamlessly render English text in Inter and Khmer text in Kantumruy Pro without layout shift.

- Landing Page Streamlining & Hero Restoration ([`page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(public)/page.tsx), [`LandingNavbar.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/landing/LandingNavbar.tsx), [`QuestionsPreviewSection.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/landing/QuestionsPreviewSection.tsx), & [`FaqSection.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/landing/FaqSection.tsx)):
  - **Task 1: Hero Restoration**: Restored the original hero imagery with the student holding the laptop, floating tech stack badges (Next.js, Spring Boot, Docker), floating Phosphor chat/code icons, and dotted background grids.
  - **Task 2: Purged Heavy Marketing Sections**: Completely removed the "Learner Success Metrics" (12k+, 94%, 350+ cards), "What Our Users Say" (Testimonials), "Meet Our Development Team" (Team bios), "Build Something Amazing" (Milestones), Coding Challenges, Answers Showcase, and Feature blocks.
  - **Task 3: Condensed Core Flow & Generous Whitespace**: Reduced the page flow strictly to Hero → Explore Community Questions (`QuestionsPreviewSection`) → FAQ (`FaqSection`) → Footer. Increased vertical section padding to `py-24 sm:py-32` for a breathable, focused, and premium layout. Updated `LandingNavbar` navigation links to point to active community destinations.

- Events Page Role-Based Scenarios: "Managed Events" for Admin vs "My Registrations" for Students/Instructors ([`CalendarWrapper.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/CalendarWrapper.tsx), [`EventListView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventListView.tsx), & [`events/[id]/page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/events/[id]/page.tsx)):
  - **Admin Scenario**: Admin is the organizer / event host. The second tab renders as **"Managed Events"** with an action button **"Manage Event"** and attendee management capabilities, rather than an attendee RSVP tab. On event detail pages, Admin sees a management badge and "View Attendee Roster" button instead of the registration dialog.
  - **Student / Instructor Scenario**: Renders **"Browse Events"** and **"My Registrations"** with a **"View Ticket"** pass action and empty state prompting exploration when unregistered.

- Event Details Registration Button Label Update ([`page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/events/[id]/page.tsx)):
  - Updated the event registration CTA button label from "RSVP to Event" to "Register Event".

- Dynamic Message Bubble Alignment, Partner Header & Self-Chat Filtering ([`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx) & [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts)):
  - **Task 1: Dynamic isOwnMessage Alignment & Bubble Colors**: Evaluated `isOwnMessage = message.senderId === currentUser.id` dynamically from auth state. Own messages render right-aligned in black with no avatar, while received messages render left-aligned in gray with the sender's avatar.
  - **Task 2: Dynamic Chat Header & Right Sidebar Partner Details**: Resolved partner details for 1-on-1 Direct Messages strictly targeting the other participant (`find(p => p.id !== currentUser.id)`) for the header name, presence status, and right-hand profile panel.
  - **Task 3: Filter Self-Chats**: Filtered out self-chats in the conversation list and search query handler to prevent 1-on-1 direct conversations without other participants.

- Account Isolation & Logout Zustand Store Cleanup ([`Sidebar.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/sidebar/Sidebar.tsx), [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts), & [`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx)):
  - **Task 1: Clear Zustand Storage on Logout**: Updated `handleLogout` in `Sidebar.tsx` to explicitly clear all Zustand `localStorage` keys (`cortex_messages_store`, `cortex_questions_store`, `cortex_events_store`, `cortex_notifications_store`, `cortex_reputation_store`) and clear the auth cookie before sign-out.
  - **Task 2: Scoped Mock Data Initialization**: Added `initializeMessages` in `useMessageStore` and invoked it from `MessagesWorkspace` on mount with `currentUser.id` to ensure conversations are seeded and properly scoped to participating user IDs without state leakage.
  - **Task 3: Hard Refresh on Role Swap**: Replaced soft navigation with `window.location.href = "/login"` in `handleLogout` to force a complete React unmount and wipe in-memory Zustand memory clean between test account role swaps.

- Strict "One Reaction Per User" Toggle & Swap Logic ([`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx) & [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts)):
  - **Task 1: Toggle & Swap Handler**: Enforced strict one reaction per user per message. Clicking the same emoji toggles it off (and prunes empty emoji objects), clicking a new emoji removes the old reaction and swaps to the new one, and new reactions create/increment appropriately.
  - **Task 2: Active State Styling**: Added explicit conditional styling to reaction pills: `bg-primary/10 border-primary text-primary font-medium` when `hasReacted` is true, and `bg-background text-muted-foreground border-border` when false.
  - **Task 3: Direct Pill Interaction**: Clicking an existing reaction badge pill directly invokes the shared toggle/swap handler without needing to open the hover popover menu.

- Direct Message Deletion & Chat Options Differentiation ([`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx) & [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts)):
  - **Task 1: Chat Type Differentiation**: Updated the active chat header `<DropdownMenu>` to render across both 1-on-1 Direct Messages and Group chats with type-specific action menus.
  - **Task 2: Direct Message Action**: If the conversation is a Direct Message (`selectedConversation.type !== "group"`), the dropdown menu displays a single destructive action: "Delete Conversation" (`<Trash className="mr-2 h-4 w-4 text-destructive" />`).
  - **Task 3: Delete Action & Empty State Transition**: Implemented `deleteConversation` in Zustand store removing the chat from the sidebar list, clearing the active conversation selection, closing mobile view/panels, and displaying a Sileo feedback toast.

- Group Chat Ownership Access Control ([`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx), [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts), & [`mock-messages.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/data/mock-messages.ts)):
  - **Task 1: Mock Data Ownership**: Added `ownerId?: string` to `MockConversation` interface and set `ownerId: "student-1"` for "Frontend Build Circle" and `ownerId: "admin-1"` for "Hackathon Squad Alpha".
  - **Task 2: Owner-Restricted Delete Action**: Wrapped "Delete Group" in `<DropdownMenuContent>` with a strict check `currentUser.id === selectedConversation.ownerId`, while keeping "Leave Group" available to all members.
  - **Task 3: Seamless UI Polish**: Non-owner users see only the clean "Leave Group" menu item without broken dividers or empty spaces, and `handleDeleteGroup` guards against unauthorized deletion.

- Message Emoji Reactions & Interactive Popover ([`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx), [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts), [`mock-messages.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/data/mock-messages.ts), & [`popover.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/ui/popover.tsx)):
  - **Task 1: Types & Mock Data**: Added `MockMessageReaction` type (`{ emoji: string; count: number; userIds: string[] }`) to `MockChatMessage` and populated sample emoji reactions (👍, ❤️, 🙏) in seed messages.
  - **Task 2: Hover Action & Popover**: Created shadcn/ui [`<Popover>`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/ui/popover.tsx) primitive using `@radix-ui/react-popover`. Wrapped message bubbles in a `group relative` container with a hover-triggered `SmilePlus` ghost icon button that reveals a quick-select emoji row (`👍`, `❤️`, `😂`, `😲`, `🙏`).
  - **Task 3: Reaction Badges & Store Toggle**: Built interactive reaction badges below message bubbles styled as clickable pills (`<button className="inline-flex items-center gap-1 bg-background/90 text-xs px-2 py-0.5 rounded-full border border-border shadow-sm hover:bg-muted mr-1">`) with responsive positioning for both sent and received messages and a Zustand `toggleReaction` store action.

- Group Management Actions (Leave/Delete) & System Message Rendering ([`MessagesWorkspace.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/MessagesWorkspace.tsx), [`use-message-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-message-store.ts), & [`mock-messages.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/data/mock-messages.ts)):
  - **Task 1: Chat Options Menu**: Added a shadcn/ui `<DropdownMenu>` in the active chat header next to the group details toggle button triggered by a `MoreVertical` Lucide icon, featuring "Leave Group" (`LogOut` icon, `text-destructive`) and "Delete Group" (`Trash` icon, `text-destructive`).
  - **Task 2: System Message UI Renderer**: Updated `MockMessageType` with `"system"` and enhanced message stream rendering to conditionally format `message.type === 'system'` into a centered, pill-shaped badge (`<div className="flex justify-center my-4"><span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">{message.content}</span></div>`) instead of a regular chat bubble.
  - **Task 3: Mock Leave/Delete Handlers**: Wired "Leave Group" to remove current user from group participant list, update the right sidebar roster, and append an immediate system notification message (`${currentUser.fullName} left the group`) with a Sileo toast notification. Wired "Delete Group" to remove the conversation from state and close active chat.

- Upgraded Create Group Chat Avatar Upload ([`CreateGroupDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/messages/CreateGroupDialog.tsx)):
  - **Task 1: Circular Dropzone**: Replaced the previous grid of predefined avatars with a centered, circular drag-and-drop zone (`w-24 h-24 rounded-full border-2 border-dashed border-border bg-muted/50`) featuring a Lucide `Camera` icon and "Upload" label.
  - **Task 2: File Input & Live Preview**: Added hidden `<input type="file" accept="image/*">`, drag-and-drop event handlers, `FileReader` data-URL generation, circular avatar preview with full-cover rendering, and a top-right `CloseIcon` button to clear the uploaded image.
  - **Task 3: Form State Integration**: Bound the uploaded image data directly to `onCreateGroup` payload with fallback preset avatar color chips below the circular dropzone.

- Event RSVP Registration Flow & Admin Attendee Management ([`page.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/app/(protected)/events/[id]/page.tsx)):
  - **Task 1: The Registration Modal (Dialog)**: Wrapped "RSVP to Event" in a shadcn/ui `<Dialog>` titled "Register for Event" with a clean React Hook Form + Zod validated form containing Full Name, Email Address, and Phone Number fields.
  - **Task 2: Success State & Toast**: Mocked form submission with loading spinner state (`isSubmitting`), triggered a Sileo toast notification ("Registration Successful! Please check your email for your ticket and QR code."), and updated the RSVP button to `<Button className="bg-emerald-600 opacity-100" disabled><CheckCircle className="w-4 h-4 mr-2"/> Registered</Button>`.
  - **Task 3: Admin Attendee Management View**: Rendered conditional admin section below main content (`currentUser.role === 'ADMIN'`) displaying a shadcn/ui `<Table>` with mock registered participants (Name, Email, Phone, Registration Date, Status) and an "Export CSV" action button.

- Expanded Events Mock Data with 3 New Tech Events ([`use-event-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-event-store.ts)):
  - Appended 3 realistic tech events to test grid wrapping and layout scaling:
    1. **Spring Boot & Microservices Masterclass** (`eventType: "Workshop"`, Location: "Korea Software HRD Center", `startDatetime: "2026-09-12T08:00"`).
    2. **Setec IT Symposium: Future of Web Dev** (`eventType: "Seminar"`, Location: "Setec Institute Main Auditorium", `startDatetime: "2026-09-18T13:30"`).
    3. **DevOps Meetup: Scaling with Kubernetes** (`eventType: "Tech Talk"`, Location: "Proseth Solutions HQ", `startDatetime: "2026-10-05T18:00"`).
  - Verified distinct badge colors (Yellow for Workshop, Green for Seminar, Purple for Tech Talk) and responsive 3-column grid rendering.
- Event CRUD Action Buttons & Role-Based Authorization ([`EventListView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventListView.tsx), [`CalendarWrapper.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/CalendarWrapper.tsx), & [`CreateEventDialog.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/CreateEventDialog.tsx)):
  - **Task 1: Added Action Buttons**: Injected a top-right `DropdownMenu` button (`MoreHorizontal` icon with `bg-background/80 backdrop-blur-sm shadow-xs border border-border/60`) on the event card with Edit and Delete options.
  - **Task 2: Strict Authorization Logic**: Conditioned management actions so they only render for Admins (`currentUser.role === 'ADMIN'`) or the event organizer (`currentUser.id === event.organizerId`). Standard students and instructors only see the "View Details" action.
  - **Task 3: Connected Edit & Delete Modals**: Wired "Edit Event" to open the pre-populated `CreateEventDialog` (updating via `useEventStore.updateEvent`) and "Delete Event" to trigger an `AlertDialog` confirmation with sileo toast notifications.
- Populated All 6 Event Mock Images ([`use-event-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-event-store.ts)):
  - Updated `initialEvents` array in `use-event-store.ts` to include all 6 events with their dedicated, high-quality image URLs:
    1. **Cortex Summer Hackathon**: `https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1740`
    2. **Next.js 15 & Tailwind CSS Workshop**: `https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1740`
    3. **Tech Talk: Future of AI Agents**: `https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1740`
    4. **Seminar: Tech Career Q&A Panel**: `https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1740`
    5. **CNCC Hackathon / Competition**: `https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBpE-jHrIDhOZ24kDTiXRwust86hTC9_niYNBoY7afMw5z439bd8Ydg2k&s=10`
    6. **Ecnc Competition**: `https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=1740`
  - Verified that all 6 events have valid image strings and render properly without fallback issues.
- Updated "CNCC Competition" Event Cover Image ([`use-event-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-event-store.ts)):
  - Updated the Hackathon event title to "CNCC Competition".
  - Populated its `coverImageUrl` property with the requested photograph URL (`https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBpE-jHrIDhOZ24kDTiXRwust86hTC9_niYNBoY7afMw5z439bd8Ydg2k&s=10`).
  - Verified that [`EventListView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventListView.tsx) renders with `className="w-full h-48 object-cover rounded-t-xl"` for clean centered cropping.
- High-Quality Cover Images & Badge Contrast on Events View ([`EventListView.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/events/EventListView.tsx) & [`use-event-store.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/store/use-event-store.ts)):
  - **Task 1: Updated Mock Data**: Populated initial events with standard high-quality Unsplash image URLs for Hackathons, Workshops, Tech Talks, and Seminars.
  - **Task 2: Card UI Image Rendering**: Formatted the event cover image container with `w-full h-48 object-cover rounded-t-xl` to ensure perfect filling without distortion, maintaining the gradient + `CalendarBlank` icon fallback if no cover image is provided.
  - **Task 3: Event Type Badge Visibility**: Enhanced the badge contrast with `bg-background/95 backdrop-blur-sm shadow-sm` to ensure sharp readability against dark or busy background images.
- Removed Achievements Tab & Relocated Earned Badges to Overview ([`ProfileTabs.tsx`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/profile/ProfileTabs.tsx)):
  - **Task 1: Deleted Achievements Tab & View**: Removed the dedicated "Achievements" tab from `ProfileTabs.tsx` and purged the heavy "Not earned yet" Badge Collection grid.
  - **Task 2: Relocated Earned Badges to Overview**: Added a clean, minimal "Badges" section directly inside the "Overview" tab rendering only the user's earned badges as simple, flat outline badges (`<Badge variant="outline"><Trophy className="w-3 h-3 mr-1 text-amber-500"/> Badge Name</Badge>`) in a `flex flex-wrap gap-2` row.
- Purge of Instructor Tools from Global Sidebar Navigation ([`navigation.ts`](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/config/navigation.ts)):
  - **Task 1: Global Navigation Config Purge**: Permanently deleted the "INSTRUCTOR TOOLS" group and items ("Question Assignments" and "My Ratings") from `instructorNavigation` in `src/config/navigation.ts`. Removed unused `ClipboardText` and `Star` icon imports.
  - **Task 2: Consistent Global Layout**: Verified that sidebar navigation strictly renders the "GENERAL" and "LEARNING" sections (Questions Feed, Messages, Leaderboard, Events & Hackathons) consistently across all pages (`/questions`, `/events`, `/profile`, etc.).
- Minimalist Overhaul of User Profile (`/profile`):
  - **Task 1: Cleaned Hero & Header (Flattened Hierarchy)**: Removed floating left profile card and outer card containers. Positioned a large avatar (`h-24 w-24 sm:h-28 sm:w-28`) overlapping the bottom-left of the cover banner (`-mt-12 sm:-mt-14 border-4 border-background`), with clean typography for Name (`text-2xl sm:text-3xl font-bold`), role badge, title, bio, and a single horizontal meta row (Location, University, Joined Date, Portfolio) using ghost Lucide icons and no card boxes.
  - **Task 2: Consolidated Stats**: Removed the 4 massive metric cards and the entire right sidebar. Injected a sleek, borderless GitHub/Twitter-style stat row (`1,279 Reputation`, `12 Questions`, `28 Answers`, `5 Badges`) directly under the bio.
  - **Task 3: Refined About & Tech Stack**: Removed the redundant 6-block info grid. Rendered the skills/stack as simple flat shadcn/ui Badges (`variant="secondary"`) in a flex wrap container.
  - **Task 4: Clean Tabs & Activity Layout**: Replaced bulky tab button cards with an underline-style tab list (`border-b border-border`). Flattened Recent Activity, questions, and achievements into borderless lists separated by subtle dividers.
- Instructor "Verify" Quick Actions & Brand-Aligned Primary Theme (`/questions`):
  - **Task 1: Updated Copy and Icon**: Changed terminology from "Endorse" / "Endorsed" to "Verify" / "Verified" and integrated `CheckCircle2` from `lucide-react` in [QuestionCard.tsx](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionCard.tsx).
  - **Task 2: Primary Blue Theme Styling**: Replaced emerald/green styling with brand-aligned primary blue tokens: `text-primary`, soft background `bg-primary/10`, hover state `hover:bg-primary/15 hover:text-primary`, and subtle border `border border-primary/20`.
- Instructor Quick Actions & Role-Based Dashboard Metrics on Questions Feed (`/questions`):
  - **Task 1: Instructor Quick Actions on Question Cards**: Added conditional rendering in [QuestionCard.tsx](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionCard.tsx) for instructors (`role === 'instructor'`), injecting a quick verification action on question cards.
  - **Task 2: Instructor Sidebar Snapshot**: Implemented conditional rendering in [QuestionsRightPanel.tsx](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsRightPanel.tsx) to switch title to "Teaching Impact" and metrics to "Questions Answered", "Endorsements Given", "Helpful Answers", and "Reputation" for instructors, while preserving student metrics ("Questions Asked", "Saved Questions", "Helpful Answers", "Reputation") for students.
  - **Task 3: Instructor "Needs Attention" Filter**: Added a conditional "Needs Attention" tab with a pulsing red notification dot in [QuestionFilters.tsx](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionFilters.tsx) and updated [QuestionsFeed.tsx](file:///D:/Setec%20Institute/Year%20III/System%20Analyzed/CortextCommunity/Cortext-UI/src/components/questions/QuestionsFeed.tsx) to filter and rank questions with 0 answers or longest waiting times.
  - **The Unified Question Card (Task 1)**: Wrapped the Title, Author Meta row, Question Body, Tags, and Action Bar into a single unified `<div className="bg-card border border-border shadow-sm rounded-xl p-6 md:p-8 mb-8">` container with no internal dividing borders between title and body, letting whitespace structure the content.
  - **Typography & Code Blocks (Task 2)**: Constrained the reading width to `max-w-4xl leading-relaxed` and styled markdown code blocks with `bg-muted/50 p-4 rounded-lg font-mono text-sm mt-4 mb-4` to clearly stand out from the card background.
  - **Tags Polish (Task 3)**: Wrapped all tags in shadcn/ui `<Badge variant="secondary" className="font-normal text-muted-foreground hover:text-foreground">` within a `flex flex-wrap gap-2 mt-6 mb-6` container.
  - **Action Bar Detachment (Task 4)**: Placed a `<Separator className="my-4"/>` directly above the bottom action bar (`Upvote`, `Answer`, `Saved`, `Share`, `Edit`, `Delete`) to cleanly separate actions from reading content.
- Published Article & Typography Polish on Question Details (`/questions/[id]`):
  - **Destroyed Body Border & Optimized Typography (Task 1)**: Completely removed bordered box, background container, and shadow wrappers around the question text in `MarkdownPreview.tsx` and `QuestionDetailView.tsx`. Wrapped the text container in `max-w-3xl pt-2 text-[15px] leading-relaxed text-foreground/90` for maximum reading comfort. Updated code blocks in `globals.css` to clean `bg-muted/50 rounded-md p-4` styling.
  - **Polished Tags (Task 2)**: Wrapped all tags above the action bar in standard shadcn/ui `<Badge variant="secondary" className="font-normal text-muted-foreground bg-muted/60">` in a clean `flex flex-wrap gap-2` container.
  - **Clean Answers Transition (Task 3)**: Added a full-width shadcn/ui `<Separator className="my-8"/>` directly below the Question action bar. Stripped thick card borders from the Answers section header and list, presenting a clean `h2` title (`{count} Answers`) and sorting controls directly on the page background.
- Minimalist Overhaul of Question Detail View (`/questions/[id]`):
  - **Removed Heavy Outer Wrappers & Stat Boxes (Task 1)**: Stripped the outer blue-topped card container, stat boxes (Votes, Views, Answers, Status), and the standalone "Owner Actions" box in `QuestionDetailView.tsx`.
  - **Clean Header & Meta Row**: Prominent `<h1>` title with immediate compact meta line (`[Avatar] Name • asked X ago • [optional Verified/Resolved]`).
  - **Direct Page Body & Code Blocks**: Rendered markdown directly on the page with transparent background and clean syntax/preview styles.
  - **Sleek Action Bar with Integrated Owner Actions**: Formatted interaction buttons (`Upvote`, `Answer`, `Save`, `Share`) as subtle ghost variants across a thin divider (`border-y border-border`), with author actions (`Edit`, `Delete`) cleanly aligned on the far right.
  - **Clean Right Sidebar (Task 2)**: Deleted redundant "Question Summary" card. Converted "Related Topics" to a borderless list with uppercase header (`text-xs font-bold uppercase tracking-wider text-muted-foreground`), and styled "Community Tips" as a soft borderless callout box (`bg-amber-500/10 text-amber-900 dark:text-amber-200`).
- Minimalist Overhaul of Questions Feed (`/questions`):
  - **Created `<Tabs>` UI Primitive (`tabs.tsx`)**: Created standard shadcn/ui Tabs primitive on top of `radix-ui` supporting `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent`.
  - **Streamlined Header & Filters (Task 1)**: Removed page-level search bar (search is handled by TopNavbar), outer background bloat, and card wrappers. Replaced filter container with a single sleek sticky filter row featuring `<Tabs>` for "Latest / Unanswered / Answered / Popular" and horizontal scrolling minimal `<Badge>` pills for topics, bounded by a clean `border-b border-border`.
  - **Minimalist Continuous Question Cards (Task 2)**: Converted `QuestionCard.tsx` from heavy nested cards with colored status bars into a flat, Reddit/StackOverflow-style continuous feed with `border-b border-border rounded-none shadow-none`. Top row: author avatar, name, dot separator, timestamp, and optional verified indicator. Middle: bold question title and 2-line snippet. Bottom: 2-3 small flat tag badges and ghost interaction stats row (`ArrowUp`, `ChatCircleDots`, `Eye`).
  - **Decluttered Right Sidebar (Task 3)**: Removed outer `<Card>` wrappers from `QuestionsRightPanel.tsx`. Converted "Your Learning Snapshot" to a clean 2x2 borderless grid of bold numbers. Converted "Popular Tags" to a flat vertical list with right-aligned counts. Streamlined "Top Contributors" with subtle divider separations.
- Fixed Logo Typography & Font Integration (`CortexLogo.tsx`):
  - Imported `Plus_Jakarta_Sans` from `next/font/google` (`subsets: ['latin']`, `weights: ['500', '600', '700', '800']`).
  - Switched the full logo from rendering the static text raster SVG to clean, accessible JSX markup aligned beside `/Logo_Notext.svg`.
  - Applied `logoFont.className` wrapper to eliminate broken default serif rendering and kerning issues.
  - Formatted "Cortex" as `font-extrabold text-primary tracking-tight` and "Community" as `font-semibold text-orange-500 uppercase tracking-wider`.
  - Aligned the SVG logo mark and typography cleanly in a flex layout (`inline-flex items-center gap-2.5`).
- Overhauled Messages UI (`/messages`) into a sleek, full-height 3-pane architecture (`MessagesWorkspace.tsx`):
  - **Macro Layout (Task 1)**: Full available height container (`h-full`), flex layout with subtle dividers (`border-r border-border`), clean `bg-background` theme without bulky card borders.
  - **Chat List (Task 2)**: Sleek left pane (`w-80`) with clean header, badge counter, gray search input (`bg-muted rounded-full`), and cardless items (`flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors`) featuring Avatar, Name, single-line truncated preview (`text-xs text-muted-foreground`), timestamp, and unread badge.
  - **Main Chat & Bubbles (Task 3)**: Active chat header with Avatar, Title, Presence/Role info, right info panel toggle (`UsersThree`), and `<Separator/>`. Removed non-MVP call buttons (Phone/Video). Received messages styled with `bg-card text-card-foreground shadow-sm rounded-2xl rounded-tl-sm` and sender avatar on the left. Sent messages styled with `bg-primary text-primary-foreground rounded-2xl rounded-tr-sm` aligned to the right. Centered date separators with subtle pill formatting.
  - **Input Bar (Task 4)**: Cardless bottom composer with fully-rounded input (`rounded-full bg-muted/50 border-none`) with "Type Something...", attachment button (`Paperclip`), and primary circular Send button. Removed non-MVP voice note button (`Microphone`).
  - **Right Info Panel (Task 5)**: Responsive right sidebar (`w-72 xl:flex`) displaying centered Avatar & Name, user title/role or group participant count, "Shared Media" image grid, "Shared Files" list, and group members list.
- Upgraded `CreateEventDialog.tsx`: widened modal to `sm:max-w-[600px] md:max-w-2xl`, scrollable form body with `max-h-[65dvh] overflow-y-auto`. Added cover image dashed-border dropzone (`border-2 border-dashed border-border bg-muted/50`) with drag-and-drop support, `<ImagePlus>` icon, hidden `<input type="file" accept="image/*">`, and inline preview with remove button (`<X>`). Added optional End Date & Time field. Added Event Description `<Textarea>` (rows=5). Reorganised field order: Cover Image → Title + Type (2-col grid) → Start + End Datetime (2-col grid) → Location → Description. Footer moved inside form with top border for consistent scroll separation. Fixed `react-hooks/set-state-in-effect` lint error by extracting reset logic into a `useCallback` + prev-ref gate.
- Extended `CalendarEvent` store type with `endDatetime?: string` and `description?: string`. `addEvent` now persists both fields.
- Updated `events/[id]/page.tsx`: renders `event.description` (split on double newlines) when present from the store; falls back to the static generated paragraphs for seed events. Time sidebar row shows start–end range when `endDatetime` is present.
- Created `src/components/ui/textarea.tsx` — shadcn/ui-style `<Textarea>` primitive using the same CSS variable token conventions as `<Input>`.
- Built dedicated event detail full-page route at `/events/[id]` (`src/app/(protected)/events/[id]/page.tsx`): hero banner with cover image or `bg-gradient-to-br from-primary/20 to-muted` fallback, event type `<Badge>` absolutely positioned at bottom-left, two-column layout (title + description left col-span-2; sticky details `<Card>` right col-span-1 with Date/Calendar, Time/Clock, Location/MapPin, Organizer/User Lucide icons and full-width RSVP button). Data read from Zustand `useEventStore` with rehydration on mount. Back link uses `next/link` + `ChevronLeft`.
- Deprecated `ViewEventPostDialog` popup modal: replaced the entire inline `<Dialog>` details block and `selectedEventForDetails` state in `CalendarWrapper.tsx` with `router.push('/events/${eventId}')` via `useRouter`. Removed stale imports. Updated `EventListView.tsx` to use internal `useRouter` for both card click and "View Details" button; removed `onEventClick` callback prop from `EventListViewProps` entirely.
- Overhauled Messages UI (`/messages`): cleaned up left sidebar header (removed "MESSAGES HUB" badge and descriptive paragraph, moved "Messages" title inline with the "+ New Group" button); stripped pill tags ("Student", "Direct chat", topic, "Unread") from chat preview cards, reduced card padding, and simplified each card to Avatar + Name + Timestamp + single truncated last-message line; fixed message bubble alignment with `justify-start`/`justify-end` + distinct corner clipping (`rounded-2xl rounded-tr-sm` for sent, `rounded-2xl rounded-tl-sm` for received) + `max-w-[75%]` constraint; replaced the massive card-wrapped textarea composer with a slim inline bar (icon-only Attach/Voice ghost buttons, a rounded-full Input field, a circular Send button). Removed now-unused `getConversationSubtitle`, `getRoleLabel`, and `handleComposerKeyDown` helpers.
- Built the interactive User Management page at `/admin/users`: added search input by name/email, role filtering dropdown, member table with custom avatars and badges, and actions to edit user role via modal, suspend/activate account status, and delete accounts via confirmation alerts. All operations notify the admin via Sileo toasts.
- Refactored the Admin Dashboard page at `/admin`: replaced custom metrics grid components and the Recent Platform Activity sections with standard shadcn/ui Card components and a standard shadcn/ui Table. Removed moderation/feedback references, updated the fourth metric to show Active Conversations (replacing Pending Reports), and updated mock platform activity logs to align with current features (Users, Questions, Events, Messages).
- Performed Admin panel scope reduction: permanently removed "Category Management", "Moderation", and "Announcements" routes, navigation links, and UI components/state from the platform.
- Confirmed the Admin sidebar navigation contains exactly four links in order: Dashboard, Messages, User Management, and Events & Hackathons.
- Cleaned up navigation configs by removing unused icon imports to ensure a zero-warning build state.
- Cleaned up mock links in the Admin Dashboard to avoid dead routing references.
- Populated the Admin Dashboard at `/admin` with metric KPI cards (Total Users, Active Events, Pending Reports, Questions Asked) and a Recent Platform Activity audit log table using standard design variables and responsive styling.
- Injected the "Events & Hackathons" route pointing to `/events` using the `CalendarBlank` icon into the Admin's sidebar menu.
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

- `/topics`, `/settings`, `/bookmarks`, `/notifications`, instructor pages, and admin subpages (except `/admin` and `/admin/users`) currently use `RoutePlaceholder`.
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
- All production UI data flows must use the Spring Boot REST API at `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:8080/api/v1`).
- Mock datasets are retained only as unused type/legacy references; they must not seed rendered UI state or replace failed API requests with fake data.
- Do not replace Zustand.
- Do not move Profile or Settings into the sidebar.
- Do not add Student or Instructor dashboards.
- Do not reintroduce `html2canvas` certificate export.
- Preserve Cortex colors, layout direction, and component style.
- Update documentation after meaningful feature/status changes.

## Last Updated

2026-09-02
