import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Calendar, MessageSquare, MessageCircle, ArrowUpRight, Activity } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  const activities = [
    {
      id: "1",
      description: "Admin created new event: 'Fall Hackathon 2026'",
      type: "Events",
      badgeStyle: "bg-blue-50 text-blue-700 border-blue-200",
      time: "2 hours ago",
      targetUrl: "/events"
    },
    {
      id: "2",
      description: "New user @jane_smith registered",
      type: "Users",
      badgeStyle: "bg-slate-50 text-slate-700 border-slate-200",
      time: "4 hours ago",
      targetUrl: "/users/jane_smith"
    },
    {
      id: "3",
      description: "User @pheng asked a new question in Spring Boot",
      type: "Questions",
      badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
      time: "5 hours ago",
      targetUrl: "/questions"
    },
    {
      id: "4",
      description: "New conversation started between @mengheak_student and @dr_lee",
      type: "Messages",
      badgeStyle: "bg-indigo-50 text-indigo-700 border-indigo-200",
      time: "1 day ago",
      targetUrl: "/messages"
    }
  ];

  return (
    <div className="relative w-full max-w-none space-y-6" suppressHydrationWarning>
      {/* Decorative Glows */}
      <div className="pointer-events-none absolute -left-10 top-10 h-52 w-52 rounded-full bg-[#6FA8DC]/5 blur-3xl" suppressHydrationWarning />
      <div className="pointer-events-none absolute right-12 top-24 h-28 w-28 rounded-full bg-[#F58220]/5 blur-3xl" suppressHydrationWarning />



      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Users */}
        <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6 gap-0 flex flex-col">
          <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-foreground">1,248</div>
            <p className="text-xs text-muted-foreground">Registered accounts</p>
          </CardContent>
        </Card>

        {/* Active Events */}
        <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6 gap-0 flex flex-col">
          <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Events</CardTitle>
            <Calendar className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-foreground">3 Upcoming</div>
            <p className="text-xs text-muted-foreground">Hackathons & sessions</p>
          </CardContent>
        </Card>

        {/* Total Questions */}
        <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6 gap-0 flex flex-col">
          <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
            <MessageSquare className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-foreground">843</div>
            <p className="text-xs text-muted-foreground">Total Q&A discussions</p>
          </CardContent>
        </Card>

        {/* Active Conversations */}
        <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6 gap-0 flex flex-col">
          <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Conversations</CardTitle>
            <MessageCircle className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-foreground">42</div>
            <p className="text-xs text-muted-foreground">Active chat threads</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Platform Activity */}
      <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-sm flex flex-col gap-0">
        <CardHeader className="p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#EAF3FF] p-2 text-[#0B3F8C]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-semibold text-[#082B63]">
                Recent Platform Activity
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Real-time events log from community members.
              </CardDescription>
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            className="h-9 rounded-xl border-border bg-background text-foreground hover:bg-muted text-xs gap-1.5"
          >
            <Link href="/admin">
              View Full Audit Log
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F8FAFC]/50 hover:bg-[#F8FAFC]/50 border-b border-border">
                <TableHead className="pl-6 py-3 font-semibold text-[#082B63]">Activity</TableHead>
                <TableHead className="py-3 font-semibold text-[#082B63]">Type</TableHead>
                <TableHead className="py-3 font-semibold text-[#082B63]">Time</TableHead>
                <TableHead className="text-right pr-6 py-3 font-semibold text-[#082B63]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((act) => (
                <TableRow key={act.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <TableCell className="font-medium min-w-[280px] pl-6 py-4">
                    {act.description}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-none whitespace-nowrap bg-transparent ${act.badgeStyle}`}>
                      {act.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground font-medium py-4">
                    {act.time}
                  </TableCell>
                  <TableCell className="text-right pr-6 py-4">
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-lg text-[#0b3f8c] hover:bg-[#0b3f8c]/10 text-xs font-semibold"
                    >
                      <Link href={act.targetUrl}>Manage</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
