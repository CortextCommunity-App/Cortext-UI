import { auth } from "@/auth";
import {
  PublicUserNotFound,
  PublicUserProfilePage,
} from "@/components/users/PublicUserProfilePage";
import { profileService } from "@/services/profile.service";

type PublicUserRouteProps = {
  params: Promise<{
    username: string;
  }>;
};

export default async function PublicUserRoute({ params }: PublicUserRouteProps) {
  const session = await auth();
  const { username } = await params;
  const currentSessionUser = session?.user;
  if (!currentSessionUser?.id) {
    return <PublicUserNotFound username={username} />;
  }

  const matches = await profileService.searchProfiles(username);
  const rawUser = matches.find((item) => item.username?.toLowerCase() === username.toLowerCase());
  if (!rawUser) {
    return <PublicUserNotFound username={username} />;
  }

  const publicUser = {
    id: String(rawUser.userId || rawUser.id || ""),
    email: rawUser.email || "",
    username: rawUser.username || username,
    fullName: rawUser.fullName || rawUser.name || rawUser.username || username,
    role: (String(rawUser.role || "STUDENT").replace(/^ROLE_/i, "").toUpperCase() as "STUDENT" | "INSTRUCTOR" | "ADMIN"),
    avatarUrl: rawUser.avatarUrl,
    profileImageUrl: rawUser.profileImageUrl || rawUser.avatarUrl,
    department: rawUser.department,
    reputationPoints: rawUser.reputationScore ?? rawUser.reputation ?? rawUser.points ?? 0,
    questionsCount: rawUser.questionsCount ?? 0,
    answersCount: rawUser.answersCount ?? 0,
    badgesCount: rawUser.badgesCount ?? 0,
    skills: Array.isArray(rawUser.techStack) ? rawUser.techStack : [],
    topics: Array.isArray(rawUser.techStack) ? rawUser.techStack : [],
  };

  if (!publicUser) {
    return <PublicUserNotFound username={username} />;
  }

  return (
    <PublicUserProfilePage
      currentUser={{
        id: String(currentSessionUser.id),
        fullName: currentSessionUser.name || currentSessionUser.email || "Current user",
        role: String(currentSessionUser.role || "STUDENT"),
      }}
      publicUser={publicUser}
    />
  );
}
