import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MessagesWorkspace } from "@/components/messages/MessagesWorkspace";
import { getCurrentMockUser } from "@/lib/mock-users";

export default async function MessagesPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login?callbackUrl=%2Fmessages");
  }

  const currentUser = getCurrentMockUser(session);

  return (
    <div className="h-[calc(100dvh-96px)] min-h-0 overflow-hidden lg:h-[calc(100dvh-112px)]">
      <MessagesWorkspace
        currentUser={{
          id: currentUser.id,
          fullName: currentUser.fullName,
          role: currentUser.role,
          profileImageUrl: currentUser.profileImageUrl,
          title: currentUser.title,
        }}
      />
    </div>
  );
}
