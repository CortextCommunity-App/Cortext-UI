import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AskQuestionForm } from "@/components/questions/AskQuestionForm";

export default async function AskQuestionPage() {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("cortex_access_token")?.value ||
    cookieStore.get("cortex_auth")?.value;
  const session = await auth();

  if (!token && !session?.user) {
    redirect("/login");
  }

  return <AskQuestionForm />;
}

