"use client";

import { useEffect, useState } from "react";
import {
  BookOpenText,
  BookmarkSimple,
  CalendarBlank,
  ChartLineUp,
  Certificate,
  GraduationCap,
  MapPin,
  Medal,
  Question,
  RocketLaunch,
  Student,
  Trophy,
  User,
  Code,
  Buildings,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AchievementCard } from "./AchievementCard";
import {
  BadgeCard,
  BadgePill,
  ReputationActivityItem,
  ReputationSummaryCard,
} from "./badge-ui";
import { ProfileEventCard } from "./ProfileEventCard";
import { ProfileInfoCard } from "./ProfileInfoCard";
import { ProfileQuestionCard } from "./ProfileQuestionCard";
import type { ProfileData, ProfileTabId } from "./types";
import { mockBadgeCatalog } from "@/data/mock-badges";
import { useReputationStore } from "@/store/use-reputation-store";

type ProfileTabsProps = {
  data: ProfileData;
};

const tabOptions: { id: ProfileTabId; label: string; icon: typeof User }[] = [
  { id: "overview", label: "Overview", icon: User },
  { id: "questions", label: "My Questions", icon: Question },
  { id: "saved", label: "Saved Questions", icon: BookmarkSimple },
  { id: "events", label: "Registered Events", icon: CalendarBlank },
  { id: "achievements", label: "Achievements", icon: Trophy },
];

