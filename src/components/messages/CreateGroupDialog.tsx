"use client";

import { useMemo, useState } from "react";
import { Check, MagnifyingGlass, UsersThree, X } from "@phosphor-icons/react";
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
import { getMockUserById, type MockUser } from "@/lib/mock-users";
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

const groupAvatarOptions = [
  { id: "avatar-web", label: "Web Studio", imageUrl: "/avatars/instructor-web.svg" },
  { id: "avatar-backend", label: "Backend Lab", imageUrl: "/avatars/instructor-backend.svg" },
  { id: "avatar-data", label: "Data Crew", imageUrl: "/avatars/instructor-database.svg" },
  { id: "avatar-next", label: "Next Squad", imageUrl: "/avatars/student-next.svg" },
  { id: "avatar-java", label: "Java Team", imageUrl: "/avatars/student-java.svg" },
  { id: "avatar-design", label: "Design Group", imageUrl: "/avatars/student-design.svg" },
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
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string>(
    groupAvatarOptions[0].imageUrl,
  );
  const [createGroupError, setCreateGroupError] = useState<string | null>(null);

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
    setSelectedAvatarUrl(groupAvatarOptions[0].imageUrl);
    setCreateGroupError(null);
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
      avatarUrl: selectedAvatarUrl,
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
              Start a mock study group, choose a shared avatar, and add members without leaving the messages page.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-hidden">
            <div className="grid h-full min-h-0 gap-0 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="scrollbar-hide min-h-0 overflow-y-auto border-b border-[#E9EEF5] px-5 py-4 lg:border-b-0 lg:border-r lg:px-6">
                <div className="space-y-4">
                  <div className="space-y-3">
                    <Label>Group avatar</Label>
                    <div className="flex items-center gap-3 rounded-[22px] border border-[#E3ECF8] bg-[linear-gradient(180deg,#FFFFFF_0%,#F6FAFF_100%)] p-3.5">
                      <UserAvatar
                        name={groupTitle.trim() || "Group chat"}
                        imageUrl={selectedAvatarUrl}
                        size="lg"
                        className="h-14 w-14 ring-2 ring-white shadow-[0_10px_24px_rgba(8,43,99,0.10)]"
                        fallbackClassName="text-sm font-bold"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#082B63]">
                          {groupTitle.trim() || "New group chat"}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#1F2937]/58">
                          Visible in the conversation list and the chat header.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {groupAvatarOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setSelectedAvatarUrl(option.imageUrl)}
                          className={cn(
                            "relative rounded-[20px] border p-2.5 text-left transition hover:border-[#D7E4F5] hover:bg-[#FBFDFF]",
                            selectedAvatarUrl === option.imageUrl
                              ? "border-[#0B3F8C] bg-[#EEF5FF] shadow-[0_12px_24px_rgba(11,63,140,0.08)]"
                              : "border-[#E7EEF8] bg-white",
                          )}
                        >
                          <UserAvatar
                            name={option.label}
                            imageUrl={option.imageUrl}
                            size="md"
                            className="h-10 w-10"
                            fallbackClassName="text-xs font-bold"
                          />
                          <p className="mt-2.5 text-xs font-semibold text-[#082B63]">
                            {option.label}
                          </p>
                          {selectedAvatarUrl === option.imageUrl ? (
                            <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0B3F8C] text-white">
                              <Check size={12} weight="bold" />
                            </span>
                          ) : null}
                        </button>
                      ))}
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
                        const member = getMockUserById(memberId);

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
                          No mock users match this search.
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
