import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentMockUser } from "@/lib/mock-users";
import type { UserRole } from "@/types/auth";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("cortex_access_token")?.value ||
    cookieStore.get("cortex_auth")?.value;
  const session = await auth();

  if (!token && !session?.user) {
    redirect("/login");
  }

  const currentUser = getCurrentMockUser(session);
  const userRole: UserRole =
    session?.user?.role || (currentUser.role as UserRole) || "student";

  return (
    <AppShell
      role={userRole}
      userId={session?.user?.id || currentUser.id}
      userName={session?.user?.name || currentUser.fullName}
      userImageUrl={session?.user?.image || currentUser.profileImageUrl || undefined}
      userTitle={session?.user?.title || currentUser.title}
    >
      {children}
    </AppShell>
  );
}
