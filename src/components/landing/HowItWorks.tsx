"use client";

import React from "react";
import { Badge } from "@/components/ui/Badge";
import { UserCheck, Lightbulb, UsersRound, Rocket, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: <UserCheck className="w-5 h-5 text-cyan-400" />,
    title: "Create Your Dev Identity",
    description:
      "Connect your GitHub, list your core frameworks (Next.js, Python, Rust, etc.), and specify your university affiliation.",
  },
  {
    step: "02",
    icon: <Lightbulb className="w-5 h-5 text-violet-400" />,
    title: "Publish or Discover Projects",
    description:
      "Share an innovative capstone idea with specific role openings, or browse active projects seeking your skill set.",
  },
  {
    step: "03",
    icon: <UsersRound className="w-5 h-5 text-emerald-400" />,
    title: "1-Click Squad Matching",
    description:
      "Send applications directly to project leads, review peer profiles, and form a balanced multidisciplinary team.",
  },
  {
    step: "04",
    icon: <Rocket className="w-5 h-5 text-fuchsia-400" />,
    title: "Collaborate, Ship & Showcase",
    description:
      "Work across GitHub repositories, push to production, and feature your team's live app on the DevConnect leaderboard.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 relative bg-navy-950/60 border-y border-navy-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <Badge variant="purple" size="md">
            Simple 4-Step Process
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            How DevConnect Works
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            From an initial spark of an idea to shipping production software with a
            motivated collegiate team.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {STEPS.map((item, index) => (
            <div
              key={index}
              className="relative p-6 rounded-2xl bg-navy-900/60 border border-navy-800/80 hover:border-violet-500/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <span className="font-mono text-xl font-bold text-slate-600 group-hover:text-cyan-400 transition-colors">
                    {item.step}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-white group-hover:text-violet-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {index < STEPS.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-700 pointer-events-none">
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
