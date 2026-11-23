"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  Users,
  Cpu,
  Trophy,
  GitBranch,
  Sparkles,
  MessageSquare,
  ShieldAlert,
  Flame,
} from "lucide-react";

const FEATURES = [
  {
    icon: <Users className="w-6 h-6 text-cyan-400" />,
    badge: "Matching Engine",
    title: "AI-Powered Teammate Discovery",
    description:
      "Find collaborators based on verified skill sets, university graduation year, timezone compatibility, and weekly hours of commitment.",
    gradient: "from-cyan-500/10 to-blue-500/5",
    border: "group-hover:border-cyan-500/50",
  },
  {
    icon: <Trophy className="w-6 h-6 text-violet-400" />,
    badge: "Hackathon Hub",
    title: "Hackathon Sprint Rooms",
    description:
      "Countdown rooms for CalHacks, HackMIT, TreeHacks, and global online jams. Form a dream squad 48 hours before the clock starts.",
    gradient: "from-violet-500/10 to-purple-500/5",
    border: "group-hover:border-violet-500/50",
  },
  {
    icon: <GitBranch className="w-6 h-6 text-emerald-400" />,
    badge: "Open Source",
    title: "Real GitHub & Code Sync",
    description:
      "Showcase your real pull requests, commit streaks, and deployed projects. No bloated static resumes—let your commits speak.",
    gradient: "from-emerald-500/10 to-teal-500/5",
    border: "group-hover:border-emerald-500/50",
  },
  {
    icon: <Cpu className="w-6 h-6 text-fuchsia-400" />,
    badge: "Project Architecture",
    title: "Role-Specific Slot Management",
    description:
      "Define exactly what your project needs: '1x PyTorch Engineer', '1x Figma UI Specialist'. Track incoming applications seamlessly.",
    gradient: "from-fuchsia-500/10 to-pink-500/5",
    border: "group-hover:border-fuchsia-500/50",
  },
  {
    icon: <MessageSquare className="w-6 h-6 text-amber-400" />,
    badge: "Collaboration",
    title: "Developer Direct Messaging",
    description:
      "Instant real-time chat with prospective teammates. Share code snippets, repo links, and schedule technical syncs.",
    gradient: "from-amber-500/10 to-orange-500/5",
    border: "group-hover:border-amber-500/50",
  },
  {
    icon: <Flame className="w-6 h-6 text-rose-400" />,
    badge: "Reputation System",
    title: "Peer Vouched Badges",
    description:
      "Earn peer-verified endorsements for reliable teammate contributions, high code quality, and timely sprint deliveries.",
    gradient: "from-rose-500/10 to-red-500/5",
    border: "group-hover:border-rose-500/50",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-violet-900/10 blur-[150px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 border border-navy-800 text-xs font-medium text-cyan-400">
            <Sparkles className="w-3.5 h-3.5" />
            Built for High-Growth Developers
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Everything You Need to <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-400 to-blue-400">
              Build Extraordinary Software
            </span>
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            From discovering innovative campus capstones to assembling 48-hour
            hackathon teams, DevConnect eliminates the friction of finding
            passionate builders.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, idx) => (
            <Card
              key={idx}
              className={`group bg-navy-900/50 hover:bg-navy-900/80 transition-all duration-300 border-navy-800/80 ${feature.border}`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl pointer-events-none`}
              />
              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-navy-950/80 border border-navy-800 shadow-inner">
                    {feature.icon}
                  </div>
                  <Badge variant="default" size="sm" className="text-[10px]">
                    {feature.badge}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-white group-hover:text-cyan-300 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
