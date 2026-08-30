import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getCurrentMockUser } from "@/lib/mock-users";

export default async function AdminLayout({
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
  const role = session?.user?.role || currentUser.role;

  if (role !== "admin") {
    redirect("/questions");
  }

  return children;
}
