import { auth } from "@/auth";
import { QuestionDetailRoute } from "@/components/questions/QuestionDetailRoute";
import { getCurrentMockUser } from "@/lib/mock-users";
import { getMockQuestionById } from "@/lib/mock-questions";

type QuestionDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function QuestionDetailPage({
  params,
}: QuestionDetailPageProps) {
  const { id } = await params;
  const question = getMockQuestionById(id);

  const session = await auth();
  const currentUser = getCurrentMockUser(session);

  return (
    <QuestionDetailRoute
      questionId={id}
      initialQuestion={question}
      currentUser={{
        id: currentUser.id,
        fullName: currentUser.fullName,
        role: currentUser.role,
        profileImageUrl: currentUser.profileImageUrl,
      }}
    />
  );
}
