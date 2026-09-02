"use client";

/* eslint-disable @next/next/no-img-element */

import { useMemo, useState, useRef } from "react";
import { MagnifyingGlass, UsersThree, X } from "@phosphor-icons/react";
import { Camera, X as CloseIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/users/UserAvatar";
import type { MockUser } from "@/lib/mock-users";
import { cn } from "@/lib/utils";

type CreateGroupDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUser: Pick<MockUser, "id" | "fullName">;
  availableUsers: MockUser[];
  onCreateGroup: (input: {
    title: string;
    description?: string;
    topic?: string;
    avatarUrl?: string;
    memberIds: string[];
  }) => boolean;
};

const presetAvatarColors = [
  { id: "preset-blue", label: "Blue", bg: "bg-blue-500", url: "/avatars/student-next.svg" },
  { id: "preset-emerald", label: "Emerald", bg: "bg-emerald-500", url: "/avatars/student-design.svg" },
  { id: "preset-purple", label: "Purple", bg: "bg-purple-500", url: "/avatars/instructor-database.svg" },
  { id: "preset-amber", label: "Amber", bg: "bg-amber-500", url: "/avatars/instructor-backend.svg" },
  { id: "preset-rose", label: "Rose", bg: "bg-rose-500", url: "/avatars/instructor-web.svg" },
] as const;

