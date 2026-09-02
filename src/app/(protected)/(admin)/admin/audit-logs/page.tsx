import { redirect } from "next/navigation";

export default function LegacyAuditLogsRoute() {
  redirect("/admin/users");
}
