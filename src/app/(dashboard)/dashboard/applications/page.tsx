"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import {
  Inbox,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Briefcase,
  Users,
} from "lucide-react";

export default function ApplicationsPage() {
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [sentApplications, setSentApplications] = useState<any[]>([]);
  const [receivedApplications, setReceivedApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadApplications() {
      setLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        // 1. Fetch applications sent by current user
        const { data: sent } = await supabase
          .from("applications")
          .select("*, projects(id, title, category, author_id), project_roles(id, title)")
          .eq("applicant_id", user.id)
          .order("created_at", { ascending: false });

        if (sent) setSentApplications(sent);

        // 2. Fetch applications received for projects authored by current user
        const { data: userProjects } = await supabase
          .from("projects")
          .select("id")
          .eq("author_id", user.id);

        if (userProjects && userProjects.length > 0) {
          const projectIds = (userProjects as any[]).map((p: any) => p.id);
          const { data: received } = await supabase
            .from("applications")
            .select("*, projects(id, title), project_roles(id, title), profiles(*)")
            .in("project_id", projectIds)
            .order("created_at", { ascending: false });

          if (received) setReceivedApplications(received);
        }
      } catch (err) {
        console.error("Error loading applications:", err);
      } finally {
        setLoading(false);
      }
    }

    loadApplications();
  }, []);

  const handleUpdateStatus = async (
    applicationId: string,
    roleId: string,
    newStatus: "accepted" | "rejected"
  ) => {
    setActionLoadingId(applicationId);
    try {
      const supabase = createClient();
      const { error } = await (supabase as any)
        .from("applications")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", applicationId);

      if (!error) {
        setReceivedApplications((prev) =>
          prev.map((app) =>
            app.id === applicationId ? { ...app, status: newStatus } : app
          )
        );
      }
    } catch (err) {
      console.error("Error updating status:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Collaboration Applications
          </h1>
          <p className="text-xs text-slate-400">
            Track your outgoing team requests and manage incoming applicants
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1 p-1 bg-navy-900 border border-navy-800 rounded-xl">
          <button
            onClick={() => setActiveTab("sent")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "sent"
                ? "bg-violet-600 text-white shadow-glow-purple/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Sent Requests ({sentApplications.length})
          </button>
          <button
            onClick={() => setActiveTab("received")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "received"
                ? "bg-violet-600 text-white shadow-glow-purple/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            Received ({receivedApplications.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading applications...</p>
        </div>
      ) : activeTab === "sent" ? (
        /* Sent Applications */
        <div className="space-y-4">
          {sentApplications.length === 0 ? (
            <Card className="p-10 text-center space-y-3 bg-navy-900/40 border-navy-800">
              <Send className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-white">
                No Outgoing Applications
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                You haven't applied to any projects yet. Discover active campus
                projects seeking your skillset.
              </p>
              <Button href="/dashboard/projects" variant="primary" size="sm">
                Explore Projects
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4">
              {sentApplications.map((app) => (
                <Card
                  key={app.id}
                  className="p-5 bg-navy-900/60 border-navy-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/projects/${app.projects?.id}`}
                        className="text-base font-bold text-white hover:text-cyan-300 transition-colors"
                      >
                        {app.projects?.title}
                      </Link>
                      <Badge variant="purple" size="sm">
                        {app.projects?.category}
                      </Badge>
                    </div>

                    <p className="text-xs text-cyan-400 font-medium flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5" />
                      Role: {app.project_roles?.title}
                    </p>

                    <p className="text-xs text-slate-400 bg-navy-950 p-2.5 rounded-lg border border-navy-850 max-w-xl">
                      "{app.message}"
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
                    <Badge
                      variant={
                        app.status === "accepted"
                          ? "emerald"
                          : app.status === "rejected"
                          ? "default"
                          : "amber"
                      }
                      size="md"
                      dot
                    >
                      {app.status.toUpperCase()}
                    </Badge>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {new Date(app.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Received Applications */
        <div className="space-y-4">
          {receivedApplications.length === 0 ? (
            <Card className="p-10 text-center space-y-3 bg-navy-900/40 border-navy-800">
              <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-white">
                No Incoming Applications
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Applications submitted to your published projects will appear here for
                your review.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {receivedApplications.map((app) => (
                <Card
                  key={app.id}
                  className="p-5 bg-navy-900/60 border-navy-800 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-400">
                        Project:{" "}
                        <span className="text-white font-bold">
                          {app.projects?.title}
                        </span>
                      </p>
                      <Link
                        href={`/dashboard/teammates/${app.profiles?.id}`}
                        className="group inline-flex items-center gap-2 mt-1"
                      >
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-500 p-[1px]">
                          <div className="w-full h-full bg-navy-950 rounded-[7px] flex items-center justify-center font-bold text-[10px] text-cyan-300">
                            {app.profiles?.full_name?.[0] || "A"}
                          </div>
                        </div>
                        <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">
                          {app.profiles?.full_name} ({app.profiles?.college || "Student"})
                        </h3>
                      </Link>
                      <p className="text-xs text-cyan-400 mt-0.5">
                        Applied for: {app.project_roles?.title}
                      </p>
                    </div>

                    <Badge
                      variant={
                        app.status === "accepted"
                          ? "emerald"
                          : app.status === "rejected"
                          ? "default"
                          : "amber"
                      }
                      size="sm"
                    >
                      {app.status.toUpperCase()}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-300 bg-navy-950 p-3 rounded-xl border border-navy-850">
                    "{app.message}"
                  </p>

                  {app.status === "pending" && (
                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-navy-800/80">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actionLoadingId === app.id}
                        onClick={() =>
                          handleUpdateStatus(app.id, app.role_id, "rejected")
                        }
                        className="text-xs py-1 text-slate-300 hover:text-rose-400"
                      >
                        Decline
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={actionLoadingId === app.id}
                        onClick={() =>
                          handleUpdateStatus(app.id, app.role_id, "accepted")
                        }
                        className="text-xs py-1"
                      >
                        Accept to Team
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
