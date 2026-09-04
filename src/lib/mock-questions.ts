import { getMockUserById } from "@/lib/mock-users";

export type QuestionStatus =
  | "Open"
  | "Unanswered"
  | "Answered"
  | "Instructor Verified"
  | "Accepted Answer";

export type MockAnswer = {
  id: string;
  authorId?: string;
  authorName: string;
  authorRole: "Student" | "Instructor" | "Admin";
  authorAvatarUrl?: string;
  createdAt: string;
  createdAtTimestamp?: number;
  updatedAt?: string;
  updatedAtTimestamp?: number;
  content: string;
  upvotesCount: number;
  isMine?: boolean;
  isAccepted?: boolean;
  isVerified?: boolean;
  isOwner?: boolean;
};

export type MockQuestion = {
  id: string;
  authorId?: string;
  authorUsername?: string;
  course: string;
  topic: string;
  title: string;
  excerpt: string;
  content: string;
  authorName: string;
  authorRole: "Student" | "Instructor" | "Admin";
  authorAvatarUrl?: string;
  createdAt: string;
  createdAtTimestamp?: number;
  updatedAt?: string;
  updatedAtTimestamp?: number;
  tags: string[];
  status: QuestionStatus;
  answersCount: number;
  viewsCount: number;
  upvotesCount: number;
  answerCount?: number;
  viewCount?: number;
  voteCount?: number;
  isSaved: boolean;
  isFollowingTopic: boolean;
  isMine: boolean;
  isOwner?: boolean;
  isAssigned: boolean;
  imageUrl?: string;
  answers: MockAnswer[];
};

export type Contributor = {
  id: string;
  name: string;
  role: string;
  reputation: number;
  avatarUrl?: string;
};

export type TopicCount = {
  name: string;
  count: number;
};

const phengUser = getMockUserById("student-1");
const nitaUser = getMockUserById("student-2");
const daraLearnerUser = getMockUserById("student-3");
const vireakUser = getMockUserById("student-4");
const sophaUser = getMockUserById("student-5");
const linaUser = getMockUserById("student-6");
const daraInstructorUser = getMockUserById("instructor-1");
const backendInstructorUser = getMockUserById("instructor-2");
const databaseInstructorUser = getMockUserById("instructor-3");

// TODO: Replace mock questions with Spring Boot API.
// TODO: Add question detail and answers page persistence later.
// TODO: Add instructor verified answer workflow.
// Future APIs:
// GET /api/questions
// GET /api/questions?tab=my
// GET /api/questions?tag=database
// POST /api/questions
// POST /api/questions/{id}/bookmark
// POST /api/questions/{id}/vote
export const questionTopics = [
  "JavaScript",
  "Database",
  "Networking",
  "Spring Boot",
  "Next.js",
  "Docker",
  "Cybersecurity",
] as const;

export const questionCourses = [
  "Web Development",
  "Database Systems",
  "Networking Fundamentals",
  "Backend Engineering",
  "DevOps Basics",
] as const;

