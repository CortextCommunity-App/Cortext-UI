import { auth } from "@/auth";
import { AccountSettingsWorkspace } from "@/components/settings/AccountSettingsWorkspace";
import { getCurrentMockUser } from "@/lib/mock-users";

export default async function SettingsPage() {
  const session = await auth();
  const currentUser = getCurrentMockUser(session);

  return (
    <div className="relative w-full max-w-none space-y-6">
      {/* TODO: Connect settings changes to Spring Boot PUT /api/v1/users/me and PUT /api/v1/auth/password later */}
      <AccountSettingsWorkspace initialUser={currentUser} />
    </div>
  );
}
