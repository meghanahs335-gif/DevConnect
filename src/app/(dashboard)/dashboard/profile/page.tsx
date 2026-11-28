"use client";

import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/client";
import { updateProfileSchema } from "@/lib/validations/profile";
import {
  User,
  GraduationCap,
  Sparkles,
  Github,
  Linkedin,
  Save,
  CheckCircle2,
  AlertCircle,
  Code2,
  Calendar,
  Layers,
} from "lucide-react";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [gradYear, setGradYear] = useState("2026");
  const [roleTitle, setRoleTitle] = useState("Full-Stack Developer");
  const [bio, setBio] = useState("");
  const [skillsInput, setSkillsInput] = useState("React, TypeScript, Next.js");
  const [githubHandle, setGithubHandle] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [availableForHackathons, setAvailableForHackathons] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          setErrorMessage("Please sign in to edit your profile.");
          setLoading(false);
          return;
        }

        setUserId(user.id);

        const { data: profile, error: profileError } = await (supabase as any)
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError && profileError.code !== "PGRST116") {
          setErrorMessage(profileError.message);
        } else if (profile) {
          const p = profile as any;
          setFullName(p.full_name || "");
          setCollege(p.college || "");
          setGradYear(p.grad_year || "2026");
          setRoleTitle(p.role_title || "Full-Stack Developer");
          setBio(p.bio || "");
          setSkillsInput(p.skills?.join(", ") || "React, TypeScript, Next.js");
          setGithubHandle(p.github_handle || "");
          setLinkedinUrl(p.linkedin_url || "");
          setAvailableForHackathons(p.available_for_hackathons ?? true);
          setAvatarUrl(p.avatar_url || "");
        }
      } catch (err: any) {
        setErrorMessage(err.message || "Failed to load user profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const skillsArray = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const validation = updateProfileSchema.safeParse({
      fullName,
      college,
      gradYear,
      roleTitle,
      bio,
      skills: skillsArray,
      githubHandle: githubHandle || "",
      linkedinUrl: linkedinUrl || "",
      availableForHackathons,
    });

    if (!validation.success) {
      setErrorMessage(validation.error.issues[0]?.message || "Validation error");
      setSaving(false);
      return;
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setErrorMessage("Authentication session expired. Please log in again.");
        setSaving(false);
        return;
      }

      const { error } = await (supabase as any)
        .from("profiles")
        .update({
          full_name: validation.data.fullName,
          college: validation.data.college,
          grad_year: validation.data.gradYear,
          role_title: validation.data.roleTitle,
          bio: validation.data.bio || "",
          skills: validation.data.skills,
          github_handle: validation.data.githubHandle || null,
          linkedin_url: validation.data.linkedinUrl || null,
          available_for_hackathons: validation.data.availableForHackathons,
          avatar_url: avatarUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) {
        setErrorMessage(error.message);
      } else {
        setSuccessMessage("Profile saved successfully!");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400">Loading your profile from Supabase...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">
            Account Settings
          </Badge>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Developer Profile
          </h1>
          <p className="text-xs text-slate-400">
            Update your university affiliation, technical skills, and hackathon availability
          </p>
        </div>
        {userId && (
          <Button
            href={`/dashboard/teammates/${userId}`}
            variant="secondary"
            size="sm"
            leftIcon={<User className="w-3.5 h-3.5" />}
          >
            View Public Profile
          </Button>
        )}
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-400 text-xs animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5 text-emerald-400 text-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core Identity */}
        <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-cyan-400" />
            Basic Information
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Maya Patel"
            />

            <Input
              label="Primary Specialty / Role"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g. AI & Full-Stack Developer"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="University / College"
              required
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              icon={<GraduationCap className="w-4 h-4" />}
              placeholder="e.g. UC Berkeley"
            />

            <Input
              label="Graduation Year"
              required
              value={gradYear}
              onChange={(e) => setGradYear(e.target.value)}
              icon={<Calendar className="w-4 h-4" />}
              placeholder="e.g. 2026"
            />
          </div>

          <Input
            label="Avatar Image URL (Optional)"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Bio & Focus Areas
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Briefly describe what you like building, hackathon interests, and favorite technologies..."
              className="w-full bg-navy-950 border border-navy-800 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>
        </Card>

        {/* Skills & Links */}
        <Card className="p-6 bg-navy-900/60 border-navy-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Code2 className="w-4 h-4 text-violet-400" />
            Skills & Socials
          </h3>

          <Input
            label="Skills & Programming Languages (comma separated)"
            required
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="Python, Next.js, Rust, PyTorch, TailwindCSS"
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="GitHub Handle"
              value={githubHandle}
              onChange={(e) => setGithubHandle(e.target.value)}
              icon={<Github className="w-4 h-4" />}
              placeholder="e.g. octocat"
            />

            <Input
              label="LinkedIn Profile URL"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              icon={<Linkedin className="w-4 h-4" />}
              placeholder="https://linkedin.com/in/..."
            />
          </div>

          {/* Hackathon Readiness Toggle */}
          <div className="pt-2 flex items-center justify-between p-3.5 rounded-xl bg-navy-950 border border-navy-800">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Available for Hackathons
              </p>
              <p className="text-[11px] text-slate-400">
                Displays a "Hackathon Ready" badge to teams looking for members
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={availableForHackathons}
                onChange={(e) => setAvailableForHackathons(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-navy-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500" />
            </label>
          </div>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={saving}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  );
}
