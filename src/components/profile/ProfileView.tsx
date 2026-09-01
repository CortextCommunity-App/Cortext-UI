"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import type { ProfileData } from "@/components/profile/types";
import { profileService, type UserProfile } from "@/services/profile.service";

function formatRole(role: string) {
  if (!role) return "Student";
  const cleaned = role.replace(/^ROLE_/i, "");
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

export function ProfileView({ initialData }: { initialData: ProfileData }) {
  const authUser = useAuthStore((state) => state.user);
  const [data, setData] = useState<ProfileData>(initialData);
  const [isEditing, setIsEditing] = useState(false);

  const handleProfileUpdated = (updated: UserProfile) => {
    setData((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        name: updated.fullName,
        username: updated.username,
        bio: updated.bio || "",
        university: updated.university || "",
        location: updated.location || "",
        profileImagePath: updated.avatarUrl || prev.user.profileImagePath,
        topics: updated.skills || prev.user.topics,
        socialLinks: {
          ...prev.user.socialLinks,
          portfolio: updated.portfolioUrl || prev.user.socialLinks?.portfolio,
        },
      },
      topTopics: updated.skills || prev.topTopics,
    }));
  };

  useEffect(() => {
    async function loadFreshProfile() {
      try {
        const fresh = await profileService.getMyProfile();
        if (fresh && fresh.fullName) {
          handleProfileUpdated(fresh);
        }
      } catch {
        // Fallback to initialData
      }
    }
    loadFreshProfile();
  }, []);

  const displayUser = authUser
    ? {
        ...data.user,
        name:
          `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() ||
          authUser.username ||
          data.user.name,
        username: authUser.username || data.user.username,
        email: authUser.email || data.user.email,
        role: formatRole(authUser.role) as ProfileData["user"]["role"],
        profileImagePath: authUser.avatar || authUser.profileImageUrl || data.user.profileImagePath,
      }
    : data.user;

  const currentProfileData: ProfileData = {
    ...data,
    userId: authUser?.id || data.userId,
    user: displayUser,
  };

  const reputation = Number(
    data.stats.find((s) => s.label === "Reputation")?.value || 0
  );
  const questionsAsked = Number(
    data.stats.find((s) => s.label === "Questions Asked")?.value || 0
  );
  const answersGiven = Number(
    data.stats.find((s) => s.label === "Answers Given")?.value || 0
  );
  const badgesEarned = Number(
    data.stats.find((s) => s.label === "Badges Earned")?.value || 0
  );

  const userProfileForModal: UserProfile = {
    id: currentProfileData.userId,
    email: currentProfileData.user.email,
    username: currentProfileData.user.username,
    fullName: currentProfileData.user.name,
    bio: currentProfileData.user.bio,
    avatarUrl: currentProfileData.user.profileImagePath,
    university: currentProfileData.user.university,
    department: currentProfileData.user.department,
    location: currentProfileData.user.location,
    portfolioUrl: currentProfileData.user.socialLinks?.portfolio,
    skills: currentProfileData.user.topics,
    role: (currentProfileData.user.role.toUpperCase() as "STUDENT" | "INSTRUCTOR" | "ADMIN") || "STUDENT",
    reputationPoints: reputation,
    questionsCount: questionsAsked,
    answersCount: answersGiven,
    badgesCount: badgesEarned,
  };

  return (
    <div className="relative w-full max-w-none space-y-6">
      <div className="relative z-10 space-y-6">
        <ProfileHeader
          user={currentProfileData.user}
          stats={{
            reputation,
            questionsAsked,
            answersGiven,
            badgesEarned,
          }}
          onEditProfile={() => setIsEditing(true)}
        />
        <ProfileTabs data={currentProfileData} />
      </div>

      <EditProfileModal
        open={isEditing}
        onOpenChange={setIsEditing}
        profile={userProfileForModal}
        onProfileUpdated={handleProfileUpdated}
      />
    </div>
  );
}

export default ProfileView;
