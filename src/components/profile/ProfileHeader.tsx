import Image from "next/image";
import Link from "next/link";
import {
  At,
  CalendarCheck,
  FacebookLogo,
  GithubLogo,
  GraduationCap,
  Link as LinkIcon,
  LinkedinLogo,
  MapPin,
  PencilSimple,
  ShareNetwork,
  TelegramLogo,
  UserCircle,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { DotPattern } from "@/components/landing/DotPattern";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { ProfileUser } from "./types";

type ProfileHeaderProps = {
  user: ProfileUser;
};

const techHighlights = [
  { label: "Next.js", icon: "/next.svg" },
  { label: "Spring Boot", icon: "/spring.svg" },
  { label: "Docker", icon: "/docker.svg" },
] as const;

const socialLinks = [
  { key: "linkedin", label: "LinkedIn", icon: LinkedinLogo },
  { key: "github", label: "GitHub", icon: GithubLogo },
  { key: "telegram", label: "Telegram", icon: TelegramLogo },
  { key: "facebook", label: "Facebook", icon: FacebookLogo },
] as const;

const metaItems = [
  { icon: GraduationCap, getValue: (user: ProfileUser) => user.major || user.department },
  { icon: MapPin, getValue: (user: ProfileUser) => user.location },
  { icon: UsersThree, getValue: (user: ProfileUser) => user.university },
  { icon: CalendarCheck, getValue: (user: ProfileUser) => `Joined ${user.joined}` },
] as const;

export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <Card className="overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 sm:rounded-3xl">
      <div className="relative h-40 overflow-hidden bg-gradient-to-r from-[#082B63] via-[#0B3F8C] to-[#1E73BE] sm:h-48">
        <div className="pointer-events-none absolute left-10 top-6 h-36 w-36 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute right-10 top-10 h-28 w-28 rounded-full bg-[#F58220]/20 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 top-16 h-20 w-48 rounded-full border border-white/14 bg-white/8 blur-sm" />
        <div className="pointer-events-none absolute right-[14%] top-10 h-20 w-28 rounded-[24px] border border-white/14 bg-white/8 rotate-6" />
        <div className="pointer-events-none absolute right-[24%] bottom-8 h-10 w-10 rounded-full bg-[#6FA8DC]/28 blur-sm" />
        <DotPattern className="pointer-events-none absolute left-8 top-7 opacity-55" />
        <DotPattern className="pointer-events-none absolute right-16 bottom-8 opacity-35" />
      </div>

      <CardContent className="relative px-4 pb-5 pt-0 sm:px-6 sm:pb-6">
        <div className="-mt-16">
          <div className="grid gap-6 xl:grid-cols-[minmax(280px,320px)_minmax(0,1fr)_auto] xl:items-start">
            <div className="relative z-10 mx-auto w-full max-w-[320px] xl:mx-0">
              <div className="relative overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white p-4 shadow-xl ring-1 ring-[#D7E6FB] sm:rounded-3xl sm:p-6">
                <div className="pointer-events-none absolute left-4 top-4 h-20 w-20 rounded-full bg-[#6FA8DC]/12 blur-2xl" />
                <div className="pointer-events-none absolute right-4 top-4 h-14 w-14 rounded-[18px] bg-[#F58220]/10 rotate-6" />

                <div className="relative space-y-4 text-center">
                  <UserAvatar
                    name={user.name}
                    imageUrl={user.profileImagePath}
                    size="lg"
                    className="mx-auto h-[100px] w-[100px] rounded-full border-[5px] border-white bg-white shadow-xl ring-1 ring-[#D7E6FB] sm:h-[104px] sm:w-[104px]"
                    fallbackClassName="text-[1.7rem] font-bold text-white sm:text-[1.9rem]"
                  />

                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2">
                      <Badge className="rounded-full border-0 bg-[#EAF3FF] px-3 py-1 text-xs font-semibold text-[#0B3F8C]">
                        {user.role}
                      </Badge>
                      <Badge className="rounded-full border-0 bg-[#FFF4E8] px-3 py-1 text-xs font-semibold text-[#F58220]">
                        Active learner
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                      Joined {user.joined}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                          Role
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#082B63]">
                          {user.role}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                          Focus
                        </p>
                        <p className="mt-1 line-clamp-2 text-sm font-semibold text-[#082B63]">
                          {user.focus}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 space-y-4 pt-5 xl:pt-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="rounded-full border-0 bg-[#EAF3FF] px-3 py-1 text-xs font-semibold text-[#0B3F8C]">
                    Cortex Profile
                  </Badge>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                    Community member
                  </span>
                </div>
                <h1 className="break-words text-2xl font-bold tracking-tight text-[#082B63] sm:text-3xl md:text-[2rem]">
                  {user.name}
                </h1>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/70">
                  {user.title}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-sm text-[#1F2937]/68">
                  <span className="inline-flex min-w-0 items-center gap-2 break-all rounded-full border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5">
                    <At size={14} className="text-[#0B3F8C]" />
                    {user.email}
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-2 break-words rounded-full border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5">
                    <UserCircle size={14} className="text-[#0B3F8C]" />
                    @{user.username}
                  </span>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {metaItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.getValue(user)}
                      className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#0B3F8C] shadow-sm">
                        <Icon size={18} weight="fill" />
                      </div>
                      <p className="min-w-0 break-words text-sm font-medium leading-6 text-[#1F2937]/76">
                        {item.getValue(user)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <p className="max-w-2xl text-sm leading-7 text-[#1F2937]/78">{user.bio}</p>

              <div className="rounded-3xl border border-[#D7E6FB] bg-[linear-gradient(135deg,#EAF3FF_0%,#FFFFFF_100%)] px-4 py-4 shadow-sm">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                      Current Stack
                    </p>
                    <p className="mt-1 text-sm text-[#1F2937]/68">
                      {user.focus}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {techHighlights.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center gap-2 rounded-xl border border-[#E9EEF5] bg-white px-3 py-2 shadow-sm"
                      >
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={16}
                          height={16}
                          className="h-4 w-4 object-contain"
                        />
                        <span className="text-xs font-semibold text-[#082B63]">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {user.topics.slice(0, 4).map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#082B63] shadow-sm"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {socialLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Button
                      key={item.key}
                      asChild
                      variant="outline"
                      className="h-10 rounded-xl border-[#E9EEF5] bg-white px-3 text-[#082B63] hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C]"
                    >
                      <Link href={user.socialLinks[item.key]}>
                        <Icon size={18} />
                        <span className="hidden sm:inline">{item.label}</span>
                        <span className="sr-only sm:hidden">{item.label}</span>
                      </Link>
                    </Button>
                  );
                })}
                <Button
                  asChild
                  variant="outline"
                  className="h-10 rounded-xl border-[#E9EEF5] bg-white px-3 text-[#082B63] hover:bg-[#E9EEF5]/60 hover:text-[#0B3F8C]"
                >
                  <Link href={user.socialLinks.portfolio}>
                    <LinkIcon size={18} />
                    <span className="hidden sm:inline">Profile Link</span>
                    <span className="sr-only sm:hidden">Profile Link</span>
                  </Link>
                </Button>
              </div>
            </div>

            <div className="flex min-w-0 shrink-0 flex-wrap gap-3 pt-0 xl:justify-end xl:pt-6">
              <div className="w-full rounded-2xl border border-[#E9EEF5] bg-white p-4 shadow-sm sm:rounded-3xl xl:w-auto">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                  Profile Actions
                </p>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row xl:flex-col">
                  <Button className="h-11 rounded-xl bg-[#0B3F8C] px-5 text-white shadow-sm hover:bg-[#082B63]">
                    <PencilSimple size={18} />
                    <span>Edit Profile</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 rounded-xl border-[#E9EEF5] bg-white px-5 text-[#082B63] hover:bg-[#E9EEF5]/60"
                  >
                    <ShareNetwork size={18} />
                    <span>Share Profile</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
