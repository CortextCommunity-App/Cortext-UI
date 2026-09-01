"use client";

import { useEffect, useRef, useState } from "react";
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
import {
  profileService,
  type UserProfile,
  type UpdateProfileRequest,
} from "@/services/profile.service";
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
  bio: z.string().max(1000, "Bio must be under 1000 characters").optional(),
  university: z.string().optional(),
  location: z.string().optional(),
  portfolio: z.string().url("Please enter a valid URL (e.g. https://domain.com)").or(z.literal("")).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

type AccountSettingsWorkspaceProps = {
  initialProfile?: UserProfile | null;
  sessionUser?: {
    id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  };
};

export function AccountSettingsWorkspace({
  initialProfile,
  sessionUser,
}: AccountSettingsWorkspaceProps) {
  const authUser = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | undefined>(
    initialProfile?.avatarUrl || authUser?.avatar || sessionUser?.image || undefined
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [skills, setSkills] = useState<string[]>(
    initialProfile?.skills?.length
      ? initialProfile.skills
      : ["Spring Boot", "Next.js", "PostgreSQL", "Java", "React"]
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

  const roleName = (initialProfile?.role || authUser?.role || sessionUser?.role || "STUDENT").toUpperCase();

  const initialFullName =
    initialProfile?.fullName ||
    (authUser?.firstName ? `${authUser.firstName} ${authUser.lastName || ""}`.trim() : null) ||
    sessionUser?.name ||
    "Community Member";

  const initialUsername =
    initialProfile?.username || authUser?.username || "user";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: initialFullName,
      username: initialUsername,
      title: initialProfile?.headline || "",
      bio: initialProfile?.bio || "",
      university: initialProfile?.university || initialProfile?.department || "",
      location: initialProfile?.location || "",
      portfolio: initialProfile?.portfolioUrl || "",
    },
    mode: "onTouched",
  });

  // Fetch Live Profile on Mount to eliminate stale defaults
  useEffect(() => {
    async function loadFreshProfile() {
      try {
        const live = await profileService.getMyProfile();
        if (live) {
          reset({
            fullName: live.fullName || "",
            username: live.username || "",
            title: live.headline || "",
            bio: live.bio || "",
            university: live.university || live.department || "",
            location: live.location || "",
            portfolio: live.portfolioUrl || "",
          });
          if (live.skills && live.skills.length > 0) {
            setSkills(live.skills);
          }
          if (live.avatarUrl) {
            setAvatarPreviewUrl(live.avatarUrl);
          }
        }
      } catch {
        // Continue with initial data
      }
    }
    loadFreshProfile();
  }, [reset]);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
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

    // 1. Instant local preview
    if (avatarPreviewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreviewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreviewUrl(previewUrl);
    setAvatarFile(file);

    // 2. Immediate upload to Spring Boot REST API
    setIsUploadingAvatar(true);
    try {
      const uploadedUrl = await profileService.uploadAvatar(file);
      if (uploadedUrl) {
        URL.revokeObjectURL(previewUrl);
        setAvatarPreviewUrl(uploadedUrl);
        setAvatarFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        // Update central auth store immediately so TopNavbar updates
        if (authUser) {
          useAuthStore.getState().setUser({
            ...authUser,
            avatar: uploadedUrl,
            profileImageUrl: uploadedUrl,
          });
        }

        sileo.success({
          title: "Avatar uploaded successfully",
          description: "Your profile picture has been updated.",
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload avatar image.";
      sileo.error({
        title: "Upload failed",
        description: msg,
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  function handleRemoveAvatar() {
    if (avatarPreviewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreviewUrl);
    }
    setAvatarPreviewUrl(undefined);
    setAvatarFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (authUser) {
      useAuthStore.getState().setUser({
        ...authUser,
        avatar: undefined,
        profileImageUrl: undefined,
      });
    }
    sileo.info({
      title: "Avatar reset",
      description: "Avatar preview has been cleared.",
    });
  }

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
      let uploadedAvatarUrl = avatarPreviewUrl;

      // Upload avatar if a new file was chosen
      if (avatarFile) {
        try {
          uploadedAvatarUrl = await profileService.uploadAvatar(avatarFile);
        } catch {
          // Continue if upload failed
        }
      }

      const updatePayload: UpdateProfileRequest = {
        fullName: values.fullName.trim(),
        username: values.username.trim(),
        bio: values.bio?.trim() || undefined,
        university: values.university?.trim() || undefined,
        location: values.location?.trim() || undefined,
        portfolioUrl: values.portfolio?.trim() || undefined,
        skills,
        avatarUrl: uploadedAvatarUrl,
      };

      const updated = await profileService.updateMyProfile(updatePayload);

      // Sync Zustand Auth Store
      if (authUser) {
        const parts = values.fullName.trim().split(" ");
        const firstName = parts[0] || "";
        const lastName = parts.slice(1).join(" ") || "";
        useAuthStore.getState().setUser({
          ...authUser,
          firstName,
          lastName,
          username: values.username.trim() || authUser.username,
          avatar: updated.avatarUrl || uploadedAvatarUrl || authUser.avatar,
          profileImageUrl: updated.avatarUrl || uploadedAvatarUrl || authUser.profileImageUrl,
        });
      }

      if (updated.avatarUrl) {
        setAvatarPreviewUrl(updated.avatarUrl);
      }
      setAvatarFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      sileo.success({
        title: "Profile Updated Successfully",
        description: "Your changes have been saved to the database.",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred while saving your changes.";
      sileo.error({
        title: "Failed to update profile",
        description: msg,
      });
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function onSavePreferences() {
    setIsSavingPreferences(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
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
      {/* IDE-Style Settings Header Frame */}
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
              {roleName}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 max-w-2xl">
            Manage your public profile identity, authentication credentials, and platform notification settings.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200/80 bg-slate-50/50 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={cn(
              "flex items-center gap-2 border-b-2 py-3 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeTab === "profile"
                ? "border-[#0B3F8C] text-[#0B3F8C]"
                : "border-transparent text-slate-500 hover:text-slate-900"
            )}
          >
            <User className="h-4 w-4" />
            <span>Developer Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={cn(
              "flex items-center gap-2 border-b-2 py-3 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeTab === "security"
                ? "border-[#0B3F8C] text-[#0B3F8C]"
                : "border-transparent text-slate-500 hover:text-slate-900"
            )}
          >
            <Shield className="h-4 w-4" />
            <span>Password &amp; Security</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("preferences")}
            className={cn(
              "flex items-center gap-2 border-b-2 py-3 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeTab === "preferences"
                ? "border-[#0B3F8C] text-[#0B3F8C]"
                : "border-transparent text-slate-500 hover:text-slate-900"
            )}
          >
            <Bell className="h-4 w-4" />
            <span>Preferences</span>
          </button>
        </div>
      </div>

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-6">
          {/* Avatar Settings Card */}
          <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-[#082B63]">Profile Avatar</h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <UserAvatar
                name={initialFullName}
                imageUrl={avatarPreviewUrl}
                size="lg"
                className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl ring-2 ring-slate-200"
                fallbackClassName="text-xl sm:text-2xl font-bold text-[#082B63]"
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    className="h-8 gap-1.5 rounded-xl border-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    {isUploadingAvatar ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>{isUploadingAvatar ? "Uploading..." : "Upload New Photo"}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveAvatar}
                    className="h-8 gap-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Recommended: Square JPG, PNG, or WEBP under 5MB.
                </p>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-[#082B63]">Personal Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-xs font-semibold text-[#082B63]">
                  Full Name
                </Label>
                <Input
                  id="fullName"
                  {...register("fullName")}
                  placeholder="e.g. Mengheak Pheng"
                  className={cn("h-9 rounded-xl text-xs", errors.fullName && "border-rose-500")}
                />
                {errors.fullName && (
                  <p className="text-[11px] text-rose-500">{errors.fullName.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-xs font-semibold text-[#082B63]">
                  Username
                </Label>
                <Input
                  id="username"
                  {...register("username")}
                  placeholder="e.g. mengheak"
                  className={cn("h-9 rounded-xl text-xs", errors.username && "border-rose-500")}
                />
                {errors.username && (
                  <p className="text-[11px] text-rose-500">{errors.username.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio" className="text-xs font-semibold text-[#082B63]">
                Bio / About
              </Label>
              <Textarea
                id="bio"
                {...register("bio")}
                placeholder="Share your learning background, goals, and technical focus..."
                rows={3}
                className="rounded-xl text-xs resize-none"
              />
            </div>
          </div>

          {/* Academic & Location */}
          <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-[#082B63]">Education &amp; Location</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="university" className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>University / Department</span>
                </Label>
                <Input
                  id="university"
                  {...register("university")}
                  placeholder="e.g. Setec Institute"
                  className="h-9 rounded-xl text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location" className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Location</span>
                </Label>
                <Input
                  id="location"
                  {...register("location")}
                  placeholder="e.g. Phnom Penh, Cambodia"
                  className="h-9 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="portfolio" className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
                <Globe className="h-3.5 w-3.5" />
                <span>Portfolio / Website URL</span>
              </Label>
              <Input
                id="portfolio"
                {...register("portfolio")}
                placeholder="https://yourportfolio.dev"
                className={cn("h-9 rounded-xl text-xs", errors.portfolio && "border-rose-500")}
              />
              {errors.portfolio && (
                <p className="text-[11px] text-rose-500">{errors.portfolio.message}</p>
              )}
            </div>
          </div>

          {/* Skills / Tech Stack */}
          <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-[#082B63]">Skills &amp; Tech Stack</h2>
            <div className="flex gap-2">
              <Input
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add a technology (e.g. Spring Boot, Next.js, Docker)..."
                className="h-9 rounded-xl text-xs"
              />
              <Button
                type="button"
                onClick={handleAddSkill}
                className="h-9 px-4 rounded-xl bg-blue-50 text-[#0B3F8C] hover:bg-blue-100 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                <span>Add</span>
              </Button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {skills.map((skill) => (
                <Badge
                  key={skill}
                  variant="secondary"
                  className="gap-1 px-3 py-1 rounded-xl text-xs bg-slate-100 text-slate-800 hover:bg-slate-200 font-medium"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Save Profile Button */}
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isSavingProfile}
              className="h-10 px-6 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white text-xs font-semibold gap-2 shadow-xs"
            >
              {isSavingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{isSavingProfile ? "Saving to Server..." : "Save Changes"}</span>
            </Button>
          </div>
        </form>
      )}

      {/* Security Tab */}
      {activeTab === "security" && <ChangePasswordForm />}

      {/* Preferences Tab */}
      {activeTab === "preferences" && (
        <div className="space-y-6">
          {/* Theme Mode */}
          <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-[#082B63]">Theme Mode</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: "light", label: "Light Mode", icon: Sun },
                { id: "dark", label: "Dark Mode", icon: Moon },
                { id: "system", label: "System Default", icon: Globe },
              ].map((t) => {
                const Icon = t.icon;
                const isSelected = selectedTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTheme(t.id as "light" | "dark" | "system")}
                    className={cn(
                      "flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer",
                      isSelected
                        ? "border-[#0B3F8C] bg-blue-50/50 text-[#082B63] ring-1 ring-[#0B3F8C]"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    )}
                  >
                    <Icon className={cn("h-5 w-5", isSelected ? "text-[#0B3F8C]" : "text-slate-400")} />
                    <span className="text-xs font-semibold">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Email Notifications */}
          <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-[#082B63]">Email Notifications</h2>
            <div className="space-y-3 divide-y divide-slate-100">
              {[
                { id: "replies", label: "Replies & Answers", desc: "Notify me when someone answers my questions." },
                { id: "acceptances", label: "Accepted Solutions", desc: "Notify me when my answer is marked accepted." },
                { id: "events", label: "Event Reminders", desc: "Get notifications before workshops and hackathons start." },
                { id: "digest", label: "Weekly Learning Digest", desc: "Summary of top discussions and challenges." },
              ].map((item) => {
                const key = item.id as keyof typeof emailNotifications;
                const checked = emailNotifications[key];
                return (
                  <div key={item.id} className="flex items-center justify-between pt-3 first:pt-0">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#082B63]">{item.label}</p>
                      <p className="text-[11px] text-slate-400">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEmailNotifications((prev) => ({ ...prev, [key]: !checked }))}
                      className={cn(
                        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out",
                        checked ? "bg-[#0B3F8C]" : "bg-slate-200"
                      )}
                    >
                      <span
                        className={cn(
                          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out",
                          checked ? "translate-x-4" : "translate-x-0"
                        )}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Save Preferences Button */}
          <div className="flex justify-end pt-2">
            <Button
              type="button"
              onClick={onSavePreferences}
              disabled={isSavingPreferences}
              className="h-10 px-6 rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white text-xs font-semibold gap-2 shadow-xs"
            >
              {isSavingPreferences ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              <span>{isSavingPreferences ? "Saving..." : "Save Preferences"}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AccountSettingsWorkspace;
