import { auth } from "@/auth";
import { AccountSettingsWorkspace } from "@/components/settings/AccountSettingsWorkspace";
import { profileService, type UserProfile } from "@/services/profile.service";

export default async function SettingsPage() {
  const session = await auth();

  let profile: UserProfile | null = null;
  try {
    profile = await profileService.getMyProfile();
  } catch {
    profile = null;
  }

  return (
    <div className="relative w-full max-w-none space-y-6">
      <AccountSettingsWorkspace
        initialProfile={profile}
        sessionUser={
          session?.user
            ? {
                id: session.user.id || undefined,
                name: session.user.name,
                email: session.user.email,
                image: session.user.image,
                role: session.user.role,
              }
            : undefined
        }
      />
    </div>
  );
}
