"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { MOCK_PROJECTS } from "@/lib/data/mockData";
import { createApplicationSchema } from "@/lib/validations/application";
import {
  ArrowLeft,
  Users,
  Briefcase,
  Github,
  Globe,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  AlertCircle,
  GraduationCap,
  Send,
  Star,
  Edit,
} from "lucide-react";

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<any>(null);
  const [roles, setRoles] = useState<any[]>([]);
  const [author, setAuthor] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isOwner, setIsOwner] = useState(false);

  // Application state for applicants
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState(false);

  // Applications list for project owner
  const [ownerApplications, setOwnerApplications] = useState<any[]>([]);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Delete project state
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadProjectData() {
      setLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        setCurrentUser(user);

        // 1. Try to fetch from Supabase
        const { data: dbProject, error: projErr } = await (supabase as any)
          .from("projects")
          .select("*, profiles(*)")
          .eq("id", projectId)
          .maybeSingle();

        if (dbProject) {
          setProject(dbProject);
          setAuthor(dbProject.profiles);
          const ownerCheck = user?.id === dbProject.author_id;
          setIsOwner(ownerCheck);

          // Fetch roles
          const { data: dbRoles } = await (supabase as any)
            .from("project_roles")
            .select("*")
            .eq("project_id", projectId);

          if (dbRoles) {
            setRoles(dbRoles);
            if (dbRoles.length > 0) setSelectedRole(dbRoles[0].id);
          }

          // If current user is owner, fetch received applications
          if (ownerCheck) {
            const { data: incomingApps } = await (supabase as any)
              .from("applications")
              .select("*, profiles(*), project_roles(*)")
              .eq("project_id", projectId)
              .order("created_at", { ascending: false });

            if (incomingApps) setOwnerApplications(incomingApps);
          } else if (user) {
            // Check if user already applied
            const { data: userApp } = await (supabase as any)
              .from("applications")
              .select("*")
              .eq("project_id", projectId)
              .eq("applicant_id", user.id)
              .maybeSingle();

            if (userApp) setExistingApplication(userApp);
          }
        } else {
          // Fallback to mock project for demonstration/seed records
          const mock = MOCK_PROJECTS.find((p) => p.id === projectId);
          if (mock) {
            setProject(mock);
            setAuthor({
              full_name: mock.author.name,
              college: mock.author.college,
              role_title: mock.author.year,
            });
            setRoles(
              mock.roles.map((r) => ({
                id: r.id,
                title: r.title,
                open_slots: r.openSlots,
                filled_slots: r.filledSlots,
              }))
            );
            if (mock.roles.length > 0) setSelectedRole(mock.roles[0].id);
          }
        }
      } catch (err) {
        console.error("Error loading project:", err);
      } finally {
        setLoading(false);
      }
    }

    if (projectId) loadProjectData();
  }, [projectId]);

  // Submit Application
  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    setApplyError("");

    if (!currentUser) {
      setApplyError("You must be signed in to apply.");
      setApplying(false);
      return;
    }

    const validation = createApplicationSchema.safeParse({
      projectId,
      roleId: selectedRole,
      message: applicationMessage,
    });

    if (!validation.success) {
      setApplyError(validation.error.issues[0]?.message || "Invalid application");
      setApplying(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from("applications")
        .insert({
          project_id: projectId,
          role_id: selectedRole,
          applicant_id: currentUser.id,
          message: applicationMessage,
          status: "pending",
        })
        .select()
        .single();

      if (error) {
        if (error.code === "23505") {
          setApplyError("You have already applied to this project!");
        } else {
          setApplyError(error.message);
        }
      } else {
        setExistingApplication(data);
        setApplySuccess(true);
      }
    } catch (err: any) {
      setApplyError(err.message || "Failed to submit application.");
    } finally {
      setApplying(false);
    }
  };

  // Owner action: Accept or Reject Application
  const handleApplicationAction = async (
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
        setOwnerApplications((prev) =>
          prev.map((app) =>
            app.id === applicationId ? { ...app, status: newStatus } : app
          )
        );
        // Refresh roles to update slot count if accepted
        if (newStatus === "accepted") {
          setRoles((prev) =>
            prev.map((r) =>
              r.id === roleId
                ? { ...r, filled_slots: Math.min(r.open_slots, r.filled_slots + 1) }
                : r
            )
          );
        }
      }
    } catch (err) {
      console.error("Action error:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Owner action: Delete project
  const handleDeleteProject = async () => {
    if (!confirm("Are you sure you want to permanently delete this project?")) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("projects").delete().eq("id", projectId);
      if (!error) {
        router.push("/dashboard/projects");
        router.refresh();
      }
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400">Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-sm text-slate-400">Project not found.</p>
        <Button href="/dashboard/projects" variant="secondary" size="sm">
          Back to Projects
        </Button>
      </div>
    );
  }

  const totalOpenSlots = roles.reduce(
    (acc, r) => acc + (r.open_slots - r.filled_slots),
    0
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top back button & owner controls */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Button
              href={`/dashboard/projects/${projectId}/edit`}
              variant="secondary"
              size="sm"
              leftIcon={<Edit className="w-3.5 h-3.5" />}
            >
              Edit Project
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
              isLoading={deleting}
              onClick={handleDeleteProject}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete Project
            </Button>
          </div>
        )}
      </div>

      {/* Main Project Overview Card */}
      <Card className="p-6 sm:p-8 bg-navy-900/80 border-navy-800 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple" size="md">
              {project.category}
            </Badge>
            <Badge variant="emerald" size="md" dot>
              {project.stage}
            </Badge>
            {isOwner && (
              <Badge variant="cyber" size="md">
                You are the Owner
              </Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {project.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium">
            {project.tagline}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {project.tags?.map((t: string) => (
            <span
              key={t}
              className="text-xs font-mono px-2.5 py-1 rounded-md bg-navy-950 text-cyan-300 border border-navy-800"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Project Links & Author */}
        <div className="pt-4 border-t border-navy-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href={`/dashboard/teammates/${author?.id || project?.author_id || "demo"}`}
            className="flex items-center gap-3 group hover:opacity-90 transition-opacity"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center font-bold text-sm text-white group-hover:ring-2 ring-cyan-400 transition-all">
              {author?.full_name?.[0] || "U"}
            </div>
            <div>
              <p className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                {author?.full_name || "Project Lead"}
              </p>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" />
                {author?.college || "University Student"}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-950 border border-navy-800 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                Repository
              </a>
            )}
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-950 border border-navy-800 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                Live Demo
              </a>
            )}
          </div>
        </div>

        {/* Full Pitch Description */}
        <div className="pt-4 border-t border-navy-800 space-y-2">
          <h3 className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
            Detailed Pitch & Architecture
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed">
            {project.description}
          </p>
        </div>
      </Card>

      {/* Role Openings Section */}
      <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-cyan-400" />
            Open Team Positions
          </h2>
          <span className="text-xs font-mono text-cyan-400">
            {totalOpenSlots} total slots remaining
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {roles.map((r) => {
            const isFull = r.filled_slots >= r.open_slots;
            return (
              <div
                key={r.id}
                className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{r.title}</p>
                  <p className="text-[11px] text-slate-400">
                    {r.open_slots - r.filled_slots} of {r.open_slots} slots available
                  </p>
                </div>
                <Badge variant={isFull ? "default" : "emerald"} size="sm">
                  {isFull ? "Filled" : "Open"}
                </Badge>
              </div>
            );
          })}
        </div>
      </Card>

      {/* IF OWNER: Show Received Applications */}
      {isOwner ? (
        <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-400" />
            Incoming Applications ({ownerApplications.length})
          </h2>

          {ownerApplications.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              No applications submitted yet. Candidates will appear here when they apply.
            </p>
          ) : (
            <div className="space-y-3">
              {ownerApplications.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-white">
                        {app.profiles?.full_name} ({app.profiles?.college})
                      </p>
                      <p className="text-[11px] text-cyan-400">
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

                  <p className="text-xs text-slate-300 bg-navy-900/60 p-2.5 rounded-lg border border-navy-800">
                    "{app.message}"
                  </p>

                  {app.status === "pending" && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actionLoadingId === app.id}
                        onClick={() =>
                          handleApplicationAction(app.id, app.role_id, "rejected")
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
                          handleApplicationAction(app.id, app.role_id, "accepted")
                        }
                        className="text-xs py-1"
                      >
                        Accept to Team
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : (
        /* IF NOT OWNER: Application Form or Application Status */
        <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Join This Project
          </h2>

          {existingApplication ? (
            <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-white">
                  You have submitted an application
                </p>
                <p className="text-[11px] text-slate-400">
                  Status:{" "}
                  <span className="font-semibold text-cyan-400 uppercase">
                    {existingApplication.status}
                  </span>
                </p>
              </div>
              <Badge
                variant={
                  existingApplication.status === "accepted"
                    ? "emerald"
                    : existingApplication.status === "rejected"
                    ? "default"
                    : "amber"
                }
                size="md"
                dot
              >
                {existingApplication.status.toUpperCase()}
              </Badge>
            </div>
          ) : applySuccess ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Application submitted! The project lead has been notified.
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4">
              {applyError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{applyError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Select Role You Wish to Fill
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.open_slots - r.filled_slots} slots open)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Why are you a good fit? (min 10 characters)
                </label>
                <textarea
                  required
                  rows={3}
                  value={applicationMessage}
                  onChange={(e) => setApplicationMessage(e.target.value)}
                  placeholder="Mention your university, experience with the stack, and hackathons participated in..."
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={applying}
                rightIcon={<Send className="w-3.5 h-3.5" />}
              >
                Send Application
              </Button>
            </form>
          )}
        </Card>
      )}
    </div>
  );
}
