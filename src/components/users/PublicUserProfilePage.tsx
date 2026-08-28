"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { JetBrains_Mono } from "next/font/google";
import { sileo } from "sileo";
import {
  CheckCircle,
  ChatsCircle,
  Compass,
  Medal,
  Sparkle,
  Target,
  Trophy,
  UserPlus,
} from "@phosphor-icons/react";
import { getMockAchievementsByUserId } from "@/lib/mock-achievements";
import type { MockQuestion } from "@/lib/mock-questions";
import { mockQuestions } from "@/lib/mock-questions";
import type { MockUser } from "@/lib/mock-users";
import {
  getPublicUserBadges,
  getPublicUserStats,
  getRecentAnswersForUser,
  getRecentQuestionsForUser,
  mergeQuestionsWithSeed,
} from "@/lib/users";
import { cn } from "@/lib/utils";
import { BadgePill } from "@/components/profile/badge-ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMessageStore } from "@/store/use-message-store";
import { useQuestionStore } from "@/store/use-question-store";
import { useReputationStore } from "@/store/use-reputation-store";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type PublicUserProfilePageProps = {
  currentUser: Pick<MockUser, "id" | "fullName" | "role">;
  publicUser: MockUser;
};

type PublicUserNotFoundProps = {
  username: string;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getRoleBadgeClassName(role: MockUser["role"]) {
  if (role === "instructor") {
    return "border-primary/20 bg-primary/10 text-primary";
  }

  if (role === "admin") {
    return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400";
  }

  return "border-border bg-muted/60 text-muted-foreground";
}

function formatRole(role: MockUser["role"]) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function getQuestionStatusClasses(status: MockQuestion["status"]) {
  if (status === "Accepted Answer" || status === "Instructor Verified") {
    return "bg-primary/10 text-primary border border-primary/20";
  }

  if (status === "Answered") {
    return "bg-emerald-50 text-emerald-700 border border-emerald-200/60";
  }

  return "bg-amber-50 text-amber-700 border border-amber-200/60";
}

export function PublicUserNotFound({ username }: PublicUserNotFoundProps) {
  return (
    <div className="w-full max-w-2xl mx-auto py-16 text-center space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <ChatsCircle size={28} weight="fill" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-[#082B63]">
        User not found
      </h1>
      <p className="text-sm text-muted-foreground">
        No Cortex member exists with username <span className="font-mono font-semibold text-foreground">@{username}</span>.
      </p>
      <div className="pt-4 flex items-center justify-center gap-3">
        <Button asChild className="rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63]">
          <Link href="/leaderboard">View Leaderboard</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-xl border-border">
          <Link href="/questions">Explore Questions</Link>
        </Button>
      </div>
    </div>
  );
}

export function PublicUserProfilePage({
  currentUser,
  publicUser,
}: PublicUserProfilePageProps) {
  const router = useRouter();
  const isSelf = currentUser.id === publicUser.id;
  const questionStoreHydrated = useQuestionStore((state) => state.hasHydrated);
  const persistedQuestions = useQuestionStore((state) => state.questions);
  const reputationHydrated = useReputationStore((state) => state.hasHydrated);
  const messageHydrated = useMessageStore((state) => state.hasHydrated);
  useReputationStore((state) => state.userStates[publicUser.id]);
  const ensureDirectConversation = useMessageStore(
    (state) => state.ensureDirectConversation,
  );

  useEffect(() => {
    useQuestionStore.persist.rehydrate();
    useReputationStore.persist.rehydrate();
    useMessageStore.persist.rehydrate();
  }, []);

  const mergedQuestions = useMemo(
    () =>
      questionStoreHydrated
        ? mergeQuestionsWithSeed(persistedQuestions)
        : mockQuestions,
    [persistedQuestions, questionStoreHydrated],
  );

  const reputationOverride = reputationHydrated
    ? useReputationStore.getState().userStates[publicUser.id]
    : undefined;
  const earnedBadges = reputationHydrated
    ? useReputationStore.getState().getUserBadges(publicUser.id)
    : [];
  const publicStats = getPublicUserStats(publicUser, reputationOverride);
  const publicBadges = getPublicUserBadges(
    publicUser,
    publicStats,
    earnedBadges,
  );
  const achievements = getMockAchievementsByUserId(publicUser.id);
  const recentQuestions = getRecentQuestionsForUser(publicUser, mergedQuestions, 5);
  const recentAnswers = getRecentAnswersForUser(publicUser, mergedQuestions, 5);

  async function handleMessageUser() {
    if (isSelf) {
      router.push("/profile");
      return;
    }

    if (!messageHydrated) {
      sileo.info({
        title: "Messaging shortcut",
        description: "Open Messages to start a conversation.",
      });
      return;
    }

    const conversation = ensureDirectConversation(currentUser.id, publicUser.id);

    if (!conversation) {
      sileo.info({
        title: "Messaging shortcut",
        description: "Open Messages to start a conversation.",
      });
      return;
    }

    sileo.success({
      title: "Conversation opened",
      description: `You can now message ${publicUser.fullName}.`,
    });
    router.push("/messages");
  }

  function handleFollowPlaceholder() {
    sileo.info({
      title: "Followers coming soon",
      description: "Follow features will be added after the community profile flow.",
    });
  }

  return (
    <div className="relative w-full max-w-none space-y-8">
      {/* Task 1: IDE-Style Header Window Frame */}
      <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xs">
        {/* Window Title Bar */}
        <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
          {/* 3 Muted Traffic-Light Dots */}
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
            <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
          </div>

          {/* Center File Path in Monospace */}
          <div className={cn("text-xs font-mono text-slate-500 font-medium", jetbrainsMono.className)}>
            ~/cortex/users/{publicUser.username}.ts
          </div>

          {/* Active Environment Status */}
          <div className={cn("hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-slate-400", jetbrainsMono.className)}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>active</span>
          </div>
        </div>

        {/* Task 2: CLI-Inspired Profile Header Container */}
        <div className="relative overflow-hidden p-5 sm:p-7 space-y-5 bg-gradient-to-br from-white via-slate-50/40 to-primary/5">
          {/* Subtle Animated Code Pattern Background */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 select-none overflow-hidden opacity-[0.03] text-[11px] leading-relaxed tracking-wider font-mono text-slate-900",
              jetbrainsMono.className,
            )}
          >
            <div className="space-y-1 p-4 animate-pulse">
              <div>{"const user = await authenticate({ session: true });"}</div>
              <div>{"import { useQuery, useMutation } from \"@cortex/core\";"}</div>
              <div>{"export default function ProfileWorkspace(props: WorkspaceProps) {"}</div>
              <div>{"  const status = useLiveStatus(); // 01011010 01100101 01110100"}</div>
              <div>{"  return <IDEFrame layout=\"split-pane\" theme=\"light\" />;"}</div>
              <div>{"}"}</div>
              <div>{"// sys.runtime // verified-session // 200 OK"}</div>
            </div>
          </div>

          {/* Subtle Tech Glows */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-primary/5 blur-3xl" />
          <div className="pointer-events-none absolute left-1/3 -bottom-10 h-32 w-72 rounded-full bg-[#F58220]/5 blur-2xl" />

          <div className="relative z-10 flex flex-col sm:flex-row items-start gap-5">
            <Avatar className="size-20 sm:size-24 rounded-2xl ring-2 ring-slate-200 bg-white shadow-2xs shrink-0">
              <AvatarImage src={publicUser.profileImageUrl} alt={publicUser.fullName} />
              <AvatarFallback className="bg-primary/10 text-2xl font-bold text-[#082B63]">
                {getInitials(publicUser.fullName)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#082B63]">
                    {publicUser.fullName}
                  </h1>
                  <Badge
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-none",
                      getRoleBadgeClassName(publicUser.role),
                    )}
                  >
                    {formatRole(publicUser.role)}
                  </Badge>
                  {isSelf && (
                    <Badge className="rounded-full border-0 bg-[#0B3F8C] px-2.5 py-0.5 text-[10px] text-white shadow-none">
                      You
                    </Badge>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2">
                  {isSelf ? (
                    <Button
                      asChild
                      variant="outline"
                      className="rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold h-8 px-3 shadow-2xs"
                    >
                      <Link href="/settings">Edit Profile</Link>
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        onClick={handleMessageUser}
                        className="rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white h-8 px-3 text-xs font-semibold shadow-2xs"
                      >
                        <ChatsCircle size={15} />
                        <span>Message</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleFollowPlaceholder}
                        className="rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold h-8 px-3 shadow-2xs"
                      >
                        <UserPlus size={15} />
                        <span>Follow</span>
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Terminal-Style CLI Metadata Block */}
              <div
                className={cn(
                  "rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs font-mono text-slate-600 space-y-1 leading-relaxed",
                  jetbrainsMono.className,
                )}
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="text-slate-400 font-semibold">$ user.meta</span>
                  <span>
                    <span className="text-purple-600">const</span> username ={" "}
                    <span className="text-amber-600 font-medium">{`"@${publicUser.username}"`}</span>
                  </span>
                  {publicUser.location && (
                    <span>
                      location: <span className="text-amber-600 font-medium">{`"${publicUser.location}"`}</span>
                    </span>
                  )}
                  {publicUser.university && (
                    <span>
                      univ: <span className="text-amber-600 font-medium">{`"${publicUser.university}"`}</span>
                    </span>
                  )}
                  {publicUser.joinedAt && (
                    <span>
                      joined: <span className="text-slate-800 font-medium">{`"${publicUser.joinedAt}"`}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Bio */}
              {publicUser.bio && (
                <p className="text-sm leading-relaxed text-slate-600">
                  {publicUser.bio}
                </p>
              )}
            </div>
          </div>

          {/* Task 2: Terminal Status Bar Row (Low-Profile Monospace Strip) */}
          <div className="border-t border-slate-200/80 pt-4">
            <div
              className={cn(
                "flex flex-wrap items-center gap-2 sm:gap-6 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-xs font-mono text-slate-700",
                jetbrainsMono.className,
              )}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 uppercase text-[10px] font-bold">STATUS</span>
                <span className="font-bold text-[#0B3F8C]">{publicStats.reputation.toLocaleString()}</span>
                <span className="text-slate-500">Reputation</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{publicStats.questionsAsked.toLocaleString()}</span>
                <span className="text-slate-500">Questions</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{publicStats.answersGiven.toLocaleString()}</span>
                <span className="text-slate-500">Answers</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{publicStats.acceptedAnswers.toLocaleString()}</span>
                <span className="text-slate-500">Accepted</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{publicStats.badgesEarned.toLocaleString()}</span>
                <span className="text-slate-500">Badges</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task 3: Streamlined Main Content & Compact Badges Layout */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main Column: Clean, Borderless Lists */}
        <div className="min-w-0 space-y-10">
          {/* Recent Questions */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#082B63]">Recent Questions</h2>
                <span
                  className={cn(
                    "rounded-full bg-muted px-2 py-0.5 text-xs font-mono font-semibold text-muted-foreground",
                    jetbrainsMono.className,
                  )}
                >
                  {recentQuestions.length}
                </span>
              </div>
            </div>

            {recentQuestions.length > 0 ? (
              <div className="divide-y divide-border/40">
                {recentQuestions.map((question) => (
                  <article key={question.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-medium shadow-none",
                          getQuestionStatusClasses(question.status),
                        )}
                      >
                        {question.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {question.updatedAt ?? question.createdAt}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-semibold text-[#082B63] hover:text-primary transition-colors">
                      <Link href={`/questions/${question.id}`}>{question.title}</Link>
                    </h3>

                    {question.excerpt && (
                      <p className="mt-1 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {question.excerpt}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        {question.tags.map((tag) => (
                          <span
                            key={`${question.id}-${tag}`}
                            className="rounded-md bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div
                        className={cn(
                          "flex items-center gap-3 font-mono text-xs text-muted-foreground",
                          jetbrainsMono.className,
                        )}
                      >
                        <span>{question.answersCount} ans</span>
                        <span>•</span>
                        <span>{question.viewsCount} views</span>
                        <span>•</span>
                        <span>{question.upvotesCount} votes</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No public questions asked yet.
              </div>
            )}
          </section>

          {/* Recent Answers */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#082B63]">Recent Answers</h2>
                <span
                  className={cn(
                    "rounded-full bg-muted px-2 py-0.5 text-xs font-mono font-semibold text-muted-foreground",
                    jetbrainsMono.className,
                  )}
                >
                  {recentAnswers.length}
                </span>
              </div>
            </div>

            {recentAnswers.length > 0 ? (
              <div className="divide-y divide-border/40">
                {recentAnswers.map(({ answer, question }) => (
                  <article key={answer.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {answer.isAccepted && (
                          <Badge className="rounded-full border-0 bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold shadow-none flex items-center gap-1">
                            <CheckCircle size={12} weight="fill" />
                            Accepted
                          </Badge>
                        )}
                        <span className="text-xs font-semibold text-[#0B3F8C]">
                          in {question.topic}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {answer.updatedAt ?? answer.createdAt}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-[#082B63] hover:text-primary transition-colors">
                      <Link href={`/questions/${question.id}`}>Re: {question.title}</Link>
                    </h3>

                    <p className="text-sm leading-relaxed text-slate-600 line-clamp-3">
                      {answer.content}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No public answers posted yet.
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar: Compact Badges, Skills & Goals */}
        <aside className="min-w-0 space-y-6">
          {/* Earned Badges: Compact Pill Grid */}
          <div className="rounded-2xl border border-border/50 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-sm font-bold text-[#082B63]">Earned Badges</h3>
              <span
                className={cn(
                  "font-mono text-xs font-bold text-muted-foreground",
                  jetbrainsMono.className,
                )}
              >
                {publicBadges.length}
              </span>
            </div>

            {publicBadges.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {publicBadges.map((item) => (
                  <BadgePill key={item.badge.id} badge={item.badge} />
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No badges earned yet.</p>
            )}
          </div>

          {/* Skills & Topics */}
          <div className="rounded-2xl border border-border/50 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-[#082B63] border-b border-border/40 pb-3">
              Skills &amp; Focus
            </h3>

            <div className="space-y-3">
              {publicUser.skills.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {publicUser.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1 text-xs font-medium text-slate-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {publicUser.topics.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Topics
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {publicUser.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs font-medium text-[#0B3F8C]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Goals & Focus */}
          {(publicUser.learningFocus || publicUser.careerGoal) && (
            <div className="rounded-2xl border border-border/50 bg-white p-5 shadow-2xs space-y-3.5">
              <h3 className="text-sm font-bold text-[#082B63] border-b border-border/40 pb-3">
                Learning Objectives
              </h3>

              {publicUser.learningFocus && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B3F8C]">
                    <Compass size={14} />
                    <span>Focus Area</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed pl-5">
                    {publicUser.learningFocus}
                  </p>
                </div>
              )}

              {publicUser.careerGoal && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                    <Target size={14} />
                    <span>Career Goal</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed pl-5">
                    {publicUser.careerGoal}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Achievements Snapshot */}
          {achievements.length > 0 && (
            <div className="rounded-2xl border border-border/50 bg-white p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-[#082B63] border-b border-border/40 pb-3">
                Achievements
              </h3>
              <div className="space-y-2.5">
                {achievements.slice(0, 3).map((ach) => (
                  <div key={ach.id} className="flex items-start gap-2.5 text-xs">
                    <div className="mt-0.5 shrink-0 text-[#0B3F8C]">
                      {ach.type === "Badge" ? (
                        <Medal size={15} weight="fill" className="text-amber-500" />
                      ) : ach.type === "Hackathon" ? (
                        <Trophy size={15} weight="fill" className="text-amber-600" />
                      ) : (
                        <Sparkle size={15} weight="fill" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#082B63] truncate">{ach.title}</p>
                      <p className="text-[11px] text-muted-foreground">{ach.issuedDate}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
