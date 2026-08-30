"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sileo } from "sileo";
import {
  ArrowLeft,
  Article,
  Check,
  Plus,
  Tag as TagIcon,
  X,
} from "@phosphor-icons/react";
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
import { questionService } from "@/services/question.service";
import { taxonomyService, type Category, type Tag } from "@/services/taxonomy.service";

const markdownStarter = `Describe your technical issue or question clearly.

### Steps to Reproduce
1. 
2. 

### Code Snippet
\`\`\`typescript
// paste relevant code here
\`\`\`

### Expected Behavior vs Actual Behavior
`;

type FieldErrors = Partial<Record<"category" | "title" | "content" | "tags", string>>;

export function AskQuestionForm() {
  const router = useRouter();

  // Dynamic categories and tags loaded from Spring Boot backend
  const [categories, setCategories] = useState<Category[]>([]);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["Java", "Spring Boot"]);
  const [customTagInput, setCustomTagInput] = useState("");
  const [content, setContent] = useState(markdownStarter);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingTaxonomy, setIsLoadingTaxonomy] = useState(true);

  // Fetch dynamic categories and tags from GET /api/v1/categories and GET /api/v1/tags
  useEffect(() => {
    let isCurrent = true;
    async function loadTaxonomy() {
      setIsLoadingTaxonomy(true);
      try {
        const [cats, tags] = await Promise.all([
          taxonomyService.getCategories(),
          taxonomyService.getTags(),
        ]);
        if (isCurrent) {
          setCategories(cats);
          if (cats.length > 0) {
            setSelectedCategoryId(String(cats[0].id));
          }
          setAvailableTags(tags);
        }
      } catch {
        // Fallback gracefully
      } finally {
        if (isCurrent) setIsLoadingTaxonomy(false);
      }
    }
    loadTaxonomy();
    return () => {
      isCurrent = false;
    };
  }, []);

  // Toggle backend tag in/out of selectedTags
  const handleToggleTag = (tagName: string) => {
    const trimmed = tagName.trim();
    if (!trimmed) return;

    setSelectedTags((prev) => {
      const exists = prev.some((t) => t.toLowerCase() === trimmed.toLowerCase());
      if (exists) {
        return prev.filter((t) => t.toLowerCase() !== trimmed.toLowerCase());
      }
      return [...prev, trimmed];
    });

    if (errors.tags) {
      setErrors((prev) => ({ ...prev, tags: undefined }));
    }
  };

  // Add custom tag from input
  const handleAddCustomTag = () => {
    const trimmed = customTagInput.trim().replace(/^#/, "");
    if (!trimmed) return;

    const parts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);
    setSelectedTags((prev) => {
      const set = new Set(prev.map((t) => t.toLowerCase()));
      const next = [...prev];
      for (const part of parts) {
        if (!set.has(part.toLowerCase())) {
          set.add(part.toLowerCase());
          next.push(part);
        }
      }
      return next;
    });

    setCustomTagInput("");
    if (errors.tags) {
      setErrors((prev) => ({ ...prev, tags: undefined }));
    }
  };

  // Remove selected tag
  const handleRemoveTag = (tagToRemove: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  async function handleSubmit() {
    const nextErrors: FieldErrors = {};

    if (!selectedCategoryId && categories.length > 0) {
      nextErrors.category = "Please select a category.";
    }

    if (!title.trim()) {
      nextErrors.title = "Enter a clear question title.";
    }

    if (!content.trim()) {
      nextErrors.content = "Add a Markdown description for your question.";
    }

    if (selectedTags.length === 0) {
      nextErrors.tags = "Please select or enter at least one tag.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedCat = categories.find((c) => String(c.id) === String(selectedCategoryId));
      const payload = {
        title: title.trim(),
        content: content.trim(),
        categoryId: selectedCategoryId || null,
        categoryName: selectedCat?.name || selectedCat?.categoryName,
        tagNames: selectedTags,
        tags: selectedTags,
        topic: selectedCat?.name || selectedCat?.categoryName || "General",
      };

      const createdQuestion = await questionService.createQuestion(payload);

      sileo.success({
        title: "Question Published!",
        description: "Your question has been posted to the community feed.",
      });

      if (createdQuestion?.id) {
        router.push(`/questions/${createdQuestion.id}`);
      } else {
        router.push(`/questions?refresh=${Date.now()}`);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to publish question. Please try again.";
      sileo.error({
        title: "Error Creating Question",
        description: message,
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative w-full max-w-none space-y-5 overflow-hidden">
      <div className="pointer-events-none absolute -right-12 top-6 h-40 w-40 rounded-full bg-[#6FA8DC]/20 blur-3xl" />
      <div className="pointer-events-none absolute right-8 top-18 h-10 w-10 rotate-12 rounded-2xl border border-[#6FA8DC]/25 bg-white/60" />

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

        {/* Hero Header Card */}
        <Card className="cortex-enter overflow-hidden rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardContent className="relative px-5 py-6">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,#FFFFFF_0%,#F8FAFC_65%,#EEF5FF_100%)]" />
            <div className="pointer-events-none absolute right-6 top-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0B3F8C] shadow-sm">
              <Article size={28} weight="fill" />
            </div>

            <div className="relative space-y-3">
              <div className="inline-flex items-center rounded-xl bg-[#EAF2FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3F8C]">
                New Question
              </div>
              <div className="max-w-4xl space-y-2">
                <CardTitle className="text-2xl font-bold tracking-tight text-[#082B63] sm:text-3xl">
                  Ask the Community
                </CardTitle>
                <p className="text-sm leading-relaxed text-[#1F2937]/70">
                  Select a category, write a descriptive title, explain the details in Markdown,
                  and attach relevant tags so instructors and peers can provide accurate solutions.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Form Card */}
        <Card className="cortex-enter cortex-delay-1 rounded-2xl border border-[#E9EEF5] bg-white py-0 shadow-sm ring-0">
          <CardHeader className="border-b border-[#E9EEF5] px-6 py-5">
            <CardTitle className="text-lg font-semibold text-[#082B63]">
              Question Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 px-6 py-6">
            {/* Category Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="question-category" className="text-sm font-semibold text-[#082B63]">
                Category {isLoadingTaxonomy ? "(Loading categories...)" : ""}
              </Label>
              <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                <SelectTrigger
                  id="question-category"
                  className="h-12 rounded-xl border-[#E9EEF5] bg-white px-4 text-[#082B63] shadow-sm focus:ring-[#0B3F8C]"
                >
                  <SelectValue placeholder={categories.length ? "Select a category" : "General Engineering"} />
                </SelectTrigger>
                <SelectContent className="rounded-xl border border-[#E9EEF5] bg-white p-1 shadow-xl">
                  {categories.length > 0 ? (
                    categories.map((cat) => (
                      <SelectItem
                        key={String(cat.id)}
                        value={String(cat.id)}
                        className="rounded-lg px-3 py-2.5 text-[#1F2937] focus:bg-[#EAF2FF] focus:text-[#082B63] font-medium"
                      >
                        {cat.name || cat.categoryName}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem
                      value="general"
                      className="rounded-lg px-3 py-2 text-[#1F2937] focus:bg-[#EAF2FF] focus:text-[#082B63]"
                    >
                      General Engineering
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs font-medium text-rose-600">{errors.category}</p>
              )}
            </div>

            {/* Question Title */}
            <div className="space-y-2">
              <Label htmlFor="question-title" className="text-sm font-semibold text-[#082B63]">
                Question Title
              </Label>
              <Input
                id="question-title"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g. How to implement JWT authentication with Refresh Tokens in Spring Boot 3?"
                className="h-12 rounded-xl border-[#E9EEF5] bg-white px-4 text-sm font-medium shadow-none focus:border-[#0B3F8C] focus:ring-[color:rgb(11_63_140_/_0.12)]"
              />
              {errors.title && (
                <p className="text-xs font-medium text-rose-600">{errors.title}</p>
              )}
            </div>

            {/* Markdown Description */}
            <div className="space-y-2">
              <CortexMarkdownEditor
                value={content}
                onChange={(val) => {
                  setContent(val);
                  if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
                }}
                minHeight={320}
                label="Description"
                description="Explain your technical question clearly and include code snippets with syntax highlighting."
                tips={["Use triple backticks for code blocks with language identifiers (e.g. ```java or ```typescript)"]}
              />
              {errors.content && (
                <p className="text-xs font-medium text-rose-600">{errors.content}</p>
              )}
            </div>

            {/* Tags Selection & Suggestions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="question-tags" className="text-sm font-semibold text-[#082B63]">
                  Tags
                </Label>
                <span className="text-xs text-slate-400">
                  {selectedTags.length} tag{selectedTags.length === 1 ? "" : "s"} selected
                </span>
              </div>

              {/* Selected Tags Display */}
              {selectedTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50">
                  {selectedTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#0B3F8C] transition-all"
                    >
                      <TagIcon size={12} weight="fill" />
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="rounded-full p-0.5 hover:bg-blue-200/60 text-blue-600 hover:text-blue-900 transition-colors"
                        aria-label={`Remove tag ${tag}`}
                      >
                        <X size={11} weight="bold" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Custom Tag Input */}
              <div className="flex gap-2">
                <Input
                  id="question-tags"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      handleAddCustomTag();
                    }
                  }}
                  placeholder="Type a tag and press Enter (or comma)..."
                  className="h-11 rounded-xl border-[#E9EEF5] bg-white px-4 text-xs font-medium shadow-none focus:border-[#0B3F8C]"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddCustomTag}
                  disabled={!customTagInput.trim()}
                  className="h-11 rounded-xl border-[#E9EEF5] px-4 text-xs font-semibold text-[#082B63] hover:bg-blue-50"
                >
                  Add Tag
                </Button>
              </div>
              {errors.tags && (
                <p className="text-xs font-medium text-rose-600">{errors.tags}</p>
              )}

              {/* Dynamic Database Tag Pills / Badges */}
              {availableTags.length > 0 && (
                <div className="space-y-2 pt-1">
                  <span className="text-xs font-semibold text-slate-500">
                    Available tags from database (click to select):
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {availableTags.map((tag) => {
                      const tagName = tag.name || tag.tagName || "";
                      if (!tagName) return null;
                      const isSelected = selectedTags.some(
                        (t) => t.toLowerCase() === tagName.toLowerCase()
                      );
                      return (
                        <button
                          key={String(tag.id)}
                          type="button"
                          onClick={() => handleToggleTag(tagName)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                            isSelected
                              ? "border-blue-600 bg-blue-600 text-white font-semibold shadow-2xs"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          }`}
                        >
                          {isSelected && <Check size={12} weight="bold" />}
                          <span>{tagName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Action Bar */}
            <div className="flex flex-col gap-3 border-t border-[#E9EEF5] pt-5 sm:flex-row sm:justify-end">
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-xl border-[#E9EEF5] bg-white px-5 text-[#082B63] hover:bg-[#E9EEF5]/60 font-semibold"
              >
                <Link href="/questions">Cancel</Link>
              </Button>
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="h-11 rounded-xl bg-[#0B3F8C] px-6 text-white hover:bg-[#082B63] font-semibold shadow-sm transition-all disabled:opacity-50"
              >
                <Plus size={18} className="mr-1.5" />
                <span>{isSubmitting ? "Publishing..." : "Publish Question"}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AskQuestionForm;
