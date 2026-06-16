import type { Session } from "next-auth";
import type { UserRole } from "@/types/auth";

export type MockUserSocialLinks = {
  linkedin: string;
  github: string;
  telegram: string;
  facebook: string;
  portfolio: string;
};

export type MockUserStats = {
  questionsAsked: number;
  answersGiven: number;
  acceptedAnswers: number;
  reputation: number;
  badgesEarned: number;
  challengesCompleted: number;
  eventsJoined: number;
  certificatesEarned: number;
};

export type MockUser = {
  id: string;
  fullName: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  title: string;
  bio: string;
  avatarUrl: string;
  profileImageUrl: string;
  university: string;
  major: string;
  year: string;
  department: string;
  location: string;
  learningFocus: string;
  careerGoal: string;
  skills: string[];
  topics: string[];
  joinedAt: string;
  reputation: number;
  questionsAsked: number;
  answersGiven: number;
  acceptedAnswers: number;
  socialLinks: MockUserSocialLinks;
  stats: MockUserStats;
};

type MockUserSeed = Omit<MockUser, "stats"> & {
  stats?: Partial<MockUserStats>;
  reputation?: number;
  questionsAsked?: number;
  answersGiven?: number;
  acceptedAnswers?: number;
};

function createMockUser(seed: MockUserSeed): MockUser {
  const stats: MockUserStats = {
    questionsAsked: seed.stats?.questionsAsked ?? seed.questionsAsked ?? 0,
    answersGiven: seed.stats?.answersGiven ?? seed.answersGiven ?? 0,
    acceptedAnswers: seed.stats?.acceptedAnswers ?? seed.acceptedAnswers ?? 0,
    reputation: seed.stats?.reputation ?? seed.reputation ?? 0,
    badgesEarned: seed.stats?.badgesEarned ?? 0,
    challengesCompleted: seed.stats?.challengesCompleted ?? 0,
    eventsJoined: seed.stats?.eventsJoined ?? 0,
    certificatesEarned: seed.stats?.certificatesEarned ?? 0,
  };

  return {
    ...seed,
    avatarUrl: seed.avatarUrl,
    profileImageUrl: seed.profileImageUrl,
    reputation: stats.reputation,
    questionsAsked: stats.questionsAsked,
    answersGiven: stats.answersGiven,
    acceptedAnswers: stats.acceptedAnswers,
    stats,
  };
}

