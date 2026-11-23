"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MOCK_PROJECTS, CATEGORIES } from "@/lib/data/mockData";
import { Project } from "@/lib/supabase/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Search,
  Users,
  Star,
  ExternalLink,
  Github,
  CheckCircle,
  Briefcase,
  Layers,
  ArrowRight,
  X,
} from "lucide-react";

export function FeaturedProjects() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);
  const [appliedRoles, setAppliedRoles] = useState<{ [key: string]: boolean }>({});
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [applicationMessage, setApplicationMessage] = useState<string>("");
  const [applicationSuccess, setApplicationSuccess] = useState<boolean>(false);

  // Filter projects based on category and search
  const filteredProjects = MOCK_PROJECTS.filter((project) => {
    const matchesCategory =
      selectedCategory === "All" || project.category === selectedCategory;
    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleOpenJoinModal = (project: Project) => {
    setActiveModalProject(project);
    setSelectedRole(project.roles[0]?.id || "");
    setApplicationSuccess(false);
    setApplicationMessage("");
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalProject) return;

    setAppliedRoles((prev) => ({
      ...prev,
      [activeModalProject.id]: true,
    }));
    setApplicationSuccess(true);
    setTimeout(() => {
      setActiveModalProject(null);
    }, 1800);
  };

  return (
    <section id="projects" className="py-24 relative overflow-hidden">
      {/* Background radial highlight */}
      <div className="absolute top-1/3 right-10 w-[600px] h-[300px] bg-cyan-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3">
            <Badge variant="cyber" size="md">
              Discover & Build
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Featured Active Projects
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl">
              Real college initiatives, hackathon teams, and open-source software
              actively assembling engineers right now.
            </p>
          </div>

          <Button
            href="/dashboard/create-project"
            variant="outline"
            size="md"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Post Your Project
          </Button>
        </div>

        {/* Filter Bar & Search Input */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-navy-800">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-glow-purple/40"
                    : "bg-navy-900 text-slate-400 hover:text-white hover:bg-navy-800 border border-navy-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tech, stack, or title..."
              className="w-full pl-10 pr-4 py-2 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
            />
          </div>
        </div>

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-navy-900/40 border border-navy-800">
            <p className="text-slate-400 text-sm">No projects matched your criteria.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-3 text-xs text-cyan-400 hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const totalOpenSlots = project.roles.reduce(
                (acc, r) => acc + (r.openSlots - r.filledSlots),
                0
              );
              const isApplied = appliedRoles[project.id];

              return (
                <Card
                  key={project.id}
                  className="flex flex-col justify-between group hover:border-violet-500/50 transition-all"
                >
                  <div className="space-y-4">
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="purple" size="sm">
                        {project.category}
                      </Badge>
                      <Badge
                        variant={
                          project.stage === "Beta Launch"
                            ? "emerald"
                            : project.stage === "Hackathon"
                            ? "amber"
                            : "default"
                        }
                        size="sm"
                        dot
                      >
                        {project.stage}
                      </Badge>
                    </div>

                    {/* Title & Tagline */}
                    <div>
                      <Link
                        href={`/dashboard/projects/${project.id}`}
                        className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1 block"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {project.tagline}
                      </p>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-navy-950 border border-navy-800 text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.tags.length > 4 && (
                        <span className="text-[11px] text-slate-500 py-0.5">
                          +{project.tags.length - 4}
                        </span>
                      )}
                    </div>

                    {/* Role Openings breakdown */}
                    <div className="p-3 rounded-xl bg-navy-950/80 border border-navy-800/80 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
                          Open Positions
                        </span>
                        <span className="text-cyan-400 font-mono font-semibold text-[11px]">
                          {totalOpenSlots > 0 ? `${totalOpenSlots} slots left` : "Filled"}
                        </span>
                      </div>
                      <div className="space-y-1 pt-1">
                        {project.roles.map((role) => (
                          <div
                            key={role.id}
                            className="flex items-center justify-between text-[11px] text-slate-300"
                          >
                            <span className="truncate max-w-[180px]">{role.title}</span>
                            <span className="text-slate-500 font-mono">
                              {role.filledSlots}/{role.openSlots}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Author & Action */}
                  <div className="pt-5 mt-5 border-t border-navy-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {/* Avatar */}
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center font-bold text-[10px] text-white">
                          {project.author.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-medium text-slate-200 truncate">
                            {project.author.name}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {project.author.college}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {project.starsCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-violet-400" />
                          {project.membersCount}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant={isApplied ? "cyber" : "primary"}
                        size="sm"
                        className="w-full text-xs py-2"
                        disabled={totalOpenSlots === 0 || isApplied}
                        onClick={() => handleOpenJoinModal(project)}
                      >
                        {isApplied ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                            Applied
                          </>
                        ) : totalOpenSlots > 0 ? (
                          "Apply to Join"
                        ) : (
                          "Team Full"
                        )}
                      </Button>
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-xl bg-navy-950 border border-navy-800 text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
                          aria-label="View GitHub Repository"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Application Modal */}
      {activeModalProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-navy-950 border border-navy-800 shadow-2xl p-6 space-y-5">
            <button
              onClick={() => setActiveModalProject(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {applicationSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Application Transmitted!</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {activeModalProject.author.name} from {activeModalProject.author.college} has received your application. Check your email or notifications for updates.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-4">
                <div>
                  <Badge variant="purple" size="sm">
                    Join Team
                  </Badge>
                  <h3 className="text-lg font-bold text-white mt-1">
                    Apply to {activeModalProject.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Lead: {activeModalProject.author.name} ({activeModalProject.author.college})
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-300">
                    Select Role
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full bg-navy-900 border border-navy-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                  >
                    {activeModalProject.roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.title} ({role.openSlots - role.filledSlots} slots remaining)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-300">
                    Short Pitch / Relevant Experience
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={applicationMessage}
                    onChange={(e) => setApplicationMessage(e.target.value)}
                    placeholder="E.g., Hey! I'm a sophomore at Berkeley proficient with React & Tailwind. I built a similar project last hackathon..."
                    className="w-full bg-navy-900 border border-navy-800 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveModalProject(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Submit Application
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
