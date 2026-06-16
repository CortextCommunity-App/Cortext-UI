# Cortex Community

Cortex Community is a student-first Q&A and learning community platform where students can ask questions, receive trusted answers, join lessons, complete coding challenges, join events and hackathons, and view achievements and certificates.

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

## Route Flow

- `/` = public landing page
- `/login` = login page
- `/register` = registration page
- `/forgot-password` = forgot password page
- `/questions` = main student/instructor protected home
- `/messages`
- `/leaderboard`
- `/video-lessons`
- `/coding-challenges`
- `/events`
- `/profile`
- `/settings`
- `/certificates/[id]`
- `/admin` = admin dashboard

## Role Flow

- Student login success -> `/questions`
- Instructor login success -> `/questions`
- Admin login success -> `/admin`
- Student and Instructor do not have dashboard
- Admin is the only role with dashboard
- Public registration must allow only Student and Instructor
- Admin accounts will be manually seeded or created later

## Mock Accounts

- Student
  - Email: `student@cortex.com`
  - Password: `student123`
  - Redirect: `/questions`
- Instructor
  - Email: `instructor@cortex.com`
  - Password: `instructor123`
  - Redirect: `/questions`
- Admin
  - Email: `admin@cortex.com`
  - Password: `admin123`
  - Redirect: `/admin`

## Current Features

- Public long-form landing page with DevConnect-inspired marketing layout
- Full-screen split auth pages for login, register, and forgot password
- Role-based mock authentication with NextAuth credentials
- Protected AppShell with Sidebar, TopNavbar, and independent main-content scroll
- Collapsible sidebar with icon-only collapsed mode and bottom logout
- TopNavbar with current user avatar, name, role, and compact dropdown
- Rich `/profile` page with student identity layout, stats, tabs, skills, and social links
- Achievements tab with mock achievement data
- Certificate route at `/certificates/[id]`
- Certificate browser preview page
- Frontend certificate PDF download generated with `jsPDF` direct drawing

## Current Progress

- Landing page is implemented and scrolls normally
- Auth pages are implemented and use Zod plus react-hook-form
- Mock user data is richer and role-aware
- TopNavbar and profile page use logged-in mock user data
- Protected content spacing uses dashboard-style width and about 20px shell padding
- Profile page is good enough for MVP
- Events and Hackathons exists as a placeholder learning route
- Certificate preview exists, but PDF polish is not final

## Current UI State

### Sidebar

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

Notes:

- Profile and Settings are not shown in the sidebar
- Profile and Settings are accessed from the TopNavbar dropdown
- Expanded sidebar shows icons plus labels
- Collapsed sidebar shows icons only
- Tooltip labels should appear in collapsed mode

### TopNavbar

- Search input
- Notification icon
- Theme icon
- Current user avatar or image
- Current user full name
- Current user role
- Dropdown menu:
  - Profile
  - Settings

Note:

- Logout currently stays in the sidebar bottom area, not in the TopNavbar dropdown

### Profile Page

Current student mock user:

- Full name: `Pheng Mengheak`
- Username: `mengheak_student`
- Email: `student@cortex.com`
- Role: `Student`
- Profile image: `/Heak.png`
- University: `Setec Institute`
- Major: `Software Engineering`
- Year: current mock data year
- Department: `Information Technology`
- Location: `Phnom Penh, Cambodia`
- Learning focus: `Web Development, Databases, Cybersecurity`
- Career goal: `Full-stack Developer Internship`
- Skills: `JavaScript`, `Database`, `Spring Boot`, `Networking`, `Next.js`

Profile header includes:

- blue banner
- profile image card
- name, role, email, username
- academic details
- bio
- current stack block
- skills
- social links

Profile tabs:

- Overview
- My Questions
- Saved Questions
- Registered Events
- Achievements

Stats cards:

- Questions Asked
- Answers Given
- Reputation
- Badges Earned

### Achievements and Certificates

- Achievements tab uses mock data
- Achievement types include coding challenge, hackathon, SQL practice, and badge achievement
- Certificate route exists at `/certificates/[id]`
- Certificate preview includes:
  - recipient name
  - profile image
  - achievement details
  - issued by
  - issue date
  - certificate ID
- PDF export uses `jsPDF` direct drawing
- `html2canvas` was intentionally avoided because of unsupported `lab()` and `oklch()` color parsing issues

## Public Assets In Use

- `/Heak.png`
- `/next.svg`
- `/spring.svg`
- `/docker.svg`
- `/person_stand-landingpage.png`
- `/Spring_Boot.png`
- `/Docker_Logo.png`

## Known Issues

- Downloaded certificate PDF still needs design polish to better match the browser preview
- Browser preview and downloaded PDF are not visually identical yet
- Questions Feed is still the next major product area and should become the real student/instructor home
- Events and Hackathons is still a placeholder route

## Next Steps

1. Build the real `/questions` page as the student and instructor home
2. Add Ask Question flow or modal
3. Add question detail page with answers
4. Add upvote, downvote, and bookmark flows
5. Improve Video Lessons page
6. Improve Coding Challenges page
7. Expand Events and Hackathons
8. Return to certificate PDF polish later

## Install and Run

```bash
npm install
npm run dev
```

Useful checks:

```bash
npx tsc --noEmit
npm run lint
```
