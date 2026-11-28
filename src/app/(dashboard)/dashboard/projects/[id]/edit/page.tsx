"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { CATEGORIES } from "@/lib/data/mockData";
import { createClient } from "@/lib/supabase/client";
import { createProjectSchema } from "@/lib/validations/project";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Sparkles,
  Layers,
  AlertCircle,
  Briefcase,
} from "lucide-react";

export default function EditProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<any>("AI & ML");
  const [stage, setStage] = useState<any>("In Development");
  const [tagsInput, setTagsInput] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [roles, setRoles] = useState<
    { id?: string; title: string; openSlots: number; filledSlots?: number }[]
  >([]);

  useEffect(() => {
    async function fetchProject() {
      setLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push(`/login?redirect=/dashboard/projects/${projectId}/edit`);
          return;
        }

        const { data: project, error: projErr } = await (supabase as any)
          .from("projects")
          .select("*")
          .eq("id", projectId)
          .maybeSingle();

        if (projErr || !project) {
          setErrorMessage("Project not found or unable to fetch.");
          setLoading(false);
          return;
        }

        // Verify ownership
        if (project.author_id !== user.id) {
          setErrorMessage("Access denied: You are not the author of this project.");
          setLoading(false);
          return;
        }

        setTitle(project.title || "");
        setTagline(project.tagline || "");
        setDescription(project.description || "");
        setCategory(project.category || "AI & ML");
        setStage(project.stage || "In Development");
        setTagsInput(Array.isArray(project.tags) ? project.tags.join(", ") : "");
        setGithubUrl(project.github_url || "");
        setDemoUrl(project.demo_url || "");

        // Fetch roles
        const { data: dbRoles } = await (supabase as any)
          .from("project_roles")
          .select("*")
          .eq("project_id", projectId);

        if (dbRoles && dbRoles.length > 0) {
          setRoles(
            dbRoles.map((r: any) => ({
              id: r.id,
              title: r.title,
              openSlots: r.open_slots,
              filledSlots: r.filled_slots,
            }))
          );
        } else {
          setRoles([{ title: "Full Stack Engineer", openSlots: 1 }]);
        }
      } catch (err: any) {
        console.error("Error loading project for edit:", err);
        setErrorMessage(err.message || "Failed to load project details.");
      } finally {
        setLoading(false);
      }
    }

    if (projectId) fetchProject();
  }, [projectId, router]);

  const handleAddRole = () => {
    setRoles([...roles, { title: "", openSlots: 1 }]);
  };

  const handleRemoveRole = (index: number) => {
    setRoles(roles.filter((_, idx) => idx !== index));
  };

  const handleRoleChange = (index: number, field: string, value: any) => {
    const updated = [...roles];
    (updated[index] as any)[field] = value;
    setRoles(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const tagsArray = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const validation = createProjectSchema.safeParse({
      title,
      tagline,
      description,
      category,
      stage,
      tags: tagsArray,
      githubUrl: githubUrl || undefined,
      demoUrl: demoUrl || undefined,
      roles: roles.map((r) => ({
        title: r.title,
        openSlots: Number(r.openSlots) || 1,
        skillsNeeded: [],
      })),
    });

    if (!validation.success) {
      setErrorMessage(validation.error.issues[0]?.message || "Validation error");
      setIsSubmitting(false);
      return;
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setErrorMessage("Please sign in to update your project.");
        setIsSubmitting(false);
        return;
      }

      // 1. Update Project record
      const { error: projectError } = await (supabase as any)
        .from("projects")
        .update({
          title: validation.data.title,
          tagline: validation.data.tagline,
          description: validation.data.description,
          category: validation.data.category,
          stage: validation.data.stage,
          tags: validation.data.tags,
          github_url: validation.data.githubUrl || null,
          demo_url: validation.data.demoUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", projectId)
        .eq("author_id", user.id);

      if (projectError) {
        setErrorMessage(projectError.message || "Failed to update project");
        setIsSubmitting(false);
        return;
      }

      // 2. Synchronize project roles
      // Delete existing roles and re-insert updated ones
      await (supabase as any).from("project_roles").delete().eq("project_id", projectId);

      const roleInserts = validation.data.roles.map((r) => ({
        project_id: projectId,
        title: r.title,
        open_slots: r.openSlots,
        filled_slots: 0,
        skills_needed: r.skillsNeeded,
      }));

      const { error: rolesError } = await (supabase as any)
        .from("project_roles")
        .insert(roleInserts);

      if (rolesError) {
        console.error("Warning: Could not update all roles:", rolesError);
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push(`/dashboard/projects/${projectId}`);
        router.refresh();
      }, 1200);
    } catch (err: any) {
      console.error("Project update error:", err);
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400">Loading project configuration...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* Top back button */}
      <div>
        <Link
          href={`/dashboard/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Cancel and return to project
        </Link>
      </div>

      {/* Header */}
      <div>
        <Badge variant="purple" size="sm" className="mb-2">
          Project Settings
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Edit Project
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Update your project roadmap, technology tags, and required squad positions.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-400 text-xs animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{errorMessage}</p>
        </div>
      )}

      {isSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-400 text-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <p>Project changes saved successfully! Redirecting...</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info Card */}
        <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-5">
          <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            General Information
          </h2>

          <Input
            label="Project Title"
            required
            placeholder="e.g. NexusFlow AI"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Input
            label="Short Tagline (max 160 characters)"
            required
            placeholder="Autonomous multi-agent orchestration framework for microservices"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full rounded-xl bg-navy-950/70 border border-navy-700/80 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-navy-950">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Development Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as any)}
                className="w-full rounded-xl bg-navy-950/70 border border-navy-700/80 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              >
                <option value="Idea" className="bg-navy-950">
                  Idea / Conceptual
                </option>
                <option value="Prototyping" className="bg-navy-950">
                  Prototyping
                </option>
                <option value="In Development" className="bg-navy-950">
                  In Development
                </option>
                <option value="Beta Launch" className="bg-navy-950">
                  Beta Launch
                </option>
                <option value="Hackathon" className="bg-navy-950">
                  Hackathon Sprint
                </option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Tech Stack Tags (comma-separated)
            </label>
            <Input
              placeholder="Next.js, Tailwind CSS, Supabase, PyTorch"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Detailed Description & Architecture
            </label>
            <textarea
              required
              rows={5}
              placeholder="Explain the problem statement, system design, repository status, and weekly milestones..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl bg-navy-950/70 border border-navy-700/80 p-4 text-sm text-slate-100 placeholder:text-slate-500 transition-all duration-200 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="GitHub Repository (Optional)"
              placeholder="https://github.com/username/project"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
            />
            <Input
              label="Live Demo Link (Optional)"
              placeholder="https://myproject.vercel.app"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
            />
          </div>
        </Card>

        {/* Roles Card */}
        <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Open Squad Positions
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddRole}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Role
            </Button>
          </div>

          <div className="space-y-3">
            {roles.map((role, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3.5 rounded-xl bg-navy-950/60 border border-navy-800"
              >
                <div className="flex-1">
                  <Input
                    placeholder="Role title (e.g. Frontend Engineer, ML Engineer)"
                    value={role.title}
                    onChange={(e) => handleRoleChange(idx, "title", e.target.value)}
                  />
                </div>
                <div className="w-24">
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    placeholder="Slots"
                    value={role.openSlots}
                    onChange={(e) =>
                      handleRoleChange(idx, "openSlots", parseInt(e.target.value) || 1)
                    }
                  />
                </div>
                {roles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRole(idx)}
                    className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            href={`/dashboard/projects/${projectId}`}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
