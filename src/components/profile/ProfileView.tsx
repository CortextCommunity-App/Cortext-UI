"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import type { ProfileData } from "@/components/profile/types";

function formatRole(role: string) {
  if (!role) return "Student";
  const cleaned = role.replace(/^ROLE_/i, "");
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

export function ProfileView({ initialData }: { initialData: ProfileData }) {
  const authUser = useAuthStore((state) => state.user);

  const displayUser = authUser
    ? {
        ...initialData.user,
        name:
          `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() ||
          authUser.username ||
          initialData.user.name,
        username: authUser.username || initialData.user.username,
        email: authUser.email || initialData.user.email,
        role: formatRole(authUser.role) as ProfileData["user"]["role"],
      }
    : initialData.user;

  const profileData: ProfileData = {
    ...initialData,
    userId: authUser?.id || initialData.userId,
    user: displayUser,
  };

  const reputation = Number(initialData.stats.find((s) => s.label === "Reputation")?.value || 120);
  const questionsAsked = Number(initialData.stats.find((s) => s.label === "Questions Asked")?.value || 3);
  const answersGiven = Number(initialData.stats.find((s) => s.label === "Answers Given")?.value || 8);
  const badgesEarned = Number(initialData.stats.find((s) => s.label === "Badges Earned")?.value || 4);

  return (
    <div className="relative w-full max-w-none space-y-6">
      <div className="relative z-10 space-y-6">
        <ProfileHeader
          user={profileData.user}
          stats={{
            reputation,
            questionsAsked,
            answersGiven,
            badgesEarned,
          }}
        />
        <ProfileTabs data={profileData} />
      </div>
    </div>
  );
}
