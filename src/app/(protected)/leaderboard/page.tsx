import { auth } from "@/auth";
import { LeaderboardPage } from "@/components/leaderboard/LeaderboardPage";
import { getCurrentMockUser } from "@/lib/mock-users";

export default async function LeaderboardRoute() {
  const session = await auth();
  const currentUser = getCurrentMockUser(session);

  return <LeaderboardPage currentUser={currentUser} />;
}
