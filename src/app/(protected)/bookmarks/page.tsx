import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { BookmarksClient } from "@/components/bookmarks/BookmarksClient";

export default async function BookmarksPage() {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("cortex_access_token")?.value ||
    cookieStore.get("cortex_auth")?.value;
  const session = await auth();
  if (!token && !session?.user) {
    redirect("/login");
  }

  return <BookmarksClient />;
}
