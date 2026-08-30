import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MessagesWorkspace } from "@/components/messages/MessagesWorkspace";

export default async function MessagesPage() {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("cortex_access_token")?.value ||
    cookieStore.get("cortex_auth")?.value;
  const session = await auth();

  if (!token && !session?.user) {
    redirect("/login?callbackUrl=%2Fmessages");
  }

  const currentUser = {
    id: session?.user?.id || "user-1",
    fullName: session?.user?.name || "Community Member",
    role: (session?.user?.role as "student" | "instructor" | "admin") || "student",
    profileImageUrl: session?.user?.image || undefined,
    title: session?.user?.title || "Community Member",
  };

  return (
    <div className="h-[calc(100dvh-96px)] min-h-0 overflow-hidden lg:h-[calc(100dvh-112px)]">
      <MessagesWorkspace currentUser={currentUser} />
    </div>
  );
}
