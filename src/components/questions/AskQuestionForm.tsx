"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { sileo } from "sileo";
import { ArrowLeft, Article, Plus, Tag } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CortexMarkdownEditor } from "@/components/questions/CortexMarkdownEditor";
import type { MockUser } from "@/lib/mock-users";
import { questionCourses, questionTopics } from "@/lib/mock-questions";
import { useNotificationStore } from "@/store/use-notification-store";
import { useQuestionStore } from "@/store/use-question-store";
import { useReputationStore } from "@/store/use-reputation-store";

const markdownStarter = `Describe your question

You can include code:

\`\`\`js
const token = localStorage.getItem("token");
\`\`\`
`;

type AskQuestionFormProps = {
  currentUser: Pick<MockUser, "id" | "fullName" | "role" | "profileImageUrl">;
};

type FieldErrors = Partial<Record<"course" | "topic" | "title" | "content", string>>;

function getRoleLabel(role: MockUser["role"]) {
  if (role === "admin") {
    return "Admin";
  }

  if (role === "instructor") {
    return "Instructor";
  }

  return "Student";
}

export function AskQuestionForm({ currentUser }: AskQuestionFormProps) {
  const router = useRouter();
  const addQuestion = useQuestionStore((state) => state.addQuestion);
  const recordQuestionCreated = useReputationStore((state) => state.recordQuestionCreated);
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [course, setCourse] = useState<string>(questionCourses[0]);
  const [topic, setTopic] = useState<string>(questionTopics[0]);
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("JavaScript, Next.js");
  const [content, setContent] = useState(markdownStarter);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    useReputationStore.persist.rehydrate();
    useNotificationStore.persist.rehydrate();
  }, []);

  const tagPreview = useMemo(
    () =>
      tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    [tags],
  );

  function handleSubmit() {
    const nextErrors: FieldErrors = {};

    if (!course.trim()) {
      nextErrors.course = "Select a course or module.";
    }

    if (!topic.trim()) {
      nextErrors.topic = "Select a topic.";
    }

    if (!title.trim()) {
      nextErrors.title = "Enter a question title.";
    }

    if (!content.trim()) {
      nextErrors.content = "Add a Markdown description for your question.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const question = addQuestion({
      course,
      topic,
      title,
      content,
      tags: tagPreview,
      authorName: currentUser.fullName,
      authorRole: getRoleLabel(currentUser.role),
      authorAvatarUrl: currentUser.profileImageUrl || undefined,
    });

    const rewardSummary = recordQuestionCreated(currentUser.id, question.id);

    rewardSummary.badgesEarned.forEach((badge) => {
      sileo.success({
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
      });
      addNotification({
        userId: currentUser.id,
        type: "badge",
        title: "Badge earned",
        description: `You unlocked ${badge.name}.`,
        targetUrl: "/profile",
        metadata: {
          badgeId: badge.id,
          questionId: question.id,
        },
      });
    });

    router.replace("/questions");
    router.refresh();
  }

  return (
    <div className="relative w-full max-w-none space-y-5 overflow-hidden">
      <div className="pointer-events-none absolute -right-12 top-6 h-40 w-40 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute right-8 top-18 h-10 w-10 rotate-12 rounded-2xl border border-[#6FA8DC]/25 bg-white/60" />
      <div className="pointer-events-none absolute left-6 top-12 grid grid-cols-4 gap-2 opacity-20">
        {Array.from({ length: 12 }).map((_, index) => (
          <span key={index} className="h-1.5 w-1.5 rounded-full bg-[#1E73BE]" />
        ))}
      </div>

      <div className="relative z-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
          >
            <Link href="/questions">
              <ArrowLeft size={18} />
              <span>Back to Questions</span>
            </Link>
          </Button>
        </div>

        <Card className="cortex-enter overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="relative px-5 py-5">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,#FFFFFF_0%,#F8FAFC_65%,#EEF5FF_100%)]" />
            <div className="pointer-events-none absolute right-6 top-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C] shadow-sm">
              <Article size={28} weight="fill" />
            </div>
            <div className="pointer-events-none absolute bottom-5 right-24 h-10 w-20 rounded-[22px] bg-[#F58220]/10" />

            <div className="relative space-y-4">
              <div className="inline-flex items-center rounded-xl bg-[#EAF2FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
                Ask Question
              </div>
              <div className="max-w-4xl space-y-2">
                <CardTitle className="text-2xl font-semibold tracking-[-0.03em] text-[#082B63] sm:text-3xl">
                  Create a Markdown Question
                </CardTitle>
                <p className="text-sm leading-7 text-[#1F2937]/70">
                  Choose a course, write a clear title, explain your problem in Markdown,
                  and add tags so other students can help quickly.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cortex-enter cortex-delay-1 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardHeader className="border-b border-[#E9EEF5] px-5 py-5">
            <CardTitle className="text-lg font-semibold text-[#082B63]">
              Question Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 px-5 py-5">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="question-course" className="text-sm font-medium text-[#082B63]">
                  Course or module
                </Label>
                <Select value={course} onValueChange={setCourse}>
                  <SelectTrigger
                    id="question-course"
                    className="h-12 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] shadow-sm focus:ring-[#0B3F8C]"
                  >
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-[#E9EEF5] bg-white p-1 shadow-xl">
                    {questionCourses.map((item) => (
                      <SelectItem
                        key={item}
                        value={item}
                        className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#E9EEF5] focus:text-[#082B63]"
                      >
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.course ? (
                  <p className="text-xs text-[#F58220]">{errors.course}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="question-topic" className="text-sm font-medium text-[#082B63]">
                  Topic
                </Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger
                    id="question-topic"
                    className="h-12 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] shadow-sm focus:ring-[#0B3F8C]"
                  >
                    <SelectValue placeholder="Select a topic" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-[#E9EEF5] bg-white p-1 shadow-xl">
                    {questionTopics.map((item) => (
                      <SelectItem
                        key={item}
                        value={item}
                        className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#E9EEF5] focus:text-[#082B63]"
                      >
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.topic ? (
                  <p className="text-xs text-[#F58220]">{errors.topic}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="question-title" className="text-sm font-medium text-[#082B63]">
                Question title
              </Label>
              <Input
                id="question-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Enter a clear question title"
                className="h-12 rounded-xl border-[#E9EEF5] bg-white px-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)]"
              />
              {errors.title ? <p className="text-xs text-[#F58220]">{errors.title}</p> : null}
            </div>

            <div className="space-y-2">
              <CortexMarkdownEditor
                value={content}
                onChange={setContent}
                minHeight={320}
                label="Description"
                description="Explain your problem clearly and include code if needed."
                tips={["Use triple backticks for code blocks"]}
              />
              {errors.content ? (
                <p className="text-xs text-[#F58220]">{errors.content}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="question-tags" className="text-sm font-medium text-[#082B63]">
                Tags
              </Label>
              <Input
                id="question-tags"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="Example: JWT, Next.js, Spring Boot"
                className="h-12 rounded-xl border-[#E9EEF5] bg-white px-4 shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)]"
              />
              <div className="flex flex-wrap gap-2">
                {tagPreview.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E9EEF5] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#082B63]"
                  >
                    <Tag size={12} />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E9EEF5] pt-4 sm:flex-row sm:justify-end">
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-xl border-[#E9EEF5] bg-white px-5 text-[#082B63] hover:bg-[#E9EEF5]/60"
              >
                <Link href="/questions">Cancel</Link>
              </Button>
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="h-11 rounded-xl bg-[#0B3F8C] px-5 text-white hover:bg-[#082B63]"
              >
                <Plus size={18} className="text-white" />
                <span className="text-white">
                  {isSubmitting ? "Saving..." : "Submit Question"}
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="cortex-enter-soft cortex-delay-2 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="px-5 py-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#0B3F8C]">
                <Article size={20} weight="fill" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-[#082B63]">Mock submit only</h2>
                <p className="text-sm leading-7 text-[#1F2937]/70">
                  This screen demonstrates the Markdown ask flow only.
                </p>
                <p className="text-sm leading-7 text-[#1F2937]/70">
                  TODO: Add Ask Question create flow.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
