import { auth } from "@/auth";
import { ProfileView } from "@/components/profile/ProfileView";
import type { ProfileData } from "@/components/profile/types";
import { profileService, type UserProfile } from "@/services/profile.service";

function formatRole(role?: string) {
  if (!role) return "Student";
  const cleaned = role.replace(/^ROLE_/i, "");
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

export default async function ProfilePage() {
  const session = await auth();

  let profile: UserProfile | null = null;
  try {
    profile = await profileService.getMyProfile();
  } catch {
    profile = null;
  }

  const defaultRole = (session?.user?.role || "student").toUpperCase() as "STUDENT" | "INSTRUCTOR" | "ADMIN";
  const userRole = profile?.role || defaultRole;
  const roleLabel = formatRole(userRole);

  const fallbackUser: UserProfile = {
    id: session?.user?.id || "user-me",
    email: session?.user?.email || "user@cortex.edu",
    username: session?.user?.name ? session.user.name.toLowerCase().replace(/\s+/g, "_") : "user",
    fullName: session?.user?.name || "Community Member",
    headline: userRole === "INSTRUCTOR" ? "Instructor - Software Engineering" : "Computer Science Student",
    bio: "Passionate about full-stack development, software architecture, and active community learning.",
    avatarUrl: session?.user?.image || undefined,
    department: "Software Engineering",
    university: "Setec Institute",
    location: "Phnom Penh, Cambodia",
    portfolioUrl: "",
    githubUrl: "",
    linkedinUrl: "",
    role: userRole,
    reputationPoints: 0,
    questionsCount: 0,
    answersCount: 0,
    badgesCount: 0,
    skills: ["Java", "Spring Boot", "Next.js", "PostgreSQL"],
  };

  const activeProfile = profile || fallbackUser;

  const profileData: ProfileData = {
    userId: activeProfile.id,
    user: {
      name: activeProfile.fullName,
      username: activeProfile.username,
      email: activeProfile.email,
      role: roleLabel,
      title: activeProfile.headline || (userRole === "INSTRUCTOR" ? "Instructor - Software Engineering" : "Computer Science Student"),
      bio: activeProfile.bio || "Passionate about full-stack development, software architecture, and active community learning.",
      topics: activeProfile.skills && activeProfile.skills.length > 0 ? activeProfile.skills : ["Spring Boot", "Next.js", "PostgreSQL"],
      profileImagePath: activeProfile.avatarUrl || session?.user?.image || undefined,
      major: activeProfile.department || "Software Engineering",
      year: "Year 3",
      university: activeProfile.university || "Setec Institute",
      department: activeProfile.department || "Information Technology",
      location: activeProfile.location || "Phnom Penh, Cambodia",
      focus: "Full-Stack Development & Distributed Systems",
      joined: "2026",
      learningGoal: "Master enterprise system architecture and scalable cloud solutions",
      socialLinks: {
        portfolio: activeProfile.portfolioUrl || "",
        github: activeProfile.githubUrl || "",
        linkedin: activeProfile.linkedinUrl || "",
        telegram: "",
        facebook: "",
      },
    },
    stats: [
      { label: "Reputation", value: String(activeProfile.reputationPoints ?? 0) },
      { label: "Questions Asked", value: String(activeProfile.questionsCount ?? 0) },
      { label: "Answers Given", value: String(activeProfile.answersCount ?? 0) },
      { label: "Badges Earned", value: String(activeProfile.badgesCount ?? 0) },
    ],
    activities: [
      {
        title: "Active Community Participant",
        description: "Engaging in questions, technical discussions, and collaborative learning.",
        time: "Recently",
      },
    ],
    achievements: [],
    topTopics: activeProfile.skills && activeProfile.skills.length > 0 ? activeProfile.skills.slice(0, 4) : ["Spring Boot", "Next.js"],
    learningProgress: [
      { label: "Challenges completed", value: String(activeProfile.badgesCount ?? 0) },
      { label: "Discussions joined", value: String((activeProfile.questionsCount ?? 0) + (activeProfile.answersCount ?? 0)) },
    ],
    questions: [],
    savedQuestions: [],
    registeredEvents: [],
  };

  return <ProfileView initialData={profileData} />;
}