export const mockUsers: MockUser[] = [
  createMockUser({
    id: "admin-1",
    fullName: "Admin Manager",
    username: "admin_manager",
    email: "admin@cortex.com",
    password: "admin123",
    role: "admin",
    title: "Platform Community Manager",
    bio: "Platform administrator managing users, categories, moderation, and analytics.",
    avatarUrl: "/avatars/admin-navy.svg",
    profileImageUrl: "/avatars/admin-navy.svg",
    university: "Setec Institute",
    major: "Community Operations",
    year: "Operations",
    department: "Platform Administration",
    location: "Phnom Penh, Cambodia",
    learningFocus: "Community management, moderation, and platform operations",
    careerGoal: "Keep Cortex Community safe, organized, and useful",
    skills: ["Moderation", "Analytics", "Policy", "Community Operations"],
    topics: ["Moderation", "Analytics", "Community Operations", "Content Safety"],
    joinedAt: "January 2026",
    reputation: 0,
    questionsAsked: 0,
    answersGiven: 0,
    acceptedAnswers: 0,
    stats: {
      reputation: 0,
      questionsAsked: 0,
      answersGiven: 0,
      acceptedAnswers: 0,
      badgesEarned: 2,
      challengesCompleted: 0,
      eventsJoined: 0,
      certificatesEarned: 0,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/admin-manager",
      github: "",
      telegram: "https://t.me/admin_manager",
      facebook: "",
      portfolio: "",
    },
  }),
  createMockUser({
    id: "instructor-1",
    fullName: "Dara Instructor",
    username: "dara_instructor",
    email: "instructor@cortex.com",
    password: "instructor123",
    role: "instructor",
    title: "Web Development Instructor",
    bio: "Instructor helping students understand frontend structure, accessibility, and clean UI systems.",
    avatarUrl: "/avatars/brad_pitt.png",
    profileImageUrl: "/avatars/brad_pitt.png",
    university: "Setec Institute",
    major: "Web Development",
    year: "Faculty",
    department: "Web Development",
    location: "Phnom Penh, Cambodia",
    learningFocus: "Teaching frontend systems, accessibility, and product thinking",
    careerGoal: "Help students build real-world learning products",
    skills: ["JavaScript", "Next.js", "React", "Accessibility", "Teaching"],
    topics: ["Web Development", "Frontend", "Teaching", "Next.js"],
    joinedAt: "February 2025",
    reputation: 1240,
    questionsAsked: 4,
    answersGiven: 96,
    acceptedAnswers: 54,
    stats: {
      reputation: 1240,
      questionsAsked: 4,
      answersGiven: 96,
      acceptedAnswers: 54,
      badgesEarned: 12,
      challengesCompleted: 0,
      eventsJoined: 6,
      certificatesEarned: 2,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/dara-instructor",
      github: "https://github.com/dara-instructor",
      telegram: "https://t.me/dara_instructor",
      facebook: "https://facebook.com/dara.instructor",
      portfolio: "https://dara.dev",
    },
  }),
  createMockUser({
    id: "instructor-2",
    fullName: "Sovan Backend",
    username: "sovan_backend",
    email: "instructor.backend@cortex.com",
    password: "password",
    role: "instructor",
    title: "Spring Boot Instructor",
    bio: "Backend instructor focused on APIs, authentication, and service architecture.",
    avatarUrl: "/avatars/instructor-backend.svg",
    profileImageUrl: "/avatars/instructor-backend.svg",
    university: "Setec Institute",
    major: "Backend Engineering",
    year: "Faculty",
    department: "Backend Engineering",
    location: "Phnom Penh, Cambodia",
    learningFocus: "API design, authentication, and backend service structure",
    careerGoal: "Make backend concepts clear and practical for students",
    skills: ["Java", "Spring Boot", "JWT", "System Design", "API Development"],
    topics: ["Spring Boot", "Backend", "API Design", "Authentication"],
    joinedAt: "March 2025",
    reputation: 980,
    questionsAsked: 3,
    answersGiven: 74,
    acceptedAnswers: 31,
    stats: {
      reputation: 980,
      questionsAsked: 3,
      answersGiven: 74,
      acceptedAnswers: 31,
      badgesEarned: 9,
      challengesCompleted: 0,
      eventsJoined: 4,
      certificatesEarned: 1,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/sovan-backend",
      github: "https://github.com/sovan-backend",
      telegram: "https://t.me/sovan_backend",
      facebook: "https://facebook.com/sovan.backend",
      portfolio: "https://sovan.dev",
    },
  }),
  createMockUser({
    id: "instructor-3",
    fullName: "Rina Database",
    username: "rina_database",
    email: "instructor.database@cortex.com",
    password: "password",
    role: "instructor",
    title: "Database & DevOps Instructor",
    bio: "Instructor who helps students understand SQL, schema design, and deployment workflows.",
    avatarUrl: "/avatars/instructor-database.svg",
    profileImageUrl: "/avatars/instructor-database.svg",
    university: "Setec Institute",
    major: "Database Systems",
    year: "Faculty",
    department: "Data Engineering",
    location: "Phnom Penh, Cambodia",
    learningFocus: "Relational modeling, SQL practice, and deployment basics",
    careerGoal: "Guide students toward reliable, production-ready data design",
    skills: ["PostgreSQL", "SQL", "Docker", "Data Modeling", "DevOps"],
    topics: ["Database", "Docker", "Normalization", "DevOps"],
    joinedAt: "April 2025",
    reputation: 905,
    questionsAsked: 2,
    answersGiven: 68,
    acceptedAnswers: 24,
    stats: {
      reputation: 905,
      questionsAsked: 2,
      answersGiven: 68,
      acceptedAnswers: 24,
      badgesEarned: 8,
      challengesCompleted: 0,
      eventsJoined: 5,
      certificatesEarned: 1,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/rina-database",
      github: "https://github.com/rina-database",
      telegram: "https://t.me/rina_database",
      facebook: "https://facebook.com/rina.database",
      portfolio: "https://rina.dev",
    },
  }),
  createMockUser({
    id: "student-1",
    fullName: "Pheng Mengheak",
    username: "mengheak_student",
    email: "student@cortex.com",
    password: "student123",
    role: "student",
    title: "Software Engineering",
    bio: "Student learning web development, databases, and cybersecurity.",
    avatarUrl: "/Heak.png",
    profileImageUrl: "/Heak.png",
    university: "Setec Institute",
    major: "Software Engineering",
    year: "Year 3",
    department: "Information Technology",
    location: "Phnom Penh, Cambodia",
    learningFocus: "Web Development, Databases, Cybersecurity",
    careerGoal: "Full-stack Developer Internship",
    skills: ["JavaScript", "Database", "Spring Boot", "Networking", "Next.js"],
    topics: ["JavaScript", "Database", "Spring Boot", "Networking", "Next.js"],
    joinedAt: "June 2025",
    reputation: 430,
    questionsAsked: 12,
    answersGiven: 28,
    acceptedAnswers: 9,
    stats: {
      reputation: 430,
      questionsAsked: 12,
      answersGiven: 28,
      acceptedAnswers: 9,
      badgesEarned: 5,
      challengesCompleted: 4,
      eventsJoined: 2,
      certificatesEarned: 3,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/pheng-mengheak",
      github: "https://github.com/pheng-mengheak",
      telegram: "https://t.me/mengheak_student",
      facebook: "https://facebook.com/pheng.mengheak",
      portfolio: "https://pheng.dev",
    },
  }),
  createMockUser({
    id: "student-2",
    fullName: "Nita Student",
    username: "nita_student",
    email: "nita@cortex.com",
    password: "password",
    role: "student",
    title: "Next.js Learner",
    bio: "Frontend learner exploring component structure, accessibility, and clean UI workflows.",
    avatarUrl: "/avatars/student-next.svg",
    profileImageUrl: "/avatars/student-next.svg",
    university: "Setec Institute",
    major: "Information Technology",
    year: "Year 2",
    department: "Information Technology",
    location: "Phnom Penh, Cambodia",
    learningFocus: "Next.js, UI structure, and frontend best practices",
    careerGoal: "Frontend Developer Internship",
    skills: ["Next.js", "TypeScript", "CSS", "UI Design", "Auth"],
    topics: ["Next.js", "Frontend", "UI/UX", "Auth"],
    joinedAt: "August 2025",
    reputation: 398,
    questionsAsked: 8,
    answersGiven: 19,
    acceptedAnswers: 4,
    stats: {
      reputation: 398,
      questionsAsked: 8,
      answersGiven: 19,
      acceptedAnswers: 4,
      badgesEarned: 4,
      challengesCompleted: 3,
      eventsJoined: 2,
      certificatesEarned: 2,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/nita-student",
      github: "https://github.com/nita-student",
      telegram: "https://t.me/nita_student",
      facebook: "https://facebook.com/nita.student",
      portfolio: "https://nita.dev",
    },
  }),
  createMockUser({
    id: "student-3",
    fullName: "Dara Learner",
    username: "dara_learner",
    email: "dara.learner@cortex.com",
    password: "password",
    role: "student",
    title: "JavaScript Learner",
    bio: "Student focused on core JavaScript concepts, React basics, and solving problems step by step.",
    avatarUrl: "/avatars/student-js.svg",
    profileImageUrl: "/avatars/student-js.svg",
    university: "Setec Institute",
    major: "Computer Science",
    year: "Year 1",
    department: "Computer Science",
    location: "Phnom Penh, Cambodia",
    learningFocus: "JavaScript fundamentals, React basics, and problem solving",
    careerGoal: "Grow into a confident frontend engineer",
    skills: ["JavaScript", "React", "Problem Solving", "Git", "Testing"],
    topics: ["JavaScript", "Frontend", "React", "Testing"],
    joinedAt: "September 2025",
    reputation: 284,
    questionsAsked: 6,
    answersGiven: 14,
    acceptedAnswers: 2,
    stats: {
      reputation: 284,
      questionsAsked: 6,
      answersGiven: 14,
      acceptedAnswers: 2,
      badgesEarned: 3,
      challengesCompleted: 5,
      eventsJoined: 1,
      certificatesEarned: 1,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/dara-learner",
      github: "https://github.com/dara-learner",
      telegram: "https://t.me/dara_learner",
      facebook: "https://facebook.com/dara.learner",
      portfolio: "https://dara-learner.dev",
    },
  }),
  createMockUser({
    id: "student-4",
    fullName: "Vireak Student",
    username: "vireak_student",
    email: "vireak@cortex.com",
    password: "password",
    role: "student",
    title: "Java Learner",
    bio: "Backend learner practicing object-oriented programming, APIs, and structured problem solving.",
    avatarUrl: "/avatars/student-java.svg",
    profileImageUrl: "/avatars/student-java.svg",
    university: "Setec Institute",
    major: "Software Engineering",
    year: "Year 2",
    department: "Software Engineering",
    location: "Phnom Penh, Cambodia",
    learningFocus: "Java, backend fundamentals, and data structures",
    careerGoal: "Backend Engineer Internship",
    skills: ["Java", "OOP", "Spring Boot", "Data Structures", "Algorithms"],
    topics: ["Java", "Spring Boot", "Backend", "Algorithms"],
    joinedAt: "October 2025",
    reputation: 316,
    questionsAsked: 7,
    answersGiven: 16,
    acceptedAnswers: 3,
    stats: {
      reputation: 316,
      questionsAsked: 7,
      answersGiven: 16,
      acceptedAnswers: 3,
      badgesEarned: 4,
      challengesCompleted: 6,
      eventsJoined: 2,
      certificatesEarned: 2,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/vireak-student",
      github: "https://github.com/vireak-student",
      telegram: "https://t.me/vireak_student",
      facebook: "https://facebook.com/vireak.student",
      portfolio: "https://vireak.dev",
    },
  }),
  createMockUser({
    id: "student-5",
    fullName: "Sopha Student",
    username: "sopha_student",
    email: "sopha@cortex.com",
    password: "password",
    role: "student",
    title: "Cybersecurity Learner",
    bio: "Security-minded student exploring networks, safe systems, and practical troubleshooting.",
    avatarUrl: "/avatars/student-cyber.svg",
    profileImageUrl: "/avatars/student-cyber.svg",
    university: "Setec Institute",
    major: "Information Security",
    year: "Year 2",
    department: "Information Security",
    location: "Phnom Penh, Cambodia",
    learningFocus: "Cybersecurity, networking, and secure system behavior",
    careerGoal: "Security Analyst Internship",
    skills: ["Cybersecurity", "Networking", "Linux", "Security Basics", "Systems"],
    topics: ["Cybersecurity", "Networking", "Security", "Linux"],
    joinedAt: "November 2025",
    reputation: 352,
    questionsAsked: 5,
    answersGiven: 12,
    acceptedAnswers: 2,
    stats: {
      reputation: 352,
      questionsAsked: 5,
      answersGiven: 12,
      acceptedAnswers: 2,
      badgesEarned: 4,
      challengesCompleted: 4,
      eventsJoined: 3,
      certificatesEarned: 1,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/sopha-student",
      github: "https://github.com/sopha-student",
      telegram: "https://t.me/sopha_student",
      facebook: "https://facebook.com/sopha.student",
      portfolio: "https://sopha.dev",
    },
  }),
  createMockUser({
    id: "student-6",
    fullName: "Lina Designer",
    username: "lina_designer",
    email: "lina.design@cortex.com",
    password: "password",
    role: "student",
    title: "UI/UX Learner",
    bio: "Design-focused student learning how to build approachable interfaces and clear product flows.",
    avatarUrl: "/avatars/student-design.svg",
    profileImageUrl: "/avatars/student-design.svg",
    university: "Setec Institute",
    major: "Digital Design",
    year: "Year 2",
    department: "Digital Design",
    location: "Phnom Penh, Cambodia",
    learningFocus: "UI systems, accessibility, and product design",
    careerGoal: "Product Designer Internship",
    skills: ["UI Design", "Figma", "Accessibility", "Design Systems", "CSS"],
    topics: ["UI/UX", "Design", "Accessibility", "Frontend"],
    joinedAt: "December 2025",
    reputation: 291,
    questionsAsked: 4,
    answersGiven: 11,
    acceptedAnswers: 1,
    stats: {
      reputation: 291,
      questionsAsked: 4,
      answersGiven: 11,
      acceptedAnswers: 1,
      badgesEarned: 3,
      challengesCompleted: 3,
      eventsJoined: 2,
      certificatesEarned: 1,
    },
    socialLinks: {
      linkedin: "https://linkedin.com/in/lina-designer",
      github: "https://github.com/lina-designer",
      telegram: "https://t.me/lina_designer",
      facebook: "https://facebook.com/lina.designer",
      portfolio: "https://lina.design",
    },
  }),
];

