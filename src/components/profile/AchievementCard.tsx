import Link from "next/link";
import {
  CalendarBlank,
  Certificate,
  Code,
  DownloadSimple,
  Eye,
  Medal,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ProfileAchievement } from "./types";

type AchievementCardProps = {
  achievement: ProfileAchievement;
};

const typeStyles: Record<ProfileAchievement["type"], string> = {
  "Coding Challenge": "bg-[#EAF3FF] text-[#0B3F8C]",
  Hackathon: "bg-[#FFF4E8] text-[#F58220]",
  Workshop: "bg-[#EEF6FF] text-[#1E73BE]",
  Badge: "bg-[#FFF7F0] text-[#9A4F08]",
};

const statusStyles: Record<ProfileAchievement["status"], string> = {
  Completed: "bg-[#E8F7EE] text-[#177245]",
  Earned: "bg-[#FFF7F0] text-[#9A4F08]",
};

function getAchievementIcon(type: ProfileAchievement["type"]) {
  switch (type) {
    case "Hackathon":
      return <UsersThree size={22} weight="duotone" />;
    case "Workshop":
      return <Certificate size={22} weight="duotone" />;
    case "Badge":
      return <Medal size={22} weight="duotone" />;
    case "Coding Challenge":
    default:
      return <Code size={22} weight="duotone" />;
  }
}

export function AchievementCard({ achievement }: AchievementCardProps) {
  const icon = getAchievementIcon(achievement.type);

  return (
    <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <CardContent className="space-y-4 px-5 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#0B3F8C]">
              {icon}
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge className={`rounded-full px-3 py-1 text-xs font-semibold ${typeStyles[achievement.type]}`}>
                  {achievement.type}
                </Badge>
                <Badge className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[achievement.status]}`}>
                  {achievement.status}
                </Badge>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-[#082B63]">
                  {achievement.title}
                </h3>
                <p className="max-w-2xl text-sm leading-6 text-[#1F2937]/70">
                  {achievement.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#1F2937]/65">
                <span className="inline-flex items-center gap-2">
                  <Trophy size={16} />
                  Issued by {achievement.issuedBy}
                </span>
                <span className="inline-flex items-center gap-2">
                  <CalendarBlank size={16} />
                  {achievement.issuedDate}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Certificate size={16} />
                  {achievement.certificateId}
                </span>
              </div>
            </div>
          </div>

          {achievement.certificateAvailable ? (
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Button
                asChild
                className="h-10 rounded-xl bg-[#0B3F8C] px-4 !text-white hover:bg-[#082B63] hover:!text-white [&_svg]:text-white"
              >
                <Link href={`/certificates/${achievement.id}`}>
                  <Eye size={18} />
                  <span>View Certificate</span>
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-10 rounded-xl border border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/70"
              >
                <Link href={`/certificates/${achievement.id}?download=1`}>
                  <DownloadSimple size={18} />
                  <span>Download PDF</span>
                </Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#1F2937]/65">
              No certificate file for this badge yet.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
