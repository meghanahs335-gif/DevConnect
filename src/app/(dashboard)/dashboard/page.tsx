"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { MOCK_PROJECTS, MOCK_DEVELOPERS } from "@/lib/data/mockData";
import {
  Sparkles,
  Compass,
  Users,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Inbox,
  Layers,
  CheckCircle2,
  Clock,
  Zap,
  Briefcase,
} from "lucide-react";

export default function DashboardOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>({
    full_name: "Developer",
    college: "University Chapter",
    role_title: "Full-Stack Developer",
  });

  const [metrics, setMetrics] = useState({
    myProjectsCount: 0,
    myApplicationsCount: 0,
    acceptedCollaborations: 0,
    pendingReceivedRequests: 0,
  });

  const [recentNotifications, setRecentNotifications] = useState<any[]>([]);
  const [recommendedProjects, setRecommendedProjects] = useState<any[]>([]);

  useEffect(() => {
    async function loadDashboardMetrics() {
      setLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          // 1. Fetch Profile
          const { data: profileData } = await (supabase as any)
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();

          if (profileData) setProfile(profileData);

          // 2. Fetch My Projects
          const { data: myProjects, count: projCount } = await supabase
            .from("projects")
            .select("id", { count: "exact" })
            .eq("author_id", user.id);

          const myProjectIds = (myProjects as any[])?.map((p: any) => p.id) || [];

          // 3. Fetch My Applications
          const { count: appCount } = await supabase
            .from("applications")
            .select("id", { count: "exact" })
            .eq("applicant_id", user.id);

          // 4. Fetch Accepted Collaborations
          const { count: acceptedSent } = await supabase
            .from("applications")
            .select("id", { count: "exact" })
            .eq("applicant_id", user.id)
            .eq("status", "accepted");

          let acceptedReceived = 0;
          let pendingReceived = 0;

          if (myProjectIds.length > 0) {
            const { count: accRec } = await supabase
              .from("applications")
              .select("id", { count: "exact" })
              .in("project_id", myProjectIds)
              .eq("status", "accepted");

            const { count: pendRec } = await supabase
              .from("applications")
              .select("id", { count: "exact" })
              .in("project_id", myProjectIds)
              .eq("status", "pending");

            acceptedReceived = accRec || 0;
            pendingReceived = pendRec || 0;
          }

          setMetrics({
            myProjectsCount: projCount || 0,
            myApplicationsCount: appCount || 0,
            acceptedCollaborations: (acceptedSent || 0) + acceptedReceived,
            pendingReceivedRequests: pendingReceived,
          });

          // 5. Fetch Notifications
          const { data: notifs } = await supabase
            .from("notifications")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(5);

          if (notifs) setRecentNotifications(notifs);

          // 6. Fetch live projects
          const { data: dbProjects } = await supabase
            .from("projects")
            .select("*, profiles(*), project_roles(*)")
            .neq("author_id", user.id)
            .order("created_at", { ascending: false })
            .limit(3);

          if (dbProjects && dbProjects.length > 0) {
            setRecommendedProjects(
              (dbProjects as any[]).map((p: any) => ({
                id: p.id,
                title: p.title,
                description: p.description,
                category: p.category,
                stage: p.stage,
                tags: p.tags || [],
                authorName: p.profiles?.full_name || "Developer",
                authorCollege: p.profiles?.college || "University",
              }))
            );
          } else {
            setRecommendedProjects(
              MOCK_PROJECTS.slice(0, 3).map((p) => ({
                id: p.id,
                title: p.title,
                description: p.description,
                category: p.category,
                stage: p.stage,
                tags: p.tags,
                authorName: p.author.name,
                authorCollege: p.author.college,
              }))
            );
          }
        }
      } catch (err) {
        // Fallback for offline seed view
        setRecommendedProjects(
          MOCK_PROJECTS.slice(0, 3).map((p) => ({
            id: p.id,
            title: p.title,
            description: p.description,
            category: p.category,
            stage: p.stage,
            tags: p.tags,
            authorName: p.author.name,
            authorCollege: p.author.college,
          }))
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboardMetrics();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-violet-950/70 via-navy-900/90 to-cyan-950/50 border border-violet-500/30 p-6 sm:p-8 overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[100px] pointer-events-none" />
        <div className="relative space-y-3 max-w-2xl">
          <Badge variant="cyber" size="sm" dot>
            {profile.college} Chapter
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-300">
              {profile.full_name}
            </span>
            !
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your live workspace is connected to Supabase PostgreSQL. Manage your
            projects, review teammate requests, and discover active collaborators.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button
              href="/dashboard/projects"
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Explore Projects
            </Button>
            <Button
              href="/dashboard/create-project"
              variant="secondary"
              size="sm"
              leftIcon={<PlusCircle className="w-3.5 h-3.5 text-cyan-400" />}
            >
              Pitch a Project
            </Button>
            <Button
              href="/dashboard/applications"
              variant="outline"
              size="sm"
              leftIcon={<Inbox className="w-3.5 h-3.5 text-violet-400" />}
            >
              My Applications
            </Button>
          </div>
        </div>
      </div>

      {/* 4 Live Database Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5 bg-navy-900/60 border-navy-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>My Projects</span>
            <Layers className="w-4 h-4 text-violet-400" />
          </div>
          <p className="text-2xl font-bold text-white">
            {loading ? "..." : metrics.myProjectsCount}
          </p>
          <p className="text-[11px] text-violet-400 font-medium">Published by you</p>
        </Card>

        <Card className="p-4 sm:p-5 bg-navy-900/60 border-navy-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>My Applications</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-white">
            {loading ? "..." : metrics.myApplicationsCount}
          </p>
          <p className="text-[11px] text-cyan-400 font-medium">Sent to other teams</p>
        </Card>

        <Card className="p-4 sm:p-5 bg-navy-900/60 border-navy-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Accepted Squads</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white">
            {loading ? "..." : metrics.acceptedCollaborations}
          </p>
          <p className="text-[11px] text-emerald-400 font-medium">Active collaborations</p>
        </Card>

        <Card className="p-4 sm:p-5 bg-navy-900/60 border-navy-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Requests</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white">
            {loading ? "..." : metrics.pendingReceivedRequests}
          </p>
          <p className="text-[11px] text-amber-400 font-medium">Awaiting your review</p>
        </Card>
      </div>

      {/* Main Grid: Projects & Notifications */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recommended / Active Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              Active Projects Recruiting Members
            </h2>
            <Link
              href="/dashboard/projects"
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              View all →
            </Link>
          </div>

          <div className="space-y-4">
            {recommendedProjects.map((proj) => (
              <Card
                key={proj.id}
                className="p-5 bg-navy-900/60 hover:bg-navy-900/90 border-navy-800/80 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/projects/${proj.id}`}
                        className="text-sm font-bold text-white hover:text-cyan-300 transition-colors"
                      >
                        {proj.title}
                      </Link>
                      <Badge variant="purple" size="sm">
                        {proj.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {proj.description}
                    </p>
                  </div>
                  <Badge variant="emerald" size="sm" dot>
                    {proj.stage}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {proj.tags?.slice(0, 4).map((tag: string) => (
                    <span
                      key={tag}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-950 text-slate-300 border border-navy-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-navy-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-xs">
                    Lead: <strong className="text-slate-200">{proj.authorName}</strong> ({proj.authorCollege})
                  </span>

                  <Link
                    href={`/dashboard/projects/${proj.id}`}
                    className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    View Project <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Col: Recent Activity & Notifications */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              Recent Notifications
            </h2>
            <Link
              href="/dashboard/applications"
              className="text-xs font-semibold text-violet-400 hover:text-violet-300"
            >
              View requests →
            </Link>
          </div>

          <div className="space-y-3">
            {recentNotifications.length === 0 ? (
              <Card className="p-6 text-center text-xs text-slate-400 bg-navy-900/50 border-navy-800">
                No recent alerts. When peers apply to your projects or accept your
                requests, notifications will appear here.
              </Card>
            ) : (
              recentNotifications.map((notif) => (
                <Card
                  key={notif.id}
                  className="p-3.5 bg-navy-900/60 border-navy-800 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-white">{notif.title}</p>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(notif.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {notif.message}
                  </p>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