export const mockQuestions: MockQuestion[] = [
  {
    id: "database-normalization",
    course: "Database Systems",
    topic: "Database",
    title: "Why does database normalization reduce update anomalies?",
    excerpt:
      "I understand the idea of breaking tables apart, but I want a clearer explanation with an example.",
    content: `I understand that normalization helps reduce duplicated data, but I still get confused about **update anomalies**.

Can someone explain:

1. What exactly an update anomaly is
2. Why repeated values in one table make it worse
3. A simple before/after example using student and course tables

\`\`\`sql
StudentCourse(student_id, student_name, course_id, course_name, instructor_name)
\`\`\`

I think this table might be the kind of example teachers usually use, but I want to understand *why* it becomes a problem in practice.`,
    authorName: "Pheng Mengheak",
    authorRole: "Student",
    authorAvatarUrl: phengUser?.profileImageUrl || "/Heak.png",
    createdAt: "2 hours ago",
    tags: ["Database", "ERD", "Normalization"],
    status: "Instructor Verified",
    answersCount: 4,
    viewsCount: 128,
    upvotesCount: 18,
    isSaved: true,
    isFollowingTopic: true,
    isMine: true,
    isAssigned: true,
    answers: [
      {
        id: "answer-normalization-dara",
        authorName: daraInstructorUser?.fullName || "Dara Instructor",
        authorRole: "Instructor",
        authorAvatarUrl: daraInstructorUser?.profileImageUrl || undefined,
        createdAt: "1 hour ago",
        content: `An **update anomaly** happens when the same information is stored in multiple rows and you must update every copy correctly.

For example, if \`instructor_name\` appears in many rows and the instructor changes their display name, missing even one row creates inconsistent data.

### Before normalization

\`\`\`text
student_id | student_name | course_id | course_name | instructor_name
1          | Lina         | DB101     | Database    | Mr. Sok
2          | Vannak       | DB101     | Database    | Mr. Sok
\`\`\`

If \`Mr. Sok\` becomes \`Dr. Sok\`, you must update every DB101 row.

### After normalization

- \`students\`
- \`courses\`
- \`enrollments\`

Now instructor information is stored once in the course record.`,
        upvotesCount: 14,
      },
      {
        id: "answer-normalization-nita",
        authorName: nitaUser?.fullName || "Nita Student",
        authorRole: "Student",
        authorAvatarUrl: nitaUser?.profileImageUrl || undefined,
        createdAt: "48 minutes ago",
        content:
          "I usually remember it like this: duplicated values mean duplicated work. Normalization reduces duplication, so there are fewer places to make mistakes.",
        upvotesCount: 6,
      },
    ],
  },
  {
    id: "jwt-next-spring",
    course: "Web Development",
    topic: "Next.js",
    title: "How does JWT authentication work with Next.js and Spring Boot?",
    excerpt:
      "I want to understand the login flow from frontend to backend and how the token is stored.",
    content: `I'm building a frontend with **Next.js** and a backend with **Spring Boot**.

I want to understand the full login flow:

1. User submits email and password
2. Spring Boot validates credentials
3. JWT is returned
4. Frontend stores token
5. Protected requests send token again

\`\`\`ts
const response = await fetch("/api/login", {
  method: "POST",
  body: JSON.stringify({ email, password }),
});
\`\`\`

Where should the token be stored, and what is the safest frontend flow?`,
    authorName: nitaUser?.fullName || "Nita Student",
    authorRole: "Student",
    authorAvatarUrl: nitaUser?.profileImageUrl || undefined,
    createdAt: "5 hours ago",
    tags: ["Next.js", "Spring Boot", "JWT"],
    status: "Answered",
    answersCount: 3,
    viewsCount: 96,
    upvotesCount: 11,
    isSaved: false,
    isFollowingTopic: true,
    isMine: false,
    isAssigned: false,
    answers: [
      {
        id: "answer-jwt-dara",
        authorName: daraInstructorUser?.fullName || "Dara Instructor",
        authorRole: "Instructor",
        authorAvatarUrl: daraInstructorUser?.profileImageUrl || undefined,
        createdAt: "4 hours ago",
        content: `A simple flow is:

1. Frontend sends credentials to Spring Boot
2. Backend validates and signs a JWT
3. Frontend stores session safely
4. Future requests send \`Authorization: Bearer <token>\`

For real apps, prefer **HTTP-only cookies** over localStorage when possible.`,
        upvotesCount: 10,
      },
    ],
  },
  {
    id: "router-vs-switch",
    course: "Networking Fundamentals",
    topic: "Networking",
    title: "What is the difference between router and switch?",
    excerpt:
      "I always confuse router and switch in networking. Can someone explain with a simple example?",
    content: `I know both router and switch connect devices, but I still mix them up.

Can someone explain:

- what a switch does inside one local network
- what a router does between networks
- one simple real-life example`,
    authorName: daraLearnerUser?.fullName || "Dara Learner",
    authorRole: "Student",
    authorAvatarUrl: daraLearnerUser?.profileImageUrl || undefined,
    createdAt: "Yesterday",
    tags: ["Networking"],
    status: "Open",
    answersCount: 1,
    viewsCount: 72,
    upvotesCount: 7,
    isSaved: false,
    isFollowingTopic: true,
    isMine: false,
    isAssigned: true,
    answers: [
      {
        id: "answer-router-switch-sopha",
        authorName: sophaUser?.fullName || "Sopha Student",
        authorRole: "Student",
        authorAvatarUrl: sophaUser?.profileImageUrl || undefined,
        createdAt: "20 hours ago",
        content:
          "I remember it as switch = inside the same room/network, router = between rooms/networks.",
        upvotesCount: 4,
      },
    ],
  },
  {
    id: "spring-service-structure",
    course: "Backend Engineering",
    topic: "Spring Boot",
    title: "How should I structure services in Spring Boot?",
    excerpt:
      "I am building a full-stack app and want to separate controller, service, repository, and DTO clearly.",
    content: `I want a clean backend structure for a student project.

Current layers I know:

- Controller
- Service
- Repository
- DTO

How should responsibilities be split between them, and what should *not* go into controllers?`,
    authorName: vireakUser?.fullName || "Vireak Student",
    authorRole: "Student",
    authorAvatarUrl: vireakUser?.profileImageUrl || undefined,
    createdAt: "1 day ago",
    tags: ["Spring Boot", "Backend"],
    status: "Answered",
    answersCount: 5,
    viewsCount: 153,
    upvotesCount: 21,
    isSaved: true,
    isFollowingTopic: true,
    isMine: false,
    isAssigned: false,
    answers: [
      {
        id: "answer-spring-structure-dara",
        authorName: daraInstructorUser?.fullName || "Dara Instructor",
        authorRole: "Instructor",
        authorAvatarUrl: daraInstructorUser?.profileImageUrl || undefined,
        createdAt: "21 hours ago",
        content: `A common structure is:

- **Controller**: HTTP request/response only
- **Service**: business logic
- **Repository**: database access
- **DTO**: transport data in and out

Controllers should stay thin. Validation and orchestration usually belong in service-level flows.`,
        upvotesCount: 17,
      },
    ],
  },
  {
    id: "docker-full-stack-deploy",
    course: "DevOps Basics",
    topic: "Docker",
    title: "How can Docker help deploy a full-stack project?",
    excerpt:
      "I know Docker containers exist, but I want to understand how they help with frontend, backend, and database.",
    content: `I want to understand Docker from a practical deployment perspective.

For a stack like:

- Next.js frontend
- Spring Boot backend
- PostgreSQL database

How does Docker help connect and run these together more reliably?`,
    authorName: sophaUser?.fullName || "Sopha Student",
    authorRole: "Student",
    authorAvatarUrl: sophaUser?.profileImageUrl || undefined,
    createdAt: "2 days ago",
    tags: ["Docker", "Deployment"],
    status: "Open",
    answersCount: 2,
    viewsCount: 88,
    upvotesCount: 9,
    isSaved: false,
    isFollowingTopic: true,
    isMine: false,
    isAssigned: false,
    answers: [
      {
        id: "answer-docker-vannak",
        authorName: databaseInstructorUser?.fullName || "Rina Database",
        authorRole: "Instructor",
        authorAvatarUrl: databaseInstructorUser?.profileImageUrl || undefined,
        createdAt: "1 day ago",
        content:
          "Docker helps you run the same app setup locally and on a server without reconfiguring each machine manually.",
        upvotesCount: 5,
      },
    ],
  },
];

