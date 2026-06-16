import { auth } from "@/auth";
import { QuestionEditRoute } from "@/components/questions/QuestionEditRoute";
import { getCurrentMockUser } from "@/lib/mock-users";
import { getMockQuestionById } from "@/lib/mock-questions";

type QuestionEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function QuestionEditPage({
  params,
}: QuestionEditPageProps) {
  const { id } = await params;
  const question = getMockQuestionById(id);
  const session = await auth();
  const currentUser = getCurrentMockUser(session);

  return (
    <QuestionEditRoute
      questionId={id}
      initialQuestion={question}
      currentUser={{
        fullName: currentUser.fullName,
        role: currentUser.role,
        profileImageUrl: currentUser.profileImageUrl,
      }}
    />
  );
}
