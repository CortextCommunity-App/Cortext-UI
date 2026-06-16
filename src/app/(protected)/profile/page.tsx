import { auth } from "@/auth";
import { DotPattern } from "@/components/landing/DotPattern";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileStats } from "@/components/profile/ProfileStats";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import type { ProfileData } from "@/components/profile/types";
import { getMockAchievementsByUserId } from "@/lib/mock-achievements";
import { getCurrentMockUser } from "@/lib/mock-users";

function formatRole(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function getRoleProfileContent(role: ProfileData["user"]["role"]) {
  if (role === "Instructor") {
    return {
      activities: [
        {
          title: "Reviewed API design question set",
          description:
            "Provided guidance on REST endpoint structure, service boundaries, and request validation.",
          time: "1 hour ago",
        },
        {
          title: "Posted assignment feedback",
          description:
            "Shared improvement notes for a student submission on Spring Boot controller layering.",
          time: "Yesterday",
        },
        {
          title: "Joined Mini Full-Stack Hackathon mentoring panel",
          description:
            "Registered as a mentor for the upcoming student hackathon demo review session.",
          time: "3 days ago",
        },
      ],
      questions: [
        {
          title: "How should students structure service and repository layers in Spring Boot?",
          description:
            "Asked the instructor circle for a concise teaching pattern that beginners can apply consistently in coursework.",
          tags: ["Spring Boot", "Architecture", "Teaching"],
          answers: 5,
          upvotes: 17,
          views: 144,
          status: "Answered" as const,
        },
        {
          title: "Best way to explain API authentication flow in class?",
          description:
            "Looking for a simple sequence that helps students understand tokens, sessions, and backend verification.",
          tags: ["API", "Authentication", "Classroom"],
          answers: 7,
          upvotes: 22,
          views: 201,
          status: "Instructor Verified" as const,
        },
      ],
      savedQuestions: [
        {
          title: "How to simplify SQL normalization examples for beginners?",
          tags: ["Database", "Normalization", "Teaching"],
          answers: 8,
          savedDate: "June 2, 2026",
        },
        {
          title: "Clean project structure for beginner Next.js apps",
          tags: ["Next.js", "Structure", "Frontend"],
          answers: 6,
          savedDate: "June 4, 2026",
        },
      ],
      registeredEvents: [
        {
          title: "Mini Full-Stack Hackathon",
          date: "June 21, 2026",
          type: "Hackathon" as const,
          status: "Joined" as const,
          organizer: "Cortex Community Lab",
        },
        {
          title: "API Design Workshop",
          date: "June 24, 2026",
          type: "Workshop" as const,
          status: "Upcoming" as const,
          organizer: "Instructor Development Circle",
        },
      ],
    };
  }

  if (role === "Admin") {
    return {
      activities: [
        {
          title: "Reviewed moderation queue",
          description:
            "Cleared recent reports and updated moderation notes for flagged discussions.",
          time: "30 minutes ago",
        },
        {
          title: "Published category maintenance update",
          description:
            "Organized content taxonomy and refined labels for challenge and lesson categories.",
          time: "Yesterday",
        },
      ],
      questions: [],
      savedQuestions: [],
      registeredEvents: [],
    };
  }

  return {
    activities: [
      {
        title: "Asked a question about JWT authentication",
        description:
          "Requested a clearer explanation of token flow between Next.js and Spring Boot.",
        time: "2 hours ago",
      },
      {
        title: "Saved a Spring Boot service structure question",
        description:
          "Bookmarked a service-layer architecture discussion to review before the next class.",
        time: "Yesterday",
      },
      {
        title: "Joined Database Q&A Session",
        description:
          "Registered for the upcoming mentor-led session focused on schema design and SQL practice.",
        time: "3 days ago",
      },
      {
        title: "Completed SQL Join Practice",
        description:
          "Finished a challenge set covering inner joins, left joins, and filtering strategies.",
        time: "4 days ago",
      },
    ],
    questions: [
      {
        title: "Why does database normalization reduce update anomalies?",
        description:
          "I understand the theory, but I need a practical explanation of how normalization helps avoid duplicate update issues in real systems.",
        tags: ["Database", "Normalization", "SQL"],
        answers: 6,
        upvotes: 14,
        views: 128,
        status: "Answered" as const,
      },
      {
        title: "How does JWT authentication work with Next.js and Spring Boot?",
        description:
          "Looking for a clear flow of token creation, storage, and validation between a Next.js frontend and Spring Boot backend.",
        tags: ["Next.js", "Spring Boot", "JWT"],
        answers: 9,
        upvotes: 21,
        views: 203,
        status: "Instructor Verified" as const,
      },
      {
        title: "What is the difference between router and switch?",
        description:
          "I keep seeing these terms in networking classes and frontend discussions. I want the context and key differences clearly separated.",
        tags: ["Networking", "Concepts", "Routing"],
        answers: 3,
        upvotes: 8,
        views: 76,
        status: "Open" as const,
      },
    ],
    savedQuestions: [
      {
        title: "How to design ERD for inventory system?",
        tags: ["Database", "ERD", "System Design"],
        answers: 7,
        savedDate: "May 28, 2026",
      },
      {
        title: "Best way to structure Spring Boot services?",
        tags: ["Spring Boot", "Architecture", "Java"],
        answers: 11,
        savedDate: "June 1, 2026",
      },
      {
        title: "How does Docker help full-stack deployment?",
        tags: ["Docker", "Deployment", "DevOps"],
        answers: 5,
        savedDate: "June 3, 2026",
      },
    ],
    registeredEvents: [
      {
        title: "Database Q&A Session",
        date: "Friday, 7 PM",
        type: "Q&A Session" as const,
        status: "Joined" as const,
        organizer: "Cortex Instructor Team",
      },
      {
        title: "Mini Full-Stack Hackathon",
        date: "June 21, 2026",
        type: "Hackathon" as const,
        status: "Joined" as const,
        organizer: "Cortex Community Lab",
      },
      {
        title: "Spring Boot API Workshop",
        date: "June 28, 2026",
        type: "Workshop" as const,
        status: "Upcoming" as const,
        organizer: "Backend Learning Circle",
      },
    ],
  };
}

export default async function ProfilePage() {
  const session = await auth();
  const currentUser = getCurrentMockUser(session);
  const roleLabel = formatRole(currentUser.role);
  const achievements = getMockAchievementsByUserId(currentUser.id);
  const roleContent = getRoleProfileContent(roleLabel);

  const profileData: ProfileData = {
    userId: currentUser.id,
    user: {
      name: currentUser.fullName,
      username: currentUser.username,
      email: currentUser.email,
      role: roleLabel,
      title: currentUser.title,
      bio: currentUser.bio,
      topics: currentUser.skills,
      profileImagePath: currentUser.profileImageUrl || undefined,
      major: currentUser.major,
      year: currentUser.year,
      university: currentUser.university,
      department: currentUser.department,
      location: currentUser.location,
      focus: currentUser.learningFocus,
      joined: "June 2026",
      learningGoal: currentUser.careerGoal,
      socialLinks: currentUser.socialLinks,
    },
    stats: [
      { label: "Questions Asked", value: String(currentUser.stats.questionsAsked) },
      { label: "Answers Given", value: String(currentUser.stats.answersGiven) },
      { label: "Reputation", value: String(currentUser.stats.reputation) },
      { label: "Badges Earned", value: String(currentUser.stats.badgesEarned) },
    ],
    activities: roleContent.activities,
    achievements,
    topTopics: currentUser.skills.slice(0, 4),
    learningProgress: [
      {
        label: currentUser.role === "student" ? "Video Lessons watched" : "Challenges completed",
        value: currentUser.role === "student" ? "8" : String(currentUser.stats.challengesCompleted),
      },
      { label: "Challenges completed", value: String(currentUser.stats.challengesCompleted) },
      { label: "Events joined", value: String(currentUser.stats.eventsJoined) },
    ],
    questions: roleContent.questions,
    savedQuestions: roleContent.savedQuestions,
    registeredEvents: roleContent.registeredEvents,
  };

  return (
    <div className="relative w-full max-w-none space-y-5 overflow-hidden">
      <div className="pointer-events-none absolute -left-16 top-4 h-72 w-72 rounded-full bg-[#6FA8DC]/18 blur-3xl" />
      <div className="pointer-events-none absolute right-20 top-[18rem] h-28 w-28 rounded-full bg-[#F58220]/12 blur-3xl" />
      <div className="pointer-events-none absolute right-6 top-24 hidden lg:block">
        <DotPattern className="opacity-45" />
      </div>
      <div className="pointer-events-none absolute -left-24 top-36 h-52 w-44 rounded-[36px] bg-[#EAF3FF]" />

      {/* TODO: Replace mock profile data with Spring Boot API later. */}
      {/* TODO: Connect profile image, social links, and profile details to Spring Boot API later. */}
      {/* Future GET /api/users/me should return: { id, fullName, username, email, role, profileImageUrl, bio, university, major, year, department, location, learningFocus, careerGoal, skills, socialLinks, stats } */}

      <div className="relative z-10 space-y-5 cortex-enter">
        <ProfileHeader user={profileData.user} />
        <ProfileStats stats={profileData.stats} userId={profileData.userId} />
        <ProfileTabs data={profileData} />
      </div>
    </div>
  );
}
