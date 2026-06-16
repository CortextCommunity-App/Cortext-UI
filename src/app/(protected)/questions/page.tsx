import { auth } from "@/auth";
import { QuestionsFeed } from "@/components/questions/QuestionsFeed";
import { getCurrentMockUser } from "@/lib/mock-users";

export default async function QuestionsPage() {
  const session = await auth();
  const currentUser = getCurrentMockUser(session);

  return (
    <QuestionsFeed
      currentUser={{
        id: currentUser.id,
        fullName: currentUser.fullName,
        role: currentUser.role,
        stats: currentUser.stats,
      }}
    />
  );
}
