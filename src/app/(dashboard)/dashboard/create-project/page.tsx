"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { CATEGORIES } from "@/lib/data/mockData";
import { createClient } from "@/lib/supabase/client";
import { createProjectSchema } from "@/lib/validations/project";
import {
  Plus,
  Trash2,
  Rocket,
  CheckCircle2,
  Sparkles,
  Layers,
  AlertCircle,
} from "lucide-react";

export default function CreateProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<any>("AI & ML");
  const [stage, setStage] = useState<any>("In Development");
  const [tagsInput, setTagsInput] = useState("Next.js, Python, PyTorch");
  const [githubUrl, setGithubUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [roles, setRoles] = useState([
    { title: "Frontend Engineer", openSlots: 1 },
    { title: "Backend / Cloud Specialist", openSlots: 1 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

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
        setErrorMessage("Please sign in to publish a project.");
        setIsSubmitting(false);
        return;
      }

      // 1. Insert Project record
      const { data: project, error: projectError } = await (supabase as any)
        .from("projects")
        .insert({
          author_id: user.id,
          title: validation.data.title,
          tagline: validation.data.tagline,
          description: validation.data.description,
          category: validation.data.category,
          stage: validation.data.stage,
          tags: validation.data.tags,
          github_url: validation.data.githubUrl || null,
          demo_url: validation.data.demoUrl || null,
        })
        .select()
        .single();

      if (projectError || !project) {
        setErrorMessage(projectError?.message || "Failed to create project");
        setIsSubmitting(false);
        return;
      }

      // 2. Insert Roles
      const roleInserts = validation.data.roles.map((r) => ({
        project_id: project.id,
        title: r.title,
        open_slots: r.openSlots,
        filled_slots: 0,
        skills_needed: r.skillsNeeded,
      }));

      const { error: rolesError } = await (supabase as any)
        .from("project_roles")
        .insert(roleInserts);

      if (rolesError) {
        console.error("Failed to insert roles:", rolesError);
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push(`/dashboard/projects/${project.id}`);
        router.refresh();
      }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to publish project.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <Badge variant="purple" size="sm">
          Project Launchpad
        </Badge>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Publish a Project or Pitch an Idea
        </h1>
        <p className="text-xs text-slate-400">
          Save your project permanently in Supabase and specify role openings
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-400 text-xs animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {isSuccess ? (
        <Card className="p-8 text-center space-y-4 bg-navy-900 border-emerald-500/40 animate-in fade-in">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Project Published to Supabase!</h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            Your project and role requirements have been committed to PostgreSQL.
            Redirecting to your project page...
          </p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Details */}
          <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              General Project Information
            </h3>

            <Input
              label="Project Title"
              required
              placeholder="e.g. Synapse: Decentralized Neural Network Marketplace"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <Input
              label="One-Line Tagline"
              required
              placeholder="e.g. Peer-to-peer compute sharing for university researchers"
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
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Current Stage
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                >
                  <option value="Idea">Idea</option>
                  <option value="Prototyping">Prototyping</option>
                  <option value="In Development">In Development</option>
                  <option value="Beta Launch">Beta Launch</option>
                  <option value="Hackathon">Hackathon</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Detailed Pitch & Vision (min 20 characters)
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the problem you're solving, tech architecture, and how team members will contribute..."
                className="w-full bg-navy-950 border border-navy-800 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>

            <Input
              label="Tech Stack Tags (comma-separated)"
              required
              placeholder="React, TypeScript, TailwindCSS, Supabase"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="GitHub Repository Link (Optional)"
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

          {/* Role Openings */}
          <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-violet-400" />
                Open Roles / Teammates Needed
              </h3>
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
                  className="flex items-center gap-3 p-3 rounded-xl bg-navy-950 border border-navy-800"
                >
                  <div className="flex-1">
                    <input
                      type="text"
                      required
                      placeholder="e.g. AI Prompt Engineer / PyTorch"
                      value={role.title}
                      onChange={(e) =>
                        handleRoleChange(idx, "title", e.target.value)
                      }
                      className="w-full bg-transparent text-xs text-white focus:outline-none placeholder:text-slate-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      Slots:
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={role.openSlots}
                      onChange={(e) =>
                        handleRoleChange(idx, "openSlots", parseInt(e.target.value) || 1)
                      }
                      className="w-14 bg-navy-900 border border-navy-800 rounded-lg p-1 text-xs text-white text-center"
                    />

                    {roles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRole(idx)}
                        className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => router.push("/dashboard")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              rightIcon={<Rocket className="w-4 h-4" />}
            >
              Publish Project
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
