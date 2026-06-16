import type { ProfileAchievement } from "@/components/profile/types";

export const mockAchievements: ProfileAchievement[] = [
  {
    id: "javascript-array-mastery",
    userId: "student-1",
    title: "JavaScript Array Mastery",
    type: "Coding Challenge",
    issuedBy: "Cortex Community",
    issuedDate: "May 2, 2026",
    status: "Completed",
    recipientName: "Pheng Mengheak",
    recipientRole: "Student",
    certificateId: "CC-JS-2026-0502",
    description:
      "For successfully completing JavaScript Array Mastery and demonstrating strong learning progress in Cortex Community.",
    certificateAvailable: true,
  },
  {
    id: "mini-full-stack-hackathon",
    userId: "student-1",
    title: "Mini Full-Stack Hackathon",
    type: "Hackathon",
    issuedBy: "Instructor Dara",
    issuedDate: "May 12, 2026",
    status: "Completed",
    recipientName: "Pheng Mengheak",
    recipientRole: "Student",
    certificateId: "CC-HACK-2026-0512",
    description:
      "For successfully completing Mini Full-Stack Hackathon and demonstrating strong learning progress in Cortex Community.",
    certificateAvailable: true,
  },
  {
    id: "sql-join-practice",
    userId: "student-1",
    title: "SQL Join Practice",
    type: "Coding Challenge",
    issuedBy: "Cortex Community",
    issuedDate: "May 20, 2026",
    status: "Completed",
    recipientName: "Pheng Mengheak",
    recipientRole: "Student",
    certificateId: "CC-SQL-2026-0520",
    description:
      "For successfully completing SQL Join Practice and demonstrating strong learning progress in Cortex Community.",
    certificateAvailable: true,
  },
  {
    id: "database-q-and-a-contributor",
    userId: "student-1",
    title: "Database Q&A Contributor",
    type: "Badge",
    issuedBy: "Cortex Community",
    issuedDate: "June 1, 2026",
    status: "Earned",
    recipientName: "Pheng Mengheak",
    recipientRole: "Student",
    certificateId: "CC-BADGE-2026-0601",
    description:
      "For contributing consistently to database discussions and helping the Cortex Community learning circle.",
    certificateAvailable: false,
  },
  {
    id: "verified-instructor",
    userId: "instructor-1",
    title: "Verified Instructor",
    type: "Badge",
    issuedBy: "Cortex Community",
    issuedDate: "May 18, 2026",
    status: "Earned",
    recipientName: "Dara Instructor",
    recipientRole: "Instructor",
    certificateId: "CC-INST-2026-0518",
    description:
      "For consistently guiding students and maintaining verified teaching participation in Cortex Community.",
    certificateAvailable: false,
  },
  {
    id: "top-mentor",
    userId: "instructor-1",
    title: "Top Mentor",
    type: "Badge",
    issuedBy: "Cortex Community",
    issuedDate: "June 3, 2026",
    status: "Earned",
    recipientName: "Dara Instructor",
    recipientRole: "Instructor",
    certificateId: "CC-MENTOR-2026-0603",
    description:
      "For providing high-quality answers and mentorship across programming, databases, and system design topics.",
    certificateAvailable: false,
  },
];

export function getMockAchievementById(id: string) {
  return mockAchievements.find((achievement) => achievement.id === id) ?? null;
}

export function getMockAchievementsByUserId(userId: string) {
  return mockAchievements.filter((achievement) => achievement.userId === userId);
}