export const defaultMockUser = mockUsers[4];

export function findMockUserByCredentials(email: string, password: string) {
  return (
    mockUsers.find(
      (user) =>
        user.email.toLowerCase() === email.trim().toLowerCase() &&
        user.password === password,
    ) ?? null
  );
}

export function getMockUserByEmail(email?: string | null) {
  if (!email) {
    return null;
  }

  return (
    mockUsers.find(
      (user) => user.email.toLowerCase() === email.trim().toLowerCase(),
    ) ?? null
  );
}

export const findMockUserByEmail = getMockUserByEmail;

export function getMockUserById(id: string) {
  return mockUsers.find((user) => user.id === id) ?? null;
}

export function getMockUserByFullName(fullName?: string | null) {
  if (!fullName) {
    return null;
  }

  return (
    mockUsers.find(
      (user) => user.fullName.toLowerCase() === fullName.trim().toLowerCase(),
    ) ?? null
  );
}

export function getMockUserByRole(role: UserRole) {
  return mockUsers.find((user) => user.role === role) ?? null;
}

export function getMockUsersByRole(role: UserRole) {
  return mockUsers.filter((user) => user.role === role);
}

export function getPrimaryMockUsers() {
  return {
    student: getMockUserByEmail("student@cortex.com") ?? mockUsers[4],
    instructor: getMockUserByEmail("instructor@cortex.com") ?? mockUsers[1],
    admin: getMockUserByEmail("admin@cortex.com") ?? mockUsers[0],
  };
}

export function getCurrentMockUser(session?: Session | null) {
  return (
    getMockUserByEmail(session?.user?.email) ??
    (typeof session?.user?.id === "string" ? getMockUserById(session.user.id) : null) ??
    defaultMockUser
  );
}
