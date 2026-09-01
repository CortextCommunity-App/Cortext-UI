"use client";

import { useState, useRef } from "react";
import { sileo } from "sileo";
import {
  Camera,
  FloppyDisk,
  GraduationCap,
  LinkSimple,
  MapPin,
  Plus,
  Tag,
  User,
  X,
} from "@phosphor-icons/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/users/UserAvatar";
import {
  profileService,
  type UserProfile,
  type UpdateProfileRequest,
} from "@/services/profile.service";
import { useAuthStore } from "@/store/useAuthStore";

type EditProfileModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: UserProfile;
  onProfileUpdated?: (updated: UserProfile) => void;
};

export function EditProfileModal({
  open,
  onOpenChange,
  profile,
  onProfileUpdated,
}: EditProfileModalProps) {
  const setUser = useAuthStore((state) => state.setUser);
  const authUser = useAuthStore((state) => state.user);

  const [fullName, setFullName] = useState(profile.fullName || "");
  const [username, setUsername] = useState(profile.username || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [university, setUniversity] = useState(profile.university || profile.department || "");
  const [location, setLocation] = useState(profile.location || "");
  const [portfolioUrl, setPortfolioUrl] = useState(profile.portfolioUrl || "");
  const [skills, setSkills] = useState<string[]>(profile.skills || []);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(profile.avatarUrl);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddSkill = () => {
    const trimmed = newSkillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
      setNewSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const url = URL.createObjectURL(file);
      setAvatarPreview(url);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      sileo.error({ title: "Validation Error", description: "Full name is required." });
      return;
    }

    setIsSaving(true);
    try {
      let uploadedAvatarUrl = profile.avatarUrl;

      // Upload avatar if changed
      if (avatarFile) {
        uploadedAvatarUrl = await profileService.uploadAvatar(avatarFile);
        if (uploadedAvatarUrl) {
          setAvatarPreview(uploadedAvatarUrl);
        }
      }

      const updatePayload: UpdateProfileRequest = {
        fullName: fullName.trim(),
        username: username.trim() || undefined,
        bio: bio.trim() || undefined,
        university: university.trim() || undefined,
        location: location.trim() || undefined,
        portfolioUrl: portfolioUrl.trim() || undefined,
        skills,
        avatarUrl: uploadedAvatarUrl,
      };

      const updated = await profileService.updateMyProfile(updatePayload);

      // Sync Zustand Auth Store
      if (authUser) {
        const parts = fullName.trim().split(" ");
        const firstName = parts[0];
        const lastName = parts.slice(1).join(" ");
        setUser({
          ...authUser,
          firstName,
          lastName,
          username: username.trim() || authUser.username,
          avatar: updated.avatarUrl || uploadedAvatarUrl || authUser.avatar,
          profileImageUrl: updated.avatarUrl || uploadedAvatarUrl || authUser.profileImageUrl,
        });
      }

      sileo.success({
        title: "Profile Updated",
        description: "Your profile changes have been saved successfully.",
      });

      onProfileUpdated?.(updated);
      onOpenChange(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not save profile changes.";
      sileo.error({
        title: "Update Failed",
        description: msg,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl sm:rounded-3xl p-6">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-xl font-bold text-[#082B63]">
            Edit Profile
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Update your public profile, tech stack, and community details.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-5 pt-2">
          {/* Avatar Section */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="relative group">
              <UserAvatar
                name={fullName || profile.fullName}
                imageUrl={avatarPreview}
                size="lg"
                className="h-16 w-16 ring-2 ring-white shadow-xs rounded-2xl"
                fallbackClassName="text-lg font-bold text-[#082B63]"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                title="Change Avatar"
              >
                <Camera size={20} weight="bold" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            <div className="space-y-1 flex-1">
              <p className="text-xs font-semibold text-[#082B63]">Profile Avatar</p>
              <p className="text-[11px] text-slate-400">JPG, PNG, or GIF up to 5MB.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="h-7 text-xs rounded-lg border-slate-200 mt-1"
              >
                Upload New Image
              </Button>
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
                <User size={13} />
                <span>Full Name</span>
              </Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Mengheak Pheng"
                className="h-9 rounded-xl text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
                <span>Username</span>
              </Label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. mengheak"
                className="h-9 rounded-xl text-xs"
              />
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-[#082B63]">Bio & About</Label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the community about your interests and learning goals..."
              rows={3}
              className="rounded-xl text-xs resize-none"
            />
          </div>

          {/* Education & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
                <GraduationCap size={14} />
                <span>University / Department</span>
              </Label>
              <Input
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g. Setec Institute"
                className="h-9 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
                <MapPin size={14} />
                <span>Location</span>
              </Label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Phnom Penh, Cambodia"
                className="h-9 rounded-xl text-xs"
              />
            </div>
          </div>

          {/* Links */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
              <LinkSimple size={14} />
              <span>Portfolio / Website URL</span>
            </Label>
            <Input
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://yourportfolio.dev"
              className="h-9 rounded-xl text-xs"
            />
          </div>

          {/* Skills / Tech Stack Tags */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-[#082B63] flex items-center gap-1">
              <Tag size={13} />
              <span>Skills & Tech Stack ({skills.length})</span>
            </Label>

            <div className="flex gap-1.5">
              <Input
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Type skill (e.g. Java, Next.js) and hit Add..."
                className="h-8 rounded-xl text-xs"
              />
              <Button
                type="button"
                onClick={handleAddSkill}
                size="sm"
                className="h-8 px-3 rounded-xl bg-blue-50 text-[#0B3F8C] hover:bg-blue-100 text-xs font-semibold"
              >
                <Plus size={13} className="mr-1" />
                Add
              </Button>
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="secondary"
                    className="gap-1 px-2.5 py-0.5 rounded-lg text-xs bg-slate-100 text-slate-700 hover:bg-slate-200"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X size={11} weight="bold" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving || !fullName.trim()}
              className="rounded-xl bg-[#0B3F8C] hover:bg-[#082B63] text-white text-xs font-semibold gap-1.5 shadow-xs"
            >
              <FloppyDisk size={15} weight="bold" />
              <span>{isSaving ? "Saving..." : "Save Changes"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditProfileModal;
