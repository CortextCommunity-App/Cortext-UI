import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { QuestionEditRoute } from "@/components/questions/QuestionEditRoute";

type QuestionEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function QuestionEditPage({
  params,
}: QuestionEditPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token =
    cookieStore.get("cortex_access_token")?.value ||
    cookieStore.get("cortex_auth")?.value;
  const session = await auth();

  if (!token && !session?.user) {
    redirect("/login");
  }

  return <QuestionEditRoute questionId={id} />;
}

