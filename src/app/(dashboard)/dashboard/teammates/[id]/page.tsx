"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { MOCK_DEVELOPERS, MOCK_PROJECTS } from "@/lib/data/mockData";
import {
  ArrowLeft,
  GraduationCap,
  Github,
  Linkedin,
  Globe,
  UserPlus,
  Check,
  FolderGit2,
  Calendar,
  Sparkles,
  ArrowRight,
  Clock,
  X,
} from "lucide-react";

type ConnectionStatus = "none" | "sent_pending" | "received_pending" | "connected";

export default function DeveloperProfilePage() {
  const params = useParams();
  const router = useRouter();
  const devId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [developer, setDeveloper] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [connStatus, setConnStatus] = useState<ConnectionStatus>("none");
  const [actionLoading, setActionLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    async function loadDeveloperData() {
      setLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setCurrentUserId(user.id);

          // Check connection status between current user and this dev
          const { data: connection } = await (supabase as any)
            .from("developer_connections")
            .select("*")
            .or(
              `and(sender_id.eq.${user.id},receiver_id.eq.${devId}),and(sender_id.eq.${devId},receiver_id.eq.${user.id})`
            )
            .maybeSingle();

          if (connection) {
            if (connection.status === "connected") {
              setConnStatus("connected");
            } else if (connection.status === "pending") {
              if (connection.sender_id === user.id) {
                setConnStatus("sent_pending");
              } else {
                setConnStatus("received_pending");
              }
            }
          }
        }

        // 1. Fetch developer profile from Supabase
        const { data: dbProfile } = await (supabase as any)
          .from("profiles")
          .select("*")
          .eq("id", devId)
          .maybeSingle();

        if (dbProfile) {
          setDeveloper({
            id: dbProfile.id,
            name: dbProfile.full_name || "Developer",
            handle: dbProfile.handle || `@${dbProfile.full_name?.toLowerCase().replace(/\s+/g, "") || "developer"}`,
            avatar: dbProfile.avatar_url,
            role: dbProfile.role_title || "Full-Stack Engineer",
            college: dbProfile.college || "University Student",
            gradYear: dbProfile.graduation_year || "2026",
            bio: dbProfile.bio || "Building modern software and open-source applications.",
            skills: dbProfile.skills || ["TypeScript", "Next.js", "PostgreSQL"],
            availableForHackathons: dbProfile.available_for_hackathons ?? true,
            github: dbProfile.github_url ? dbProfile.github_url.replace("https://github.com/", "") : null,
            linkedin: dbProfile.linkedin_url || null,
            website: dbProfile.portfolio_url || null,
          });

          // Fetch projects created by this developer
          const { data: dbProjects } = await (supabase as any)
            .from("projects")
            .select("*")
            .eq("author_id", devId)
            .order("created_at", { ascending: false });

          if (dbProjects) {
            setProjects(dbProjects);
          }
        } else {
          // Fallback to mock developers
          const mockDev =
            MOCK_DEVELOPERS.find((d) => d.id === devId) ||
            MOCK_DEVELOPERS[0]; // friendly fallback for demo links

          if (mockDev) {
            setDeveloper(mockDev);
            // Find mock projects authored by this developer
            const mockProjs = MOCK_PROJECTS.filter(
              (p) => p.author.name.toLowerCase() === mockDev.name.toLowerCase()
            );
            setProjects(mockProjs.length > 0 ? mockProjs : [MOCK_PROJECTS[0]]);
          }
        }
      } catch (err) {
        console.error("Error loading developer profile:", err);
      } finally {
        setLoading(false);
      }
    }

    if (devId) loadDeveloperData();
  }, [devId]);

  const handleSendRequest = async () => {
    if (!currentUserId) {
      router.push(`/login?redirect=/dashboard/teammates/${devId}`);
      return;
    }

    setActionLoading(true);
    setConnStatus("sent_pending");

    try {
      const supabase = createClient();
      if (devId.length > 20) {
        await (supabase as any).from("developer_connections").insert({
          sender_id: currentUserId,
          receiver_id: devId,
          status: "pending",
        });
      }
    } catch (err) {
      console.error("Send request error:", err);
      setConnStatus("none");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptRequest = async () => {
    if (!currentUserId) return;
    setActionLoading(true);
    setConnStatus("connected");

    try {
      const supabase = createClient();
      await (supabase as any)
        .from("developer_connections")
        .update({ status: "connected" })
        .eq("sender_id", devId)
        .eq("receiver_id", currentUserId);
    } catch (err) {
      console.error("Accept request error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveConnection = async () => {
    if (!currentUserId) return;
    setActionLoading(true);
    setConnStatus("none");

    try {
      const supabase = createClient();
      await (supabase as any)
        .from("developer_connections")
        .delete()
        .or(
          `and(sender_id.eq.${currentUserId},receiver_id.eq.${devId}),and(sender_id.eq.${devId},receiver_id.eq.${currentUserId})`
        );
    } catch (err) {
      console.error("Remove connection error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400">Loading developer profile...</p>
      </div>
    );
  }

  if (!developer) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-sm text-slate-400">Developer profile not found.</p>
        <Button href="/dashboard/teammates" variant="secondary" size="sm">
          Back to Teammates
        </Button>
      </div>
    );
  }

  const isSelf = currentUserId === devId;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Back button */}
      <div>
        <Link
          href="/dashboard/teammates"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Teammates Directory
        </Link>
      </div>

      {/* Hero Profile Card */}
      <Card className="p-6 sm:p-8 bg-navy-900/80 border-navy-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-500 p-[2px] shrink-0 shadow-lg shadow-violet-500/20">
              <div className="w-full h-full bg-navy-950 rounded-[14px] flex items-center justify-center font-bold text-2xl text-cyan-300">
                {developer.name?.[0] || "D"}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {developer.name}
                </h1>
                {developer.availableForHackathons ? (
                  <Badge variant="emerald" size="sm" dot>
                    Hackathon Available
                  </Badge>
                ) : (
                  <Badge variant="default" size="sm">
                    In Active Squad
                  </Badge>
                )}
              </div>

              <p className="text-sm text-cyan-400 font-medium">
                {developer.role}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                <span className="font-mono text-violet-400">{developer.handle}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-slate-500" />
                  {developer.college} ({developer.gradYear})
                </span>
              </div>
            </div>
          </div>

          {/* Connection Controls */}
          {isSelf ? (
            <Button
              href="/dashboard/profile"
              variant="secondary"
              size="sm"
            >
              Edit My Profile
            </Button>
          ) : connStatus === "connected" ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleRemoveConnection}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition-all cursor-pointer group"
                title="Click to disconnect"
              >
                <Check className="w-4 h-4 text-cyan-400 group-hover:hidden" />
                <X className="w-4 h-4 text-rose-400 hidden group-hover:inline" />
                <span className="group-hover:hidden">Connected</span>
                <span className="hidden group-hover:inline">Disconnect</span>
              </button>
            </div>
          ) : connStatus === "sent_pending" ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleRemoveConnection}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition-all cursor-pointer group"
                title="Click to cancel request"
              >
                <Clock className="w-4 h-4 text-violet-400 group-hover:hidden" />
                <X className="w-4 h-4 text-rose-400 hidden group-hover:inline" />
                <span className="group-hover:hidden">Request Pending</span>
                <span className="hidden group-hover:inline">Cancel Request</span>
              </button>
            </div>
          ) : connStatus === "received_pending" ? (
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="md"
                isLoading={actionLoading}
                onClick={handleAcceptRequest}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Accept Request
              </Button>
              <Button
                variant="ghost"
                size="md"
                onClick={handleRemoveConnection}
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
              >
                Decline
              </Button>
            </div>
          ) : (
            <Button
              variant="primary"
              size="md"
              isLoading={actionLoading}
              onClick={handleSendRequest}
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Connect
            </Button>
          )}
        </div>

        {/* Bio */}
        <div className="pt-4 border-t border-navy-800 space-y-2">
          <h2 className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
            About Developer
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            {developer.bio}
          </p>
        </div>

        {/* Skills */}
        <div className="pt-4 border-t border-navy-800 space-y-2.5">
          <h2 className="text-xs uppercase font-semibold text-slate-400 tracking-wider flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            Core Skills & Languages
          </h2>
          <div className="flex flex-wrap gap-2">
            {developer.skills?.map((skill: string) => (
              <span
                key={skill}
                className="px-3 py-1 rounded-xl bg-navy-950 border border-navy-800 text-xs font-mono text-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Social / Portfolio Links */}
        <div className="pt-4 border-t border-navy-800 flex flex-wrap items-center gap-3">
          {developer.github && (
            <a
              href={`https://github.com/${developer.github}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-950 border border-navy-800 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              <Github className="w-4 h-4" />
              github.com/{developer.github}
            </a>
          )}
          {developer.linkedin && (
            <a
              href={developer.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-950 border border-navy-800 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <Linkedin className="w-4 h-4" />
              LinkedIn Profile
            </a>
          )}
          {developer.website && (
            <a
              href={developer.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-950 border border-navy-800 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              <Globe className="w-4 h-4" />
              Portfolio / Website
            </a>
          )}
        </div>
      </Card>

      {/* Authored Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-violet-400" />
            Projects by {developer.name.split(" ")[0]} ({projects.length})
          </h2>
        </div>

        {projects.length === 0 ? (
          <Card className="p-8 text-center bg-navy-900/40 border-navy-800">
            <p className="text-xs text-slate-400">
              This developer hasn&apos;t published any collaborative projects yet.
            </p>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <Card
                key={proj.id}
                className="p-5 bg-navy-900/60 border-navy-800 flex flex-col justify-between space-y-4 hover:border-violet-500/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="purple" size="sm">
                      {proj.category}
                    </Badge>
                    <Badge variant="emerald" size="sm" dot>
                      {proj.stage}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                      {proj.tagline || proj.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(proj.tags || []).slice(0, 4).map((tag: string) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-950 text-slate-300 border border-navy-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-navy-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-mono">
                    {proj.created_at
                      ? new Date(proj.created_at).toLocaleDateString()
                      : "Recently updated"}
                  </span>
                  <Link
                    href={`/dashboard/projects/${proj.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    View Project
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
