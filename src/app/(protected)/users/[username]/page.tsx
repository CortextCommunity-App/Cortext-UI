import { auth } from "@/auth";
import {
  PublicUserNotFound,
  PublicUserProfilePage,
} from "@/components/users/PublicUserProfilePage";
import { getCurrentMockUser } from "@/lib/mock-users";
import { getMockUserByUsername } from "@/lib/users";

type PublicUserRouteProps = {
  params: Promise<{
    username: string;
  }>;
};

export default async function PublicUserRoute({ params }: PublicUserRouteProps) {
  const session = await auth();
  const currentUser = getCurrentMockUser(session);
  const { username } = await params;
  const publicUser = getMockUserByUsername(username);

  if (!publicUser) {
    return <PublicUserNotFound username={username} />;
  }

  return (
    <PublicUserProfilePage
      currentUser={{
        id: currentUser.id,
        fullName: currentUser.fullName,
        role: currentUser.role,
      }}
      publicUser={publicUser}
    />
  );
}

