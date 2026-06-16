import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentMockUser } from "@/lib/mock-users";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const currentUser = getCurrentMockUser(session);

  return (
    <AppShell
      role={session.user.role}
      userId={currentUser.id}
      userName={currentUser.fullName}
      userImageUrl={currentUser.profileImageUrl || undefined}
      userTitle={currentUser.title}
    >
      {children}
    </AppShell>
  );
}
