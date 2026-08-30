"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ArrowsClockwise,
  Clock,
  User,
  Pulse,
} from "@phosphor-icons/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { adminService, type AuditLogItem } from "@/services/admin.service";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    async function loadLogs() {
      setIsLoading(true);
      try {
        const res = await adminService.getAuditLogs({ size: 50 });
        if (!isCurrent) return;
        const rawList = Array.isArray(res)
          ? res
          : Array.isArray((res as { content?: AuditLogItem[] })?.content)
            ? (res as { content: AuditLogItem[] }).content
            : [];
        setLogs(rawList);
      } catch {
        // Fallback
      } finally {
        if (isCurrent) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    }

    loadLogs();
    return () => {
      isCurrent = false;
    };
  }, [refreshKey]);

  function handleManualRefresh() {
    setIsRefreshing(true);
    setRefreshKey((k) => k + 1);
  }

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#082B63] sm:text-3xl">
            Platform Audit Logs
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time immutable ledger of system actions, role modifications, and moderation events.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="rounded-xl border-slate-200"
        >
          <ArrowsClockwise
            size={14}
            className={`mr-1.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>Refresh Logs</span>
        </Button>
      </div>

      {/* Audit Log Table Card */}
      <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold text-[#082B63] flex items-center gap-2">
              <ShieldCheck size={18} className="text-blue-600" />
              <span>Audit Trail Activity</span>
            </CardTitle>
            <Badge variant="secondary" className="font-mono text-xs">
              {logs.length} Events Logged
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-mono">
                <tr>
                  <th className="py-3 px-4 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Actor</th>
                  <th className="py-3 px-4 font-semibold">Target</th>
                  <th className="py-3 px-4 font-semibold">Details</th>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : logs.length > 0 ? (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <Badge
                          variant="secondary"
                          className="font-mono text-[10px] bg-slate-100 text-slate-700"
                        >
                          {log.action}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-medium flex items-center gap-1.5">
                        <User size={13} className="text-slate-400" />
                        <span>{log.actor || "System"}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {log.target || "N/A"}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">
                        {log.details || "Administrative modification"}
                      </td>
                      <td className="py-3 px-4 text-slate-400 font-mono flex items-center gap-1">
                        <Clock size={12} />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      <Pulse size={24} className="mx-auto text-slate-300 mb-2" />
                      <p className="font-medium text-slate-600">No audit logs recorded yet</p>
                      <p className="text-[11px] text-slate-400">
                        Administrative actions and security events will automatically appear here.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
