"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { sileo } from "sileo";
import {
  ArrowRight,
  At,
  BookOpenText,
  Buildings,
  CalendarBlank,
  ChatCircleDots,
  CheckCircle,
  ChatsCircle,
  Compass,
  GraduationCap,
  MapPin,
  Medal,
  Question,
  Sparkle,
  Trophy,
  UserPlus,
  UsersThree,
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
import { BadgeCard, BadgePill, ReputationActivityItem } from "@/components/profile/badge-ui";
import { DotPattern } from "@/components/landing/DotPattern";
import { UserAvatar } from "@/components/users/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMessageStore } from "@/store/use-message-store";
import { useQuestionStore } from "@/store/use-question-store";
import { useReputationStore } from "@/store/use-reputation-store";

type PublicUserProfilePageProps = {
  currentUser: Pick<MockUser, "id" | "fullName" | "role">;
  publicUser: MockUser;
};

type PublicUserNotFoundProps = {
  username: string;
};

function getRoleBadgeClassName(role: MockUser["role"]) {
  if (role === "instructor") {
    return "border-[#D7E6FB] bg-[#EAF3FF] text-[#0B3F8C]";
  }

  if (role === "admin") {
    return "border-[#F6D5B5] bg-[#FFF4EA] text-[#A35512]";
  }

  return "border-[#E9EEF5] bg-[#F8FAFC] text-[#082B63]";
}

function formatRole(role: MockUser["role"]) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function getQuestionStatusClasses(status: MockQuestion["status"]) {
  if (status === "Accepted Answer" || status === "Instructor Verified") {
    return "bg-[#EAF3FF] text-[#0B3F8C]";
  }

  if (status === "Answered") {
    return "bg-[#EEF8F1] text-[#177245]";
  }

  return "bg-[#FFF4E8] text-[#A35512]";
}

function buildFallbackTimeline(
  publicUser: MockUser,
  questions: ReturnType<typeof getRecentQuestionsForUser>,
  answers: ReturnType<typeof getRecentAnswersForUser>,
) {
  const items: Array<{
    id: string;
    title: string;
    description: string;
    href?: string;
    time: string;
  }> = [];

  const latestQuestion = questions[0];
  if (latestQuestion) {
    items.push({
      id: `question-${latestQuestion.id}`,
      title: `Asked a question about ${latestQuestion.topic}`,
      description: latestQuestion.title,
      href: `/questions/${latestQuestion.id}`,
      time: latestQuestion.updatedAt ?? latestQuestion.createdAt,
    });
  }

  const latestAnswer = answers[0];
  if (latestAnswer) {
    items.push({
      id: `answer-${latestAnswer.answer.id}`,
      title: `Posted an answer in ${latestAnswer.question.topic}`,
      description: latestAnswer.question.title,
      href: `/questions/${latestAnswer.question.id}`,
      time: latestAnswer.answer.updatedAt ?? latestAnswer.answer.createdAt,
    });
  }

  if (publicUser.role !== "admin") {
    items.push({
      id: `focus-${publicUser.id}`,
      title: "Focused on current learning goals",
      description: publicUser.learningFocus,
      time: publicUser.joinedAt,
    });
  }

  return items.slice(0, 4);
}

export function PublicUserNotFound({ username }: PublicUserNotFoundProps) {
  return (
    <div className="relative w-full max-w-none space-y-5 overflow-hidden">
      <div className="pointer-events-none absolute -left-16 top-4 h-72 w-72 rounded-full bg-[#6FA8DC]/18 blur-3xl" />
      <div className="pointer-events-none absolute right-20 top-32 h-28 w-28 rounded-full bg-[#F58220]/12 blur-3xl" />
      <div className="relative z-10">
        <Card className="overflow-hidden rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="px-6 py-10 text-center sm:px-10 sm:py-14">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EAF3FF] text-[#0B3F8C] shadow-sm">
              <ChatsCircle size={30} weight="fill" />
            </div>
            <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-[#082B63]">
              User not found
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#1F2937]/70 sm:text-base">
              This Cortex member does not exist or may have been removed.
            </p>
            <p className="mt-2 text-sm font-medium text-[#0B3F8C]/72">@{username}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild className="h-11 rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63]">
                <Link href="/leaderboard">Back to Leaderboard</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-xl border-[#E9EEF5] bg-white px-5 text-[#082B63] hover:bg-[#E9EEF5]/60"
              >
                <Link href="/questions">Back to Questions</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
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
  const reputationEvents = reputationHydrated
    ? useReputationStore.getState().getUserRecentReputationEvents(publicUser.id)
    : [];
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
  const recentQuestions = getRecentQuestionsForUser(publicUser, mergedQuestions, 4);
  const recentAnswers = getRecentAnswersForUser(publicUser, mergedQuestions, 4);
  const fallbackTimeline = buildFallbackTimeline(
    publicUser,
    recentQuestions,
    recentAnswers,
  );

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
    <div className="relative w-full max-w-none space-y-5 overflow-hidden">
      <div className="pointer-events-none absolute -left-16 top-4 h-72 w-72 rounded-full bg-[#6FA8DC]/18 blur-3xl" />
      <div className="pointer-events-none absolute right-20 top-[16rem] h-28 w-28 rounded-full bg-[#F58220]/12 blur-3xl" />
      <div className="pointer-events-none absolute right-8 top-20 hidden lg:block">
        <DotPattern className="opacity-45" />
      </div>

      <div className="relative z-10 space-y-5">
        <Card className="overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0 sm:rounded-3xl">
          <div className="relative h-40 overflow-hidden bg-gradient-to-r from-[#082B63] via-[#0B3F8C] to-[#1E73BE] sm:h-48">
            <div className="pointer-events-none absolute left-10 top-6 h-36 w-36 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute right-10 top-10 h-28 w-28 rounded-full bg-[#F58220]/20 blur-3xl" />
            <div className="pointer-events-none absolute left-1/3 top-16 h-20 w-48 rounded-full border border-white/14 bg-white/8 blur-sm" />
            <div className="pointer-events-none absolute right-[14%] top-10 h-20 w-28 rotate-6 rounded-[24px] border border-white/14 bg-white/8" />
            <DotPattern className="pointer-events-none absolute left-8 top-7 opacity-55" />
          </div>

          <CardContent className="relative px-4 pb-5 pt-0 sm:px-6 sm:pb-6">
            <div className="-mt-16 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="min-w-0 space-y-5">
                <div className="grid min-w-0 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                  <div className="mx-auto w-full max-w-[320px] lg:mx-0">
                    <div className="relative overflow-hidden rounded-3xl border border-[#E9EEF5] bg-white p-6 shadow-xl ring-1 ring-[#D7E6FB]">
                      <div className="pointer-events-none absolute left-4 top-4 h-20 w-20 rounded-full bg-[#6FA8DC]/12 blur-2xl" />
                      <div className="pointer-events-none absolute right-4 top-4 h-14 w-14 rotate-6 rounded-[18px] bg-[#F58220]/10" />
                      <div className="relative space-y-4 text-center">
                        <UserAvatar
                          name={publicUser.fullName}
                          imageUrl={publicUser.profileImageUrl}
                          size="lg"
                          className="mx-auto h-[104px] w-[104px] rounded-full border-[5px] border-white bg-white shadow-xl ring-1 ring-[#D7E6FB]"
                          fallbackClassName="text-[1.9rem] font-bold text-white"
                        />
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <Badge
                              className={cn(
                                "rounded-full border px-3 py-1 text-xs font-semibold shadow-none",
                                getRoleBadgeClassName(publicUser.role),
                              )}
                            >
                              {formatRole(publicUser.role)}
                            </Badge>
                            <Badge className="rounded-full border-0 bg-[#FFF4E8] px-3 py-1 text-xs font-semibold text-[#F58220]">
                              Public profile
                            </Badge>
                          </div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                            Joined {publicUser.joinedAt}
                          </p>
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                                Reputation
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#082B63]">
                                {publicStats.reputation.toLocaleString()}
                              </p>
                            </div>
                            <div className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                                Badges
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#082B63]">
                                {publicStats.badgesEarned}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0 space-y-4 pt-5 lg:pt-6">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge className="rounded-full border-0 bg-[#EAF3FF] px-3 py-1 text-xs font-semibold text-[#0B3F8C]">
                          Cortex Member
                        </Badge>
                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                          Community contributor
                        </span>
                      </div>
                      <h1 className="break-words text-2xl font-bold tracking-tight text-[#082B63] sm:text-3xl md:text-[2rem]">
                        {publicUser.fullName}
                      </h1>
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/70">
                        {publicUser.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-[#1F2937]/68">
                        <span className="inline-flex min-w-0 items-center gap-2 break-words rounded-full border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5">
                          <At size={14} className="text-[#0B3F8C]" />@
                          {publicUser.username}
                        </span>
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5">
                          <CalendarBlank size={14} className="text-[#0B3F8C]" />
                          {publicUser.joinedAt}
                        </span>
                      </div>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                      {[
                        {
                          label: publicUser.major || publicUser.department,
                          icon: <GraduationCap size={18} weight="fill" />,
                        },
                        {
                          label: publicUser.location,
                          icon: <MapPin size={18} weight="fill" />,
                        },
                        {
                          label: publicUser.university,
                          icon: <Buildings size={18} weight="fill" />,
                        },
                        {
                          label: publicUser.learningFocus,
                          icon: <Compass size={18} weight="fill" />,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#0B3F8C] shadow-sm">
                            {item.icon}
                          </div>
                          <p className="min-w-0 break-words text-sm font-medium leading-6 text-[#1F2937]/76">
                            {item.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="max-w-3xl text-sm leading-7 text-[#1F2937]/78">
                      {publicUser.bio}
                    </p>

                    <div className="rounded-3xl border border-[#D7E6FB] bg-[linear-gradient(135deg,#EAF3FF_0%,#FFFFFF_100%)] px-4 py-4 shadow-sm">
                      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                            Learning focus
                          </p>
                          <p className="mt-1 text-sm text-[#1F2937]/68">
                            {publicUser.learningFocus}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/60">
                            Career goal
                          </p>
                          <p className="mt-1 text-sm text-[#1F2937]/68">
                            {publicUser.careerGoal}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="min-w-0 space-y-5 pt-6 xl:pt-8">
                <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
                  <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
                    <CardTitle className="text-lg font-semibold text-[#082B63]">
                      Profile Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 px-5 py-5">
                    {isSelf ? (
                      <Button
                        asChild
                        className="h-11 w-full rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63]"
                      >
                        <Link href="/profile">
                          <ArrowRight size={18} />
                          <span>Go to my profile</span>
                        </Link>
                      </Button>
                    ) : (
                      <>
                        <Button
                          type="button"
                          onClick={handleMessageUser}
                          className="h-11 w-full rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63]"
                        >
                          <ChatsCircle size={18} />
                          <span>Message</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleFollowPlaceholder}
                          className="h-11 w-full rounded-xl border-[#E9EEF5] bg-white px-5 text-[#082B63] hover:bg-[#E9EEF5]/60"
                        >
                          <UserPlus size={18} />
                          <span>Follow</span>
                        </Button>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
                  <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
                    <CardTitle className="text-lg font-semibold text-[#082B63]">
                      Community Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-3 px-5 py-5 sm:grid-cols-2 xl:grid-cols-1">
                    {[
                      { label: "Reputation", value: publicStats.reputation.toLocaleString() },
                      { label: "Questions Asked", value: String(publicStats.questionsAsked) },
                      { label: "Answers Given", value: String(publicStats.answersGiven) },
                      { label: "Accepted Answers", value: String(publicStats.acceptedAnswers) },
                      { label: "Badges Earned", value: String(publicStats.badgesEarned) },
                      { label: "Certificates", value: String(publicStats.certificatesEarned) },
                      { label: "Challenges Completed", value: String(publicStats.challengesCompleted) },
                      { label: "Events Joined", value: String(publicStats.eventsJoined) },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/55">
                          {item.label}
                        </p>
                        <p className="mt-2 text-xl font-semibold text-[#082B63]">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-5">
            <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-xl font-semibold text-[#082B63]">
                  Recent Questions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-4 py-5 sm:px-6">
                {recentQuestions.length > 0 ? (
                  recentQuestions.map((question) => (
                    <Link
                      key={question.id}
                      href={`/questions/${question.id}`}
                      className="block rounded-2xl border border-[#E9EEF5] bg-white px-4 py-4 transition hover:-translate-y-0.5 hover:border-[#D7E6FB] hover:bg-[#F8FBFF] hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          className={cn(
                            "rounded-full border-0 px-3 py-1 text-xs font-semibold shadow-none",
                            getQuestionStatusClasses(question.status),
                          )}
                        >
                          {question.status}
                        </Badge>
                        <span className="text-xs text-[#1F2937]/56">
                          {question.updatedAt ?? question.createdAt}
                        </span>
                      </div>
                      <p className="mt-3 break-words text-lg font-semibold text-[#082B63]">
                        {question.title}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#1F2937]/70">
                        {question.excerpt}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {question.tags.map((tag) => (
                          <span
                            key={`${question.id}-${tag}`}
                            className="rounded-full border border-[#D7E6FB] bg-[#EAF3FF] px-3 py-1 text-xs font-semibold text-[#0B3F8C]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#1F2937]/64">
                        <span>{question.answersCount} answers</span>
                        <span>{question.viewsCount} views</span>
                        <span>{question.upvotesCount} upvotes</span>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#D7E6FB] bg-[#F8FBFF] px-5 py-8 text-center">
                    <p className="text-base font-semibold text-[#082B63]">No questions yet.</p>
                    <p className="mt-2 text-sm leading-7 text-[#1F2937]/66">
                      This member has not published any public questions yet.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-xl font-semibold text-[#082B63]">
                  Recent Answers
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-4 py-5 sm:px-6">
                {recentAnswers.length > 0 ? (
                  recentAnswers.map(({ answer, question }) => (
                    <Link
                      key={answer.id}
                      href={`/questions/${question.id}`}
                      className="block rounded-2xl border border-[#E9EEF5] bg-white px-4 py-4 transition hover:-translate-y-0.5 hover:border-[#D7E6FB] hover:bg-[#F8FBFF] hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {answer.isAccepted ? (
                          <Badge className="rounded-full border-0 bg-[#EAF3FF] px-3 py-1 text-xs font-semibold text-[#0B3F8C] shadow-none">
                            <CheckCircle size={12} weight="fill" />
                            Accepted
                          </Badge>
                        ) : null}
                        <span className="text-xs text-[#1F2937]/56">
                          {answer.updatedAt ?? answer.createdAt}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/62">
                        {question.title}
                      </p>
                      <p className="mt-2 line-clamp-4 text-sm leading-7 text-[#1F2937]/74">
                        {answer.content}
                      </p>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#D7E6FB] bg-[#F8FBFF] px-5 py-8 text-center">
                    <p className="text-base font-semibold text-[#082B63]">No answers yet.</p>
                    <p className="mt-2 text-sm leading-7 text-[#1F2937]/66">
                      This member has not posted any public answers yet.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-xl font-semibold text-[#082B63]">
                  Contribution Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-6 py-5">
                {reputationEvents.length > 0
                  ? reputationEvents.map((event) => (
                      <ReputationActivityItem key={event.id} event={event} />
                    ))
                  : fallbackTimeline.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-[#E9EEF5] bg-white px-4 py-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-[#082B63]">{item.title}</p>
                          <span className="text-xs font-medium text-[#1F2937]/50">
                            {item.time}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[#1F2937]/68">
                          {item.description}
                        </p>
                        {item.href ? (
                          <Link
                            href={item.href}
                            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0B3F8C] hover:text-[#082B63]"
                          >
                            Open discussion
                            <ArrowRight size={12} />
                          </Link>
                        ) : null}
                      </div>
                    ))}
              </CardContent>
            </Card>
          </div>

          <aside className="min-w-0 space-y-5">
            <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">
                  Earned Badges
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-6 py-5">
                {publicBadges.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {publicBadges.slice(0, 6).map((item) => (
                        <BadgePill key={item.badge.id} badge={item.badge} />
                      ))}
                    </div>
                    <div className="space-y-3">
                      {publicBadges.slice(0, 3).map((item) => (
                        <BadgeCard
                          key={item.badge.id}
                          badge={item.badge}
                          earned
                          earnedAt={item.earnedAt}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#D7E6FB] bg-[#F8FBFF] px-4 py-5">
                    <p className="text-sm font-semibold text-[#082B63]">
                      No badge details yet
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#1F2937]/66">
                      This member has {publicStats.badgesEarned} earned badge
                      {publicStats.badgesEarned === 1 ? "" : "s"} in the Cortex demo.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">
                  Skills and Topics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-6 py-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/56">
                    Skills
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {publicUser.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-[#D7E6FB] bg-[#EAF3FF] px-3 py-1.5 text-xs font-semibold text-[#0B3F8C]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]/56">
                    Topics
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {publicUser.topics.map((topic, index) => (
                      <span
                        key={topic}
                        className={cn(
                          "rounded-full px-3 py-1.5 text-xs font-semibold",
                          index === 0
                            ? "border border-[#F6D5B5] bg-[#FFF4E8] text-[#A35512]"
                            : "border border-[#E9EEF5] bg-[#F8FAFC] text-[#082B63]",
                        )}
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">
                  Achievement Snapshot
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-6 py-5">
                {achievements.length > 0 ? (
                  achievements.slice(0, 3).map((achievement) => (
                    <div
                      key={achievement.id}
                      className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4"
                    >
                      <div className="flex items-center gap-2 text-[#082B63]">
                        {achievement.type === "Badge" ? (
                          <Medal size={16} weight="fill" className="text-[#F58220]" />
                        ) : achievement.type === "Hackathon" ? (
                          <Trophy size={16} weight="fill" className="text-[#F58220]" />
                        ) : (
                          <Sparkle size={16} weight="fill" className="text-[#0B3F8C]" />
                        )}
                        <p className="text-sm font-semibold">{achievement.title}</p>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[#1F2937]/68">
                        {achievement.description}
                      </p>
                      <p className="mt-2 text-xs font-medium text-[#0B3F8C]/56">
                        {achievement.issuedDate}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#D7E6FB] bg-[#F8FBFF] px-4 py-5">
                    <p className="text-sm font-semibold text-[#082B63]">
                      No public achievements yet
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#1F2937]/66">
                      Certificates and public achievements will appear here as this member progresses.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">
                  Community Snapshot
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-6 py-5">
                {[
                  {
                    label: "Questions",
                    value: publicStats.questionsAsked,
                    icon: <Question size={16} weight="fill" className="text-[#0B3F8C]" />,
                  },
                  {
                    label: "Answers",
                    value: publicStats.answersGiven,
                    icon: <ChatCircleDots size={16} weight="fill" className="text-[#0B3F8C]" />,
                  },
                  {
                    label: "Accepted",
                    value: publicStats.acceptedAnswers,
                    icon: <CheckCircle size={16} weight="fill" className="text-[#177245]" />,
                  },
                  {
                    label: "Groups",
                    value: publicStats.groupsCreated,
                    icon: <UsersThree size={16} weight="fill" className="text-[#F58220]" />,
                  },
                  {
                    label: "Messages",
                    value: publicStats.messagesSent,
                    icon: <ChatsCircle size={16} weight="fill" className="text-[#0B3F8C]" />,
                  },
                  {
                    label: "Challenges",
                    value: publicStats.challengesCompleted,
                    icon: <BookOpenText size={16} weight="fill" className="text-[#0B3F8C]" />,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm">
                        {item.icon}
                      </div>
                      <p className="text-sm font-medium text-[#1F2937]/72">{item.label}</p>
                    </div>
                    <span className="text-lg font-semibold text-[#082B63]">{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