export function ProfileTabs({ data }: ProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<ProfileTabId>("overview");
  const hasHydrated = useReputationStore((state) => state.hasHydrated);
  useReputationStore((state) => state.userStates[data.userId]);

  useEffect(() => {
    useReputationStore.persist.rehydrate();
  }, []);

  const reputationStats = hasHydrated
    ? useReputationStore.getState().getUserStats(data.userId)
    : {
        reputation: Number(data.stats.find((item) => item.label === "Reputation")?.value ?? 0),
        questionsAsked: Number(
          data.stats.find((item) => item.label === "Questions Asked")?.value ?? 0,
        ),
        answersGiven: Number(
          data.stats.find((item) => item.label === "Answers Given")?.value ?? 0,
        ),
        acceptedAnswers: 0,
        groupsCreated: 0,
        messagesSent: 0,
        badgesEarned: Number(
          data.stats.find((item) => item.label === "Badges Earned")?.value ?? 0,
        ),
      };

  const earnedBadges = hasHydrated
    ? useReputationStore.getState().getUserBadges(data.userId)
    : [];
  const reputationEvents = hasHydrated
    ? useReputationStore.getState().getUserRecentReputationEvents(data.userId)
    : [];
  const earnedBadgeIds = new Set(earnedBadges.map((badge) => badge.badgeId));

  const learningProgressItems = [
    {
      label: "Video Lessons watched",
      value: Number(data.learningProgress.find((item) => item.label === "Video Lessons watched")?.value ?? 8),
      max: 12,
      icon: BookOpenText,
      fillClassName: "bg-[#0B3F8C]",
    },
    {
      label: "Challenges completed",
      value: Number(data.learningProgress.find((item) => item.label === "Challenges completed")?.value ?? 4),
      max: 8,
      icon: Code,
      fillClassName: "bg-[#0B3F8C]",
    },
    {
      label: "Events joined",
      value: Number(data.learningProgress.find((item) => item.label === "Events joined")?.value ?? 2),
      max: 6,
      icon: CalendarBlank,
      fillClassName: "bg-[#0B3F8C]",
    },
    {
      label: "Certificates earned",
      value: data.achievements.filter((achievement) => achievement.certificateAvailable).length,
      max: 5,
      icon: Certificate,
      fillClassName: "bg-[#F58220]",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="scrollbar-hide overflow-x-auto rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] p-2">
        <div className="flex min-w-max gap-2 sm:min-w-0 sm:flex-wrap">
          {tabOptions.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <Button
                key={tab.id}
                type="button"
                variant={isActive ? "default" : "outline"}
                onClick={() => setActiveTab(tab.id)}
                className={
                  isActive
                    ? "h-10 shrink-0 rounded-xl bg-[#0B3F8C] px-3 text-white shadow-sm hover:bg-[#082B63] sm:h-11 sm:px-4"
                    : "h-10 shrink-0 rounded-xl border-[#E9EEF5] bg-white px-3 text-[#082B63] hover:bg-[#E9EEF5]/60 sm:h-11 sm:px-4"
                }
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {activeTab === "overview" ? (
        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-xl font-semibold text-[#082B63]">About</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 px-6 py-5">
                <p className="text-sm leading-7 text-[#1F2937]/74">{data.user.bio}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ProfileInfoCard label="Major" value={data.user.major} icon={<GraduationCap size={18} weight="fill" />} />
                  <ProfileInfoCard label="Year" value={data.user.year} icon={<Student size={18} weight="fill" />} />
                  <ProfileInfoCard label="University" value={data.user.university} icon={<Buildings size={18} weight="fill" />} />
                  <ProfileInfoCard label="Location" value={data.user.location} icon={<MapPin size={18} weight="fill" />} />
                  <ProfileInfoCard label="Learning Focus" value={data.user.focus} icon={<BookOpenText size={18} weight="fill" />} />
                  <ProfileInfoCard label="Goal" value={data.user.learningGoal} icon={<RocketLaunch size={18} weight="fill" />} />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-xl font-semibold text-[#082B63]">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-6 py-5">
                {data.activities.map((activity, index) => (
                  <div
                    key={activity.title}
                    className="flex items-start gap-4 rounded-2xl border border-[#E9EEF5] bg-white px-4 py-4 transition hover:bg-[#F8FAFC]"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#0B3F8C]">
                      {index === 0 ? (
                        <Question size={20} weight="duotone" />
                      ) : index === 1 ? (
                        <BookmarkSimple size={20} weight="duotone" />
                      ) : index === 2 ? (
                        <CalendarBlank size={20} weight="duotone" />
                      ) : (
                        <ChartLineUp size={20} weight="duotone" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-[#082B63]">{activity.title}</p>
                      <p className="text-sm leading-6 text-[#1F2937]/68">{activity.description}</p>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0B3F8C]/55">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-5">
            <ReputationSummaryCard
              reputation={reputationStats.reputation}
              badgeCount={reputationStats.badgesEarned}
              questionsAsked={reputationStats.questionsAsked}
              answersGiven={reputationStats.answersGiven}
              acceptedAnswers={reputationStats.acceptedAnswers}
              groupsCreated={reputationStats.groupsCreated}
              messagesSent={reputationStats.messagesSent}
            />

            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">Achievements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-6 py-5">
                {data.achievements.slice(0, 3).map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#F6D5B5] bg-[#FFF7F0] px-4 py-3 text-sm font-semibold text-[#9A4F08]"
                  >
                    {achievement.type === "Badge" ? (
                      <Medal size={18} weight="fill" />
                    ) : achievement.type === "Hackathon" ? (
                      <Trophy size={18} weight="fill" />
                    ) : achievement.type === "Workshop" ? (
                      <Certificate size={18} weight="fill" />
                    ) : (
                      <Code size={18} weight="fill" />
                    )}
                    {achievement.title}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">
                  Earned Badges
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-6 py-5">
                {earnedBadges.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {earnedBadges.slice(0, 6).map((earnedBadge) =>
                        earnedBadge.badge ? (
                          <BadgePill key={earnedBadge.badgeId} badge={earnedBadge.badge} />
                        ) : null,
                      )}
                    </div>
                    <div className="space-y-3">
                      {earnedBadges.slice(0, 2).map((earnedBadge) =>
                        earnedBadge.badge ? (
                          <BadgeCard
                            key={earnedBadge.badgeId}
                            badge={earnedBadge.badge}
                            earned
                            earnedAt={earnedBadge.earnedAt}
                          />
                        ) : null,
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-sm leading-7 text-[#1F2937]/66">
                    Ask questions, answer discussions, and create study groups to unlock badges.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">Top Topics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-6 py-5">
                {data.topTopics.map((topic) => (
                  <div key={topic} className="rounded-2xl border border-[#D7E6FB] bg-[#F8FBFF] px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#082B63]">{topic}</span>
                      <Badge className="rounded-full bg-[#EAF3FF] text-[#0B3F8C]">
                        Active
                      </Badge>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EAF3FF]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0B3F8C] to-[#6FA8DC]"
                        style={{
                          width:
                            topic === "Database"
                              ? "92%"
                              : topic === "JavaScript"
                                ? "84%"
                                : topic === "Networking"
                                  ? "72%"
                                  : "78%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">
                  Recent Reputation Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-6 py-5">
                {reputationEvents.length > 0 ? (
                  reputationEvents.map((event) => (
                    <ReputationActivityItem key={event.id} event={event} />
                  ))
                ) : (
                  <p className="text-sm leading-7 text-[#1F2937]/66">
                    Your latest points, accepted answers, and badge unlocks will appear here.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">Learning Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-6 py-5">
                {learningProgressItems.map((item) => {
                  const Icon = item.icon;
                  const progress = Math.min((item.value / item.max) * 100, 100);

                  return (
                    <div key={item.label} className="rounded-2xl border border-[#E9EEF5] bg-[#F8FAFC] px-4 py-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0B3F8C] shadow-sm">
                            <Icon size={18} weight="fill" />
                          </div>
                          <span className="text-sm font-medium text-[#1F2937]/70">
                            {item.label}
                          </span>
                        </div>
                        <span className="text-lg font-bold text-[#082B63]">
                          {item.value}
                        </span>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E9EEF5]">
                        <div
                          className={`h-full rounded-full ${item.fillClassName}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className="flex flex-wrap gap-2">
                  <Badge className="rounded-full bg-[#EAF3FF] px-3 py-1 text-[#0B3F8C]">
                    8 lessons watched
                  </Badge>
                  <Badge className="rounded-full bg-[#EAF3FF] px-3 py-1 text-[#0B3F8C]">
                    4 challenges done
                  </Badge>
                  <Badge className="rounded-full bg-[#FFF4E8] px-3 py-1 text-[#F58220]">
                    3 certificates earned
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
              <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
                <CardTitle className="text-lg font-semibold text-[#082B63]">Upcoming Registered Event</CardTitle>
              </CardHeader>
              <CardContent className="px-6 py-5">
                {data.registeredEvents[0] ? (
                  <ProfileEventCard event={data.registeredEvents[0]} compact />
                ) : (
                  <p className="text-sm leading-7 text-[#1F2937]/66">
                    No registered events yet.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}

      {activeTab === "questions" ? (
        <div className="space-y-4">
          {data.questions.map((question) => (
            <ProfileQuestionCard key={question.title} question={question} />
          ))}
        </div>
      ) : null}

      {activeTab === "saved" ? (
        <div className="space-y-4">
          {data.savedQuestions.map((question) => (
            <ProfileQuestionCard
              key={question.title}
              question={question}
              mode="saved"
            />
          ))}
        </div>
      ) : null}

      {activeTab === "events" ? (
        <div className="space-y-4">
          {data.registeredEvents.map((event) => (
            <ProfileEventCard key={event.title} event={event} />
          ))}
        </div>
      ) : null}

      {activeTab === "achievements" ? (
        <div className="space-y-5">
          <Card className="rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
            <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
              <CardTitle className="text-xl font-semibold text-[#082B63]">
                Badge Collection
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 px-6 py-5 sm:grid-cols-2 xl:grid-cols-3">
              {mockBadgeCatalog.map((badge) => {
                const earnedBadge = earnedBadges.find(
                  (item) => item.badgeId === badge.id,
                );

                return (
                  <BadgeCard
                    key={badge.id}
                    badge={badge}
                    earned={earnedBadgeIds.has(badge.id)}
                    earnedAt={earnedBadge?.earnedAt}
                  />
                );
              })}
            </CardContent>
          </Card>

          <div className="grid gap-5">
            {data.achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
