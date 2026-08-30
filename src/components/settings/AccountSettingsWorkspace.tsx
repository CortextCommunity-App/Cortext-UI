"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { JetBrains_Mono } from "next/font/google";
import {
  Bell,
  Check,
  Globe,
  GraduationCap,
  Loader2,
  MapPin,
  Moon,
  Plus,
  Save,
  Shield,
  Sun,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { sileo } from "sileo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/users/UserAvatar";
import { ChangePasswordForm } from "./ChangePasswordForm";
import type { MockUser } from "@/lib/mock-users";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type SettingsTab = "profile" | "security" | "preferences";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  title: z.string().optional(),
  bio: z.string().max(300, "Bio must be under 300 characters").optional(),
  university: z.string().optional(),
  location: z.string().optional(),
  portfolio: z.string().url("Please enter a valid URL (e.g. https://domain.com)").or(z.literal("")).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

type AccountSettingsWorkspaceProps = {
  initialUser: MockUser;
};

export function AccountSettingsWorkspace({ initialUser }: AccountSettingsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | undefined>(
    initialUser.profileImageUrl || undefined,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [skills, setSkills] = useState<string[]>(
    initialUser.skills?.length
      ? initialUser.skills
      : ["Spring Boot", "Next.js", "PostgreSQL", "JavaScript", "React"],
  );
  const [newSkillInput, setNewSkillInput] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPreferences, setIsSavingPreferences] = useState(false);

  // Preference states
  const [selectedTheme, setSelectedTheme] = useState<"light" | "dark" | "system">("light");
  const [emailNotifications, setEmailNotifications] = useState({
    replies: true,
    acceptances: true,
    events: true,
    digest: false,
  });

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      sileo.error({
        title: "Invalid file type",
        description: "Please select an image file (PNG, JPG, WEBP, or SVG).",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      sileo.error({
        title: "File too large",
        description: "Image size must be less than 5MB.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setAvatarPreviewUrl(result);
      sileo.success({
        title: "Avatar preview updated",
        description: "Click 'Save Changes' below to persist your new profile picture.",
      });
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveAvatar() {
    setAvatarPreviewUrl(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    sileo.info({
      title: "Avatar reset",
      description: "Avatar has been reset to default initials.",
    });
  }

  const authUser = useAuthStore((s) => s.user);

  const initialFullName = authUser
    ? `${authUser.firstName || ""} ${authUser.lastName || ""}`.trim() || authUser.username
    : initialUser.fullName;
  const initialUsername = authUser?.username || initialUser.username;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: initialFullName,
      username: initialUsername,
      title: initialUser.title || "",
      bio: initialUser.bio || "",
      university: initialUser.university || "",
      location: initialUser.location || "",
      portfolio: initialUser.socialLinks?.portfolio || "",
    },
    mode: "onTouched",
  });

  function handleAddSkill() {
    const trimmed = newSkillInput.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      sileo.info({
        title: "Skill already added",
        description: `"${trimmed}" is already in your tech stack list.`,
      });
      return;
    }
    setSkills((prev) => [...prev, trimmed]);
    setNewSkillInput("");
  }

  function handleRemoveSkill(skillToRemove: string) {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  }

  async function onSaveProfile(values: ProfileFormValues) {
    setIsSavingProfile(true);
    try {
      if (authUser) {
        const parts = values.fullName.split(" ");
        const firstName = parts[0] || authUser.firstName;
        const lastName = parts.slice(1).join(" ") || authUser.lastName;
        useAuthStore.getState().setUser({
          ...authUser,
          firstName,
          lastName,
          username: values.username,
        });
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
      sileo.success({
        title: "Profile updated successfully",
        description: "Your public developer information has been updated.",
      });
    } catch {
      sileo.error({
        title: "Failed to update profile",
        description: "An unexpected error occurred while saving your changes.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function onSavePreferences() {
    setIsSavingPreferences(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      sileo.success({
        title: "Preferences saved",
        description: "Notification and display preferences have been updated.",
      });
    } catch {
      sileo.error({
        title: "Failed to save preferences",
        description: "Please try again later.",
      });
    } finally {
      setIsSavingPreferences(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Task 1: IDE-Style Settings Header Frame */}
      <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xs">
        {/* Title Bar with Muted Traffic-Light Dots */}
        <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400/60 border border-rose-300/40" />
            <span className="h-3 w-3 rounded-full bg-amber-400/60 border border-amber-300/40" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/60 border border-emerald-300/40" />
          </div>

          <div className={cn("text-xs font-mono text-slate-500 font-medium", jetbrainsMono.className)}>
            ~/cortex/settings/account.ts
          </div>

          <div className={cn("hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-slate-400", jetbrainsMono.className)}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>workspace // config</span>
          </div>
        </div>

        {/* Header Title Area */}
        <div className="p-5 sm:p-7 space-y-1.5 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#082B63]">
              Account Settings &amp; Credentials
            </h1>
            <Badge className="rounded-full border border-primary/20 bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-semibold shadow-none">
              {initialUser.role.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your developer profile details, security credentials, and platform preferences.
          </p>
        </div>

        {/* Task 2: IDE-Style Tab Bar Navigation */}
        <div className="border-b border-slate-200 bg-slate-50/50 px-4 sm:px-6">
          <nav className="flex space-x-2 overflow-x-auto scrollbar-hide">
            {[
              { id: "profile" as const, fileLabel: "profile.tsx", label: "Profile Information", icon: User },
              { id: "security" as const, fileLabel: "security.ts", label: "Security & Credentials", icon: Shield },
              { id: "preferences" as const, fileLabel: "preferences.json", label: "Preferences", icon: Bell },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-t-xl px-4 py-3 text-xs font-mono font-medium transition-all duration-150 ease-in-out active:scale-[0.98] cursor-pointer whitespace-nowrap border-b-2",
                    isActive
                      ? "border-[#0B3F8C] bg-white text-[#082B63] font-bold shadow-2xs"
                      : "border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100/60",
                    jetbrainsMono.className,
                  )}
                >
                  <Icon size={14} className={isActive ? "text-[#0B3F8C]" : "text-slate-400"} />
                  <span>{tab.fileLabel}</span>
                  <span className="hidden md:inline font-sans text-slate-400 text-[11px]">
                    ({tab.label})
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab 1: Profile Information */}
        {activeTab === "profile" && (
          <div className="p-6 sm:p-8 animate-in fade-in duration-200">
            <form onSubmit={handleSubmit(onSaveProfile)} noValidate className="space-y-6">
              {/* Avatar Header Row with Interactive Upload */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-5">
                <div className="flex items-center gap-4">
                  <UserAvatar
                    name={initialFullName}
                    imageUrl={avatarPreviewUrl}
                    size="lg"
                    className="size-16 sm:size-18 rounded-2xl ring-2 ring-slate-200 bg-white shrink-0 shadow-2xs"
                    fallbackClassName="text-xl sm:text-2xl font-bold text-[#082B63]"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#082B63]">{initialFullName}</p>
                    <p className="text-xs text-slate-500">
                      JPG, PNG, GIF, or WEBP. Maximum file size of 5MB.
                    </p>
                  </div>
                </div>

                {/* Interactive Upload & Remove Actions */}
                <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="avatar-file-upload-input"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-9 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer"
                  >
                    <Upload className="mr-1.5 h-3.5 w-3.5 text-primary" />
                    <span>Upload New Image</span>
                  </Button>
                  {avatarPreviewUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveAvatar}
                      className="h-9 rounded-xl text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50/50 cursor-pointer"
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                      <span>Remove</span>
                    </Button>
                  )}
                </div>
              </div>

              {/* Input Fields Grid */}
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-xs font-semibold text-slate-700">
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    disabled={isSavingProfile}
                    placeholder="Enter your full name"
                    className="h-10 text-xs sm:text-sm rounded-xl border-slate-200 bg-white focus:ring-2 focus:ring-slate-400/20"
                    {...register("fullName")}
                  />
                  {errors.fullName && (
                    <p className="text-xs font-medium text-rose-500">{errors.fullName.message}</p>
                  )}
                </div>

                {/* Username */}
                <div className="space-y-1.5">
                  <Label htmlFor="username" className="text-xs font-semibold text-slate-700">
                    Username
                  </Label>
                  <Input
                    id="username"
                    disabled={isSavingProfile}
                    placeholder="username"
                    className="h-10 text-xs sm:text-sm rounded-xl border-slate-200 bg-white font-mono focus:ring-2 focus:ring-slate-400/20"
                    {...register("username")}
                  />
                  {errors.username && (
                    <p className="text-xs font-medium text-rose-500">{errors.username.message}</p>
                  )}
                </div>

                {/* Email Address (Read-only / verified) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
                      Email Address
                    </Label>
                    <span className="text-[11px] font-mono text-emerald-600 font-semibold">Verified</span>
                  </div>
                  <Input
                    id="email"
                    disabled
                    value={initialUser.email}
                    className="h-10 text-xs sm:text-sm rounded-xl border-slate-200 bg-slate-50/80 text-slate-500 font-mono cursor-not-allowed"
                  />
                </div>

                {/* Title / Headline */}
                <div className="space-y-1.5">
                  <Label htmlFor="title" className="text-xs font-semibold text-slate-700">
                    Professional Title / Focus
                  </Label>
                  <Input
                    id="title"
                    disabled={isSavingProfile}
                    placeholder="e.g. Full-Stack Student Developer"
                    className="h-10 text-xs sm:text-sm rounded-xl border-slate-200 bg-white focus:ring-2 focus:ring-slate-400/20"
                    {...register("title")}
                  />
                </div>

                {/* University */}
                <div className="space-y-1.5">
                  <Label htmlFor="university" className="text-xs font-semibold text-slate-700">
                    University / Institute
                  </Label>
                  <div className="relative">
                    <GraduationCap className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="university"
                      disabled={isSavingProfile}
                      placeholder="e.g. Setec Institute"
                      className="h-10 pl-9 text-xs sm:text-sm rounded-xl border-slate-200 bg-white focus:ring-2 focus:ring-slate-400/20"
                      {...register("university")}
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-1.5">
                  <Label htmlFor="location" className="text-xs font-semibold text-slate-700">
                    Location
                  </Label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="location"
                      disabled={isSavingProfile}
                      placeholder="e.g. Phnom Penh, Cambodia"
                      className="h-10 pl-9 text-xs sm:text-sm rounded-xl border-slate-200 bg-white focus:ring-2 focus:ring-slate-400/20"
                      {...register("location")}
                    />
                  </div>
                </div>
              </div>

              {/* Portfolio URL */}
              <div className="space-y-1.5">
                <Label htmlFor="portfolio" className="text-xs font-semibold text-slate-700">
                  Portfolio / Website URL
                </Label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="portfolio"
                    disabled={isSavingProfile}
                    placeholder="https://yourportfolio.dev"
                    className="h-10 pl-9 text-xs sm:text-sm rounded-xl border-slate-200 bg-white font-mono focus:ring-2 focus:ring-slate-400/20"
                    {...register("portfolio")}
                  />
                </div>
                {errors.portfolio && (
                  <p className="text-xs font-medium text-rose-500">{errors.portfolio.message}</p>
                )}
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <Label htmlFor="bio" className="text-xs font-semibold text-slate-700">
                  Biography
                </Label>
                <Textarea
                  id="bio"
                  disabled={isSavingProfile}
                  rows={3}
                  placeholder="Share a brief overview of your background, learning focus, and goals..."
                  className="rounded-xl border-slate-200 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-slate-400/20"
                  {...register("bio")}
                />
                {errors.bio && (
                  <p className="text-xs font-medium text-rose-500">{errors.bio.message}</p>
                )}
              </div>

              {/* Tech Stack Pills Editor */}
              <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-slate-700">
                    Tech Stack &amp; Skills
                  </Label>
                  <span className={cn("text-xs font-mono text-slate-400", jetbrainsMono.className)}>
                    {skills.length} skills
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-800 shadow-2xs",
                        jetbrainsMono.className,
                      )}
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-slate-400 hover:text-rose-500 cursor-pointer"
                        aria-label={`Remove ${skill}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                {/* Add Skill Input */}
                <div className="flex items-center gap-2 pt-1 max-w-sm">
                  <Input
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add skill (e.g. Docker, Tailwind)..."
                    className="h-8 text-xs rounded-lg border-slate-200 bg-white font-mono"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddSkill}
                    className="h-8 rounded-lg border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    <span>Add</span>
                  </Button>
                </div>
              </div>

              {/* Task 3: Prominent Save Changes Button */}
              <div className="flex justify-end pt-3 border-t border-slate-100">
                <Button
                  type="submit"
                  disabled={isSavingProfile}
                  className="h-10 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white px-6 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer"
                >
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      <span>Saving profile...</span>
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: Security & Credentials */}
        {activeTab === "security" && (
          <div className="p-6 sm:p-8 animate-in fade-in duration-200">
            <ChangePasswordForm />
          </div>
        )}

        {/* Tab 3: Preferences */}
        {activeTab === "preferences" && (
          <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            {/* Theme Preference */}
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-bold text-[#082B63]">Appearance &amp; Theme</h3>
                <p className="text-xs text-slate-500">
                  Select your preferred IDE dashboard visual theme.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                <button
                  type="button"
                  onClick={() => setSelectedTheme("light")}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    selectedTheme === "light"
                      ? "border-[#0B3F8C] bg-blue-50/40 ring-2 ring-[#0B3F8C]/10"
                      : "border-slate-200 bg-white hover:bg-slate-50",
                  )}
                >
                  <div className="flex size-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-amber-500">
                    <Sun className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-900">Light Workspace</p>
                    <p className="text-[11px] text-slate-500">Active platform default</p>
                  </div>
                  {selectedTheme === "light" && (
                    <Check className="h-4 w-4 text-[#0B3F8C]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTheme("dark")}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    selectedTheme === "dark"
                      ? "border-[#0B3F8C] bg-blue-50/40 ring-2 ring-[#0B3F8C]/10"
                      : "border-slate-200 bg-white hover:bg-slate-50",
                  )}
                >
                  <div className="flex size-9 items-center justify-center rounded-xl bg-slate-900 text-slate-300">
                    <Moon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-900">Dark Workspace</p>
                    <p className="text-[11px] text-slate-500">Theme preview mode</p>
                  </div>
                  {selectedTheme === "dark" && (
                    <Check className="h-4 w-4 text-[#0B3F8C]" />
                  )}
                </button>
              </div>
            </div>

            {/* Notification Toggles */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-[#082B63]">Notification Preferences</h3>
                <p className="text-xs text-slate-500">
                  Control how and when you receive community updates and activity alerts.
                </p>
              </div>

              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
                {[
                  {
                    key: "replies" as const,
                    title: "Question Answers & Replies",
                    desc: "Receive alerts when someone answers or comments on your questions.",
                  },
                  {
                    key: "acceptances" as const,
                    title: "Answer Accepted Notifications",
                    desc: "Get notified when an author or instructor marks your answer as accepted.",
                  },
                  {
                    key: "events" as const,
                    title: "Events & Hackathons Alerts",
                    desc: "Receive reminders 24 hours before registered workshops or hackathon sessions.",
                  },
                  {
                    key: "digest" as const,
                    title: "Weekly Developer Digest",
                    desc: "Weekly summary of top community questions, trending topics, and leaderboard ranking.",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between p-4 hover:bg-slate-50/60 cursor-pointer transition-colors"
                  >
                    <div className="space-y-0.5 pr-4">
                      <p className="text-xs font-bold text-slate-800">{item.title}</p>
                      <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={emailNotifications[item.key]}
                      onChange={(e) =>
                        setEmailNotifications((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="size-4 rounded border-slate-300 text-[#0B3F8C] focus:ring-[#0B3F8C]"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Save Preferences Button */}
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <Button
                type="button"
                onClick={onSavePreferences}
                disabled={isSavingPreferences}
                className="h-10 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white px-6 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer"
              >
                {isSavingPreferences ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Saving preferences...</span>
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    <span>Save Preferences</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
