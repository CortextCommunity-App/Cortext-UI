import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/auth";

import { profileService } from "@/services/profile.service";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get("cortex_access_token")?.value;
  const session = await auth();

  if (!token && !session?.user) {
    redirect("/login");
  }

  let liveAvatarUrl: string | undefined = undefined;
  let liveFullName: string | undefined = undefined;

  if (token) {
    try {
      const profile = await profileService.getMyProfile();
      if (profile?.avatarUrl) {
        liveAvatarUrl = profile.avatarUrl;
      }
      if (profile?.fullName) {
        liveFullName = profile.fullName;
      }
    } catch {
      // Non-blocking fallback if backend is momentarily unreachable
    }
  }

  const userRole: UserRole =
    session?.user?.role || "student";

  return (
    <AppShell
      role={userRole}
      userId={session?.user?.id || undefined}
      userName={liveFullName || session?.user?.name || "Community Member"}
      userImageUrl={
        liveAvatarUrl ||
        session?.user?.image ||
        undefined
      }
      userTitle={session?.user?.title || undefined}
    >
      {children}
    </AppShell>
  );
}