export function CreateGroupDialog({
  open,
  onOpenChange,
  currentUser,
  availableUsers,
  onCreateGroup,
}: CreateGroupDialogProps) {
  const [groupTitle, setGroupTitle] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupTopic, setGroupTopic] = useState("");
  const [groupMemberQuery, setGroupMemberQuery] = useState("");
  const [selectedGroupMemberIds, setSelectedGroupMemberIds] = useState<string[]>([]);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [createGroupError, setCreateGroupError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredAvailableGroupMembers = useMemo(() => {
    const normalizedQuery = groupMemberQuery.trim().toLowerCase();

    return availableUsers.filter((user) => {
      if (selectedGroupMemberIds.includes(user.id)) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return [user.fullName, user.title, user.role, ...user.skills]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [availableUsers, groupMemberQuery, selectedGroupMemberIds]);

  function handleFileSelect(file: File) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setAvatarPreview(result);
    };
    reader.readAsDataURL(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleClearAvatar(e: React.MouseEvent) {
    e.stopPropagation();
    setAvatarPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleToggleCreateGroupMember(memberId: string) {
    setSelectedGroupMemberIds((currentIds) =>
      currentIds.includes(memberId)
        ? currentIds.filter((currentId) => currentId !== memberId)
        : [...currentIds, memberId],
    );
    setCreateGroupError(null);
  }

  function resetState() {
    setGroupTitle("");
    setGroupDescription("");
    setGroupTopic("");
    setGroupMemberQuery("");
    setSelectedGroupMemberIds([]);
    setAvatarPreview(null);
    setCreateGroupError(null);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetState();
    }

    onOpenChange(nextOpen);
  }

  function handleCreateGroup() {
    if (!groupTitle.trim()) {
      setCreateGroupError("Add a group name before creating the chat.");
      return;
    }

    if (selectedGroupMemberIds.length < 2) {
      setCreateGroupError("Select at least two members to start a group chat.");
      return;
    }

    const created = onCreateGroup({
      title: groupTitle,
      description: groupDescription,
      topic: groupTopic,
      avatarUrl: avatarPreview || undefined,
      memberIds: selectedGroupMemberIds,
    });

    if (!created) {
      setCreateGroupError("We could not create the group chat.");
      return;
    }

    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-5xl p-0">
        <div className="flex max-h-[85dvh] min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>Create group chat</DialogTitle>
            <DialogDescription>
              Start a study group, choose a shared avatar, and add members without leaving the messages page.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-hidden">
            <div className="grid h-full min-h-0 gap-0 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="scrollbar-hide min-h-0 overflow-y-auto border-b border-[#E9EEF5] px-5 py-4 lg:border-b-0 lg:border-r lg:px-6">
                <div className="space-y-4">
                  {/* Group Avatar Section */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-[#082B63]">Group avatar</Label>

                    <div className="flex flex-col items-center justify-center rounded-[22px] border border-[#E3ECF8] bg-[linear-gradient(180deg,#FFFFFF_0%,#F6FAFF_100%)] p-5">
                      {/* Centered Circular Dropzone / Preview */}
                      <div className="relative">
                        {avatarPreview ? (
                          <div className="relative h-24 w-24">
                            <img
                              src={avatarPreview}
                              alt="Group avatar preview"
                              className="h-full w-full rounded-full object-cover ring-2 ring-[#0B3F8C]/20 shadow-sm"
                            />
                            <button
                              type="button"
                              onClick={handleClearAvatar}
                              className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#082B63] text-white shadow-md transition-colors hover:bg-destructive"
                              aria-label="Clear image"
                            >
                              <CloseIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => fileInputRef.current?.click()}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                            }}
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            className={cn(
                              "w-24 h-24 rounded-full border-2 border-dashed border-border bg-muted/50 flex flex-col items-center justify-center cursor-pointer hover:bg-muted transition-colors",
                              isDragging && "border-[#0B3F8C] bg-[#EEF5FF]",
                            )}
                          >
                            <Camera className="h-6 w-6 text-muted-foreground" />
                            <span className="mt-1 text-[11px] font-medium text-muted-foreground">
                              Upload
                            </span>
                          </div>
                        )}

                        {/* Hidden file input */}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </div>

                      <p className="mt-2 text-center text-xs text-[#1F2937]/58">
                        Drag and drop an image or click to upload
                      </p>

                      {/* Quick-select fallback preset avatars */}
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-[11px] font-medium text-[#1F2937]/60">Preset:</span>
                        <div className="flex items-center gap-1.5">
                          {presetAvatarColors.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setAvatarPreview(preset.url)}
                              className={cn(
                                "relative h-7 w-7 rounded-full p-0.5 transition hover:scale-105",
                                avatarPreview === preset.url
                                  ? "ring-2 ring-[#0B3F8C] ring-offset-1"
                                  : "opacity-70 hover:opacity-100",
                              )}
                              title={preset.label}
                            >
                              <img
                                src={preset.url}
                                alt={preset.label}
                                className="h-full w-full rounded-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <div className="space-y-2">
                      <Label htmlFor="group-name">Group name</Label>
                      <Input
                        id="group-name"
                        value={groupTitle}
                        onChange={(event) => {
                          setGroupTitle(event.target.value);
                          setCreateGroupError(null);
                        }}
                        placeholder="Frontend Build Circle"
                        className="h-11 rounded-2xl border-[#DCE7F5] bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="group-topic">Topic or category</Label>
                      <Input
                        id="group-topic"
                        value={groupTopic}
                        onChange={(event) => setGroupTopic(event.target.value)}
                        placeholder="Landing Page Review"
                        className="h-11 rounded-2xl border-[#DCE7F5] bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="group-description">Description</Label>
                      <textarea
                        id="group-description"
                        value={groupDescription}
                        onChange={(event) => setGroupDescription(event.target.value)}
                        rows={4}
                        placeholder="Short summary for what the group is working on."
                        className="scrollbar-hide min-h-[108px] w-full rounded-2xl border border-[#DCE7F5] bg-white px-4 py-3 text-sm leading-6 text-[#082B63] outline-none focus:border-[#0B3F8C] focus:ring-2 focus:ring-[#0B3F8C]/12"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex h-full min-h-0 flex-col overflow-hidden px-5 py-4 lg:px-6">
                <div className="shrink-0 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#082B63]">Members</p>
                      <p className="mt-1 text-xs leading-5 text-[#1F2937]/58">
                        {currentUser.fullName} will be added automatically. Pick at least two more members.
                      </p>
                    </div>
                    <span className="rounded-full border border-[#D7E6FB] bg-[#EAF2FF] px-3 py-1 text-[11px] font-semibold text-[#0B3F8C]">
                      {selectedGroupMemberIds.length + 1} selected
                    </span>
                  </div>

                  <div className="relative">
                    <MagnifyingGlass
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6FA8DC]"
                    />
                    <Input
                      value={groupMemberQuery}
                      onChange={(event) => setGroupMemberQuery(event.target.value)}
                      placeholder="Search members by name, role, or skill"
                      className="h-11 rounded-full border-[#DCE7F5] bg-white pl-11 pr-4"
                    />
                  </div>

                  <div className="scrollbar-hide max-h-[84px] overflow-y-auto">
                    <div className="flex flex-wrap gap-2">
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#D7E6FB] bg-[#EEF5FF] px-3 py-1.5 text-xs font-semibold text-[#0B3F8C]">
                        <UsersThree size={13} weight="fill" />
                        <span>{currentUser.fullName} (You)</span>
                      </div>
                      {selectedGroupMemberIds.map((memberId) => {
                        const member = availableUsers.find((user) => user.id === memberId);

                        if (!member) {
                          return null;
                        }

                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => handleToggleCreateGroupMember(member.id)}
                            className="inline-flex items-center gap-2 rounded-full border border-[#D7E6FB] bg-[#EAF2FF] px-3 py-1.5 text-xs font-semibold text-[#0B3F8C]"
                          >
                            <span>{member.fullName}</span>
                            <X size={12} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] border border-[#E7EEF8] bg-[linear-gradient(180deg,#FFFFFF_0%,#FBFDFF_100%)]">
                  <div className="border-b border-[#EDF2F8] px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0B3F8C]/58">
                      Available members
                    </p>
                  </div>
                  <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto p-3">
                    <div className="space-y-2">
                      {filteredAvailableGroupMembers.length > 0 ? (
                        filteredAvailableGroupMembers.map((member) => (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => handleToggleCreateGroupMember(member.id)}
                            className="flex w-full items-center gap-3 rounded-[20px] border border-[#E7EEF8] bg-[#FBFDFF] px-3 py-3 text-left transition hover:border-[#D7E4F5] hover:bg-white"
                          >
                            <UserAvatar
                              name={member.fullName}
                              imageUrl={member.profileImageUrl}
                              size="md"
                              className="h-10 w-10"
                              fallbackClassName="text-xs font-bold"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-[#082B63]">
                                {member.fullName}
                              </p>
                              <p className="truncate text-xs text-[#1F2937]/58">
                                {member.title}
                              </p>
                            </div>
                            <span className="rounded-full border border-[#E9EEF5] bg-white px-2.5 py-1 text-[10px] font-medium text-[#5A6B85]">
                              {member.role}
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="rounded-[20px] border border-dashed border-[#D7E4F5] bg-[#FBFDFF] px-4 py-4 text-sm leading-6 text-[#1F2937]/58">
                          No community users match this search.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {createGroupError ? (
                  <p className="mt-3 shrink-0 text-xs font-medium text-[#F58220]">
                    {createGroupError}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="h-10 rounded-2xl border-[#E9EEF5] bg-white px-4 text-[#082B63] hover:bg-[#E9EEF5]/60"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCreateGroup}
              className="h-10 rounded-2xl bg-[#0B2A5B] px-4 text-white hover:bg-[#082B63]"
            >
              <UsersThree size={17} weight="fill" />
              <span>Create Group</span>
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
