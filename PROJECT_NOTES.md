# PROJECT_NOTES.md

Short working memory for Cortex Community. Keep this file concise and update it after meaningful work.

## Current Focus

Maintain a stable mock-data frontend demo and keep documentation accurate for future development. The next product priority is turning placeholder learning/topic/admin/instructor routes into real mock-backed MVP pages without changing existing auth, routes, or visual identity.

## Recently Completed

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
- Do not connect Spring Boot or PostgreSQL yet.
- Do not replace mock data.
- Do not replace Zustand.
- Do not move Profile or Settings into the sidebar.
- Do not add Student or Instructor dashboards.
- Do not reintroduce `html2canvas` certificate export.
- Preserve Cortex colors, layout direction, and component style.
- Update documentation after meaningful feature/status changes.

## Last Updated

2026-08-19
