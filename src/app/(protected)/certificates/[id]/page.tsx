import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarBlank, Trophy } from "@phosphor-icons/react/dist/ssr";
import { auth } from "@/auth";
import { CertificatePreview } from "@/components/certificates/CertificatePreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMockAchievementById } from "@/lib/mock-achievements";
import { defaultMockUser, getCurrentMockUser, getMockUserById } from "@/lib/mock-users";

type CertificatePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CertificatePage({ params }: CertificatePageProps) {
  const { id } = await params;
  const session = await auth();
  const achievement = getMockAchievementById(id);

  if (!achievement || !achievement.certificateAvailable) {
    notFound();
  }

  const achievementRecipient = getMockUserById(achievement.userId) ?? defaultMockUser;
  const currentUser = getCurrentMockUser(session);
  const recipient = currentUser.id === achievement.userId ? currentUser : achievementRecipient;

  const recipientRole = recipient.role.charAt(0).toUpperCase() + recipient.role.slice(1);
  const recipientInitials = recipient.fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full max-w-none space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
        >
          <Link href="/profile">
            <ArrowLeft size={18} />
            <span>Back to Profile</span>
          </Link>
        </Button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <CertificatePreview achievement={achievement} recipient={recipient} />

        <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
            <CardTitle className="text-lg font-semibold text-[#082B63]">
              Achievement Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-6 py-5">
            <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4">
              <div className="flex items-center gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#0B3F8C] text-white shadow-sm">
                  {recipient.profileImageUrl ? (
                    <Image
                      src={recipient.profileImageUrl}
                      alt={recipient.fullName}
                      width={64}
                      height={64}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-bold">{recipientInitials}</span>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/58">
                    Recipient
                  </p>
                  <p className="mt-2 text-lg font-semibold text-[#082B63]">
                    {recipient.fullName}
                  </p>
                  <p className="mt-1 text-sm text-[#1F2937]/65">{recipientRole}</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-[#E9EEF5] bg-white px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/58">
                Achievement
              </p>
              <p className="mt-2 text-lg font-semibold text-[#082B63]">
                {achievement.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#1F2937]/70">
                {achievement.description}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/58">
                  Issued By
                </p>
                <p className="mt-2 text-base font-semibold text-[#082B63]">
                  {achievement.issuedBy}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/58">
                  Certificate ID
                </p>
                <p className="mt-2 text-base font-semibold text-[#082B63]">
                  {achievement.certificateId}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/58">
                Verification
              </p>
              <div className="mt-3 space-y-3 text-sm text-[#1F2937]/70">
                <p className="inline-flex items-center gap-2">
                  <Trophy size={16} />
                  Status: {achievement.status}
                </p>
                <p className="inline-flex items-center gap-2">
                  <CalendarBlank size={16} />
                  Issued on {achievement.issuedDate}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
