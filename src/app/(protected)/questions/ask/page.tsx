import { auth } from "@/auth";
import { AskQuestionForm } from "@/components/questions/AskQuestionForm";
import { getCurrentMockUser } from "@/lib/mock-users";

export default async function AskQuestionPage() {
  const session = await auth();
  const currentUser = getCurrentMockUser(session);

  return (
    <AskQuestionForm
      currentUser={{
        id: currentUser.id,
        fullName: currentUser.fullName,
        role: currentUser.role,
        profileImageUrl: currentUser.profileImageUrl,
      }}
    />
  );
}
