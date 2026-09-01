import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { profileService } from "@/services/profile.service";

export default async function AdminLayout({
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

  let role = session?.user?.role;

  if (!role && token) {
    try {
      const profile = await profileService.getMyProfile();
      const rawRole = String(profile?.role || "").toLowerCase();
      role =
        rawRole === "admin" || rawRole === "instructor" || rawRole === "student"
          ? rawRole
          : undefined;
    } catch {
      role = undefined;
    }
  }

  if (role !== "admin") {
    redirect("/questions");
  }

  return children;
}
