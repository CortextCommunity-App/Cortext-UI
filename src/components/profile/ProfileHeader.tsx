import Link from "next/link";
import {
  Calendar,
  GraduationCap,
  Link2,
  MapPin,
  Pencil,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { ProfileUser } from "./types";

type ProfileHeaderProps = {
  user: ProfileUser;
  stats?: {
    reputation: number;
    questionsAsked: number;
    answersGiven: number;
    badgesEarned: number;
  };
};

export function ProfileHeader({ user, stats }: ProfileHeaderProps) {
  const currentSkills = user.topics?.length
    ? user.topics
    : ["Spring Boot", "Next.js", "PostgreSQL", "JavaScript", "React"];

  return (
    <div className="w-full">
      {/* Cover Image Banner */}
      <div className="relative h-36 sm:h-48 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/80 to-blue-600">
        <div className="pointer-events-none absolute inset-0 bg-black/10" />
      </div>

      {/* Profile Header Details (Overlapping Avatar) */}
      <div className="px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          {/* Avatar overlapping cover banner */}
          <div className="-mt-12 sm:-mt-14">
            <UserAvatar
              name={user.name}
              imageUrl={user.profileImagePath}
              size="lg"
              className="h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-background bg-background shadow-md"
              fallbackClassName="text-2xl sm:text-3xl font-bold"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 pt-2 sm:pt-0">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl border-border bg-background hover:bg-muted text-xs font-medium h-8"
            >
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-xl text-muted-foreground hover:text-foreground"
              aria-label="Share Profile"
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* User Identity & Role */}
        <div className="mt-3 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {user.name}
            </h1>
            <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-medium">
              {user.role}
            </Badge>
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            {user.title || user.focus}
          </p>
        </div>

        {/* Bio */}
        {user.bio && (
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground/90">
            {user.bio}
          </p>
        )}

        {/* Meta Details Row: Location, University, Joined Date, etc. (No boxes) */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          {user.location && (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground/80" />
              <span>{user.location}</span>
            </div>
          )}
          {user.university && (
            <div className="flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-muted-foreground/80" />
              <span>{user.university}</span>
            </div>
          )}
          {user.joined && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground/80" />
              <span>Joined {user.joined}</span>
            </div>
          )}
          {user.socialLinks?.portfolio && (
            <Link
              href={user.socialLinks.portfolio}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Link2 className="h-3.5 w-3.5 text-muted-foreground/80" />
              <span className="truncate max-w-[200px]">
                {user.socialLinks.portfolio.replace(/^https?:\/\//, "")}
              </span>
            </Link>
          )}
        </div>

        {/* Borderless Stats Row (GitHub/Twitter style) */}
        {stats && (
          <div className="mt-4 flex flex-wrap items-center gap-5 pt-3 border-t border-border/60 text-sm">
            <div>
              <span className="font-bold text-foreground">
                {stats.reputation.toLocaleString()}
              </span>{" "}
              <span className="text-muted-foreground text-xs">Reputation</span>
            </div>
            <div>
              <span className="font-bold text-foreground">
                {stats.questionsAsked.toLocaleString()}
              </span>{" "}
              <span className="text-muted-foreground text-xs">Questions</span>
            </div>
            <div>
              <span className="font-bold text-foreground">
                {stats.answersGiven.toLocaleString()}
              </span>{" "}
              <span className="text-muted-foreground text-xs">Answers</span>
            </div>
            <div>
              <span className="font-bold text-foreground">
                {stats.badgesEarned.toLocaleString()}
              </span>{" "}
              <span className="text-muted-foreground text-xs">Badges</span>
            </div>
          </div>
        )}

        {/* Current Stack / Skills Badges */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted-foreground mr-1">Skills:</span>
          {currentSkills.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="rounded-lg px-2.5 py-0.5 text-xs font-normal text-muted-foreground bg-muted/60 hover:bg-muted"
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
