"use client";

import { useState } from "react";
import { 
  Search, 
  MoreHorizontal, 
  Shield, 
  Ban, 
  Trash2, 
  Unlock,
  Users
} from "lucide-react";
import { sileo } from "sileo";

import { Card, CardContent } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";

interface UserItem {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: "student" | "instructor" | "admin";
  status: "Active" | "Suspended";
  joinedDate: string;
}

const INITIAL_USERS: UserItem[] = [
  {
    id: "1",
    fullName: "Pheng Mengheak",
    username: "mengheak_student",
    email: "pheng.mengheak@student.cortex.com",
    role: "student",
    status: "Active",
    joinedDate: "2026-08-15",
  },
  {
    id: "2",
    fullName: "Dr. Adrian Lee",
    username: "dr_lee",
    email: "adrian.lee@instructor.cortex.com",
    role: "instructor",
    status: "Active",
    joinedDate: "2026-05-10",
  },
  {
    id: "3",
    fullName: "Sarah Connor",
    username: "s_connor",
    email: "sarah.connor@student.cortex.com",
    role: "student",
    status: "Active",
    joinedDate: "2026-07-22",
  },
  {
    id: "4",
    fullName: "Admin Controller",
    username: "admin_cortex",
    email: "admin@cortex.com",
    role: "admin",
    status: "Active",
    joinedDate: "2026-01-01",
  },
  {
    id: "5",
    fullName: "Prof. Elena Rostova",
    username: "elena_r",
    email: "elena.rostova@instructor.cortex.com",
    role: "instructor",
    status: "Suspended",
    joinedDate: "2026-03-12",
  },
  {
    id: "6",
    fullName: "Vannak Dev",
    username: "vannak_dev",
    email: "vannak.dev@student.cortex.com",
    role: "student",
    status: "Active",
    joinedDate: "2026-08-01",
  }
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>(INITIAL_USERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Interaction Dialog States
  const [userToEdit, setUserToEdit] = useState<UserItem | null>(null);
  const [newRole, setNewRole] = useState<"student" | "instructor" | "admin">("student");
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null);

  // Filtered lists
  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesRole = 
      roleFilter === "all" || 
      user.role === roleFilter;
      
    return matchesSearch && matchesRole;
  });

  // Action handlers
  const handleEditRoleClick = (user: UserItem) => {
    setUserToEdit(user);
    setNewRole(user.role);
  };

  const handleSaveRole = () => {
    if (!userToEdit) return;
    setUsers(prev => 
      prev.map(u => u.id === userToEdit.id ? { ...u, role: newRole } : u)
    );
    sileo.success({
      title: "Role Updated",
      description: `Successfully updated ${userToEdit.fullName}'s role to ${newRole.toUpperCase()}.`
    });
    setUserToEdit(null);
  };

  const handleToggleSuspend = (user: UserItem) => {
    const isSuspending = user.status === "Active";
    const nextStatus = isSuspending ? "Suspended" : "Active";
    
    setUsers(prev => 
      prev.map(u => u.id === user.id ? { ...u, status: nextStatus } : u)
    );
    
    if (isSuspending) {
      sileo.success({
        title: "Account Suspended",
        description: `Access has been suspended for ${user.fullName}.`
      });
    } else {
      sileo.success({
        title: "Account Restored",
        description: `Access has been restored for ${user.fullName}.`
      });
    }
  };

  const handleDeleteClick = (user: UserItem) => {
    setUserToDelete(user);
  };

  const handleDeleteConfirm = () => {
    if (!userToDelete) return;
    setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
    sileo.success({
      title: "User Account Deleted",
      description: `Successfully deleted account for ${userToDelete.fullName}.`
    });
    setUserToDelete(null);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "student":
        return (
          <Badge variant="default" className="rounded-full bg-[#EAF3FF] hover:bg-[#EAF3FF] text-[#0B3F8C] border-0 px-2.5 py-0.5 font-semibold text-xs shadow-none">
            Student
          </Badge>
        );
      case "instructor":
        return (
          <Badge variant="secondary" className="rounded-full bg-[#FFF4E8] hover:bg-[#FFF4E8] text-[#F58220] border-0 px-2.5 py-0.5 font-semibold text-xs shadow-none">
            Instructor
          </Badge>
        );
      case "admin":
        return (
          <Badge variant="destructive" className="rounded-full bg-destructive/10 hover:bg-destructive/15 text-destructive border border-destructive/20 px-2.5 py-0.5 font-semibold text-xs shadow-none">
            Admin
          </Badge>
        );
      default:
        return <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-semibold">{role}</Badge>;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div className="relative w-full max-w-none space-y-6">
      {/* Decorative Blur Background Elements */}
      <div className="pointer-events-none absolute -left-10 top-10 h-52 w-52 rounded-full bg-[#6FA8DC]/5 blur-3xl" />
      <div className="pointer-events-none absolute right-12 top-24 h-28 w-28 rounded-full bg-[#F58220]/5 blur-3xl" />



      {/* Search Toolbar & Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B3F8C]/60" />
          <Input
            placeholder="Search by name, username or email..."
            className="pl-10 h-11 text-sm bg-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-[200px]">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="h-11 bg-white border-border text-[#082B63] font-medium">
              <SelectValue placeholder="Filter by Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="student">Student</SelectItem>
              <SelectItem value="instructor">Instructor</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Data Table Container */}
      <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-sm flex flex-col gap-0 overflow-hidden">
        <CardContent className="p-0">
          {filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F8FAFC]/50 hover:bg-[#F8FAFC]/50 border-b border-border">
                    <TableHead className="py-4 font-semibold text-[#082B63]">User</TableHead>
                    <TableHead className="py-4 font-semibold text-[#082B63]">Email</TableHead>
                    <TableHead className="py-4 font-semibold text-[#082B63]">Role</TableHead>
                    <TableHead className="py-4 font-semibold text-[#082B63]">Status</TableHead>
                    <TableHead className="py-4 font-semibold text-[#082B63]">Joined Date</TableHead>
                    <TableHead className="py-4 font-semibold text-[#082B63] text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} className="border-b border-border hover:bg-muted/30">
                      {/* User Column (Avatar + Name) */}
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3 pl-1">
                          <Avatar className="h-9 w-9 border border-border shadow-sm">
                            <AvatarFallback className="bg-[#EAF3FF] text-[#0B3F8C] font-bold text-xs">
                              {getInitials(user.fullName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-[#082B63] truncate">
                              {user.fullName}
                            </span>
                            <span className="text-xs text-[#1F2937]/50 font-medium truncate">
                              @{user.username}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Email Column */}
                      <TableCell className="py-4 text-[#1F2937]/80 font-medium">
                        {user.email}
                      </TableCell>

                      {/* Role Column */}
                      <TableCell className="py-4">
                        {getRoleBadge(user.role)}
                      </TableCell>

                      {/* Status Column */}
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <span 
                            className={`h-2.5 w-2.5 rounded-full ${
                              user.status === "Active" 
                                ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" 
                                : "bg-red-500 shadow-[0_0_8px_#ef4444]"
                            }`} 
                          />
                          <span className={`text-xs font-semibold ${
                            user.status === "Active" ? "text-emerald-600" : "text-red-500"
                          }`}>
                            {user.status}
                          </span>
                        </div>
                      </TableCell>

                      {/* Joined Date Column */}
                      <TableCell className="py-4 text-xs font-semibold text-[#0B3F8C]/65">
                        {user.joinedDate}
                      </TableCell>

                      {/* Actions Column */}
                      <TableCell className="py-4 text-right pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              className="h-8 w-8 p-0 rounded-lg hover:bg-[#0B3F8C]/10 text-[#082B63]/75 hover:text-[#0B3F8C]"
                            >
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4.5 w-4.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-[180px] rounded-xl border-border bg-popover text-popover-foreground p-1.5 shadow-lg">
                            <DropdownMenuLabel className="px-2.5 py-1.5 text-xs text-[#0B3F8C]/60 uppercase tracking-wider font-bold">
                              Actions
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-border my-1" />
                            <DropdownMenuItem 
                              onClick={() => handleEditRoleClick(user)}
                              className="flex items-center gap-2 px-2.5 py-2 text-sm text-[#082B63] hover:bg-[#EAF3FF]/60 rounded-lg cursor-pointer"
                            >
                              <Shield className="h-4 w-4 text-[#0B3F8C]" />
                              <span>Edit Role</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleToggleSuspend(user)}
                              className={`flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg cursor-pointer ${
                                user.status === "Active" 
                                  ? "text-red-600 hover:bg-red-50/50" 
                                  : "text-emerald-600 hover:bg-emerald-50/50"
                              }`}
                            >
                              {user.status === "Active" ? (
                                <>
                                  <Ban className="h-4 w-4 text-red-500" />
                                  <span>Suspend Account</span>
                                </>
                              ) : (
                                <>
                                  <Unlock className="h-4 w-4 text-emerald-500" />
                                  <span>Activate Account</span>
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border my-1" />
                            <DropdownMenuItem 
                              onClick={() => handleDeleteClick(user)}
                              className="flex items-center gap-2 px-2.5 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg cursor-pointer font-medium"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                              <span>Delete User</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="rounded-2xl bg-muted p-4 text-muted-foreground mb-3 border border-border">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="font-semibold text-lg text-[#082B63]">No members found</h3>
              <p className="text-sm text-[#1F2937]/50 mt-1 max-w-sm">
                We couldn&apos;t find any platform members matching your search query or role filter.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Role Dialog */}
      <Dialog open={!!userToEdit} onOpenChange={(open) => { if (!open) setUserToEdit(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#082B63]">Edit User Role</DialogTitle>
            <DialogDescription className="text-sm text-[#1F2937]/60">
              Update platform access permissions for <span className="font-semibold text-[#082B63]">{userToEdit?.fullName}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0B3F8C] block">
                Assign Role
              </label>
              <Select 
                value={newRole} 
                onValueChange={(val) => setNewRole(val as "student" | "instructor" | "admin")}
              >
                <SelectTrigger className="w-full bg-white h-11 border-border text-[#082B63]">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="instructor">Instructor</SelectItem>
                  <SelectItem value="admin">Admin (Full Access)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              variant="outline" 
              onClick={() => setUserToEdit(null)}
              className="h-10 rounded-xl border-border bg-background text-foreground hover:bg-muted"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveRole}
              className="h-10 rounded-xl bg-[#0B3F8C] text-white hover:bg-[#082B63] font-semibold"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Confirmation Alert Dialog */}
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => { if (!open) setUserToDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-red-600">Delete User Account</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-[#1F2937]/65">
              Are you absolutely sure you want to delete the account for <span className="font-semibold text-[#082B63]">{userToDelete?.fullName}</span>? This action cannot be undone and will permanently delete the account, questions, answers, and messages from the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUserToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white rounded-xl h-10 px-4 font-semibold shadow-sm"
            >
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
