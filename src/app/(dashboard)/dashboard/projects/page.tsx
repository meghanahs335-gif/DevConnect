"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/data/mockData";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import {
  Search,
  Users,
  Plus,
  Briefcase,
  ArrowRight,
  ExternalLink,
  AlertCircle,
} from "lucide-react";

function ProjectsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadProjects() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const supabase = createClient();
        const { data: dbProjects, error } = await supabase
          .from("projects")
          .select("*, profiles(*), project_roles(*)")
          .order("created_at", { ascending: false });

        if (error) {
          setErrorMessage(error.message);
          setProjects([]);
          return;
        }

        if (dbProjects && dbProjects.length > 0) {
          // Format real DB projects
          const formatted = (dbProjects as any[]).map((p: any) => ({
            id: p.id,
            title: p.title,
            tagline: p.tagline,
            description: p.description,
            category: p.category,
            stage: p.stage,
            tags: p.tags || [],
            author: {
              name: p.profiles?.full_name || "Developer",
              college: p.profiles?.college || "University",
            },
            roles: p.project_roles || [],
            starsCount: p.stars_count || 0,
            isDb: true,
          }));

          setProjects(formatted);
        } else {
          setProjects([]);
        }
      } catch (err: any) {
        setErrorMessage(err.message || "Failed to load projects from database.");
        setProjects([]);
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  const filteredProjects = projects.filter((proj) => {
    const matchesCat =
      selectedCategory === "All" || proj.category === selectedCategory;
    const matchesSearch =
      proj.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proj.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proj.tags?.some((t: string) =>
        t.toLowerCase().includes(searchQuery.toLowerCase())
      );
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Explore Open Projects
          </h1>
          <p className="text-xs text-slate-400">
            Discover real university repos and projects actively recruiting teammates
          </p>
        </div>

        <Button
          href="/dashboard/create-project"
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Post a Project
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-2xl bg-navy-900/60 border border-navy-800">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-violet-600 text-white font-semibold shadow-glow-purple/40"
                  : "bg-navy-950 text-slate-400 hover:text-white border border-navy-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or tags..."
            className="w-full pl-9 pr-4 py-1.5 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      {/* Database Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-200">Unable to load database projects</p>
            <p className="text-rose-300/80 mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Projects Grid or Empty State */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading projects from database...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <Card className="p-12 text-center bg-navy-900/40 border-navy-800 space-y-3">
          <Briefcase className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm text-slate-300 font-medium">No projects found</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery || selectedCategory !== "All"
              ? "No projects match your current filters. Try adjusting your search query or category."
              : "No projects have been posted to the database yet. Be the first to share one!"}
          </p>
          <div className="pt-2">
            <Button
              href="/dashboard/create-project"
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Post a Project
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const totalOpenSlots =
              project.roles?.reduce(
                (acc: number, r: any) =>
                  acc + ((r.open_slots || r.openSlots || 1) - (r.filled_slots || r.filledSlots || 0)),
                0
              ) || 0;

            return (
              <Card
                key={project.id}
                className="flex flex-col justify-between p-5 bg-navy-900/50 hover:bg-navy-900/80 border-navy-800 space-y-4 group transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="purple" size="sm">
                      {project.category}
                    </Badge>
                    <Badge
                      variant={
                        project.stage === "Hackathon"
                          ? "amber"
                          : project.stage === "Beta Launch"
                          ? "emerald"
                          : "cyber"
                      }
                      size="sm"
                      dot
                    >
                      {project.stage}
                    </Badge>
                  </div>

                  <div>
                    <Link
                      href={`/dashboard/projects/${project.id}`}
                      className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1"
                    >
                      {project.title}
                    </Link>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {project.tagline || project.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {project.tags?.slice(0, 4).map((t: string) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-950 text-slate-300 border border-navy-800"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="p-2.5 rounded-xl bg-navy-950/70 border border-navy-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
                      Role Slots
                    </span>
                    <span className="text-cyan-400 font-mono font-semibold text-[11px]">
                      {totalOpenSlots > 0 ? `${totalOpenSlots} open` : "Team Full"}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-navy-800 flex items-center justify-between gap-2">
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-200 truncate">
                      {project.author?.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {project.author?.college}
                    </p>
                  </div>

                  <Button
                    href={`/dashboard/projects/${project.id}`}
                    variant="primary"
                    size="sm"
                    className="text-xs py-1.5 px-3 shrink-0"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Details
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DashboardProjectsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading projects...</p>
        </div>
      }
    >
      <ProjectsContent />
    </React.Suspense>
  );
}