export const popularTopics: TopicCount[] = [
  { name: "Database", count: 24 },
  { name: "JavaScript", count: 18 },
  { name: "Spring Boot", count: 16 },
  { name: "Networking", count: 12 },
  { name: "Docker", count: 9 },
];

export const topContributors: Contributor[] = [
  {
    id: "contributor-dara",
    name: daraInstructorUser?.fullName || "Dara Instructor",
    role: "Instructor",
    reputation: daraInstructorUser?.reputation ?? 1240,
    avatarUrl: daraInstructorUser?.profileImageUrl || undefined,
  },
  {
    id: "contributor-mengheak",
    name: phengUser?.fullName || "Pheng Mengheak",
    role: "Student",
    reputation: phengUser?.reputation ?? 430,
    avatarUrl: phengUser?.profileImageUrl || "/Heak.png",
  },
  {
    id: "contributor-nita",
    name: nitaUser?.fullName || "Nita Student",
    role: "Student",
    reputation: nitaUser?.reputation ?? 398,
    avatarUrl: nitaUser?.profileImageUrl || undefined,
  },
];

export const communityTips = [
  "Use clear titles",
  "Add relevant tags",
  "Mark helpful answers",
  "Be respectful",
];

export function getMockQuestionById(id: string) {
  return mockQuestions.find((question) => question.id === id) ?? null;
}
