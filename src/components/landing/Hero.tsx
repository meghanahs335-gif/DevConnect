"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowRight,
  Sparkles,
  Zap,
  Users,
  Code2,
  CheckCircle2,
  Layers,
  Terminal,
  ShieldCheck,
  Star,
  ExternalLink,
} from "lucide-react";

export function Hero() {
  const [activeTab, setActiveTab] = useState<"projects" | "teammates">("projects");
  const [simulatedApplied, setSimulatedApplied] = useState(false);

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-violet-600/25 via-indigo-500/20 to-cyan-400/20 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-violet-600/15 blur-[120px] rounded-full pointer-events-none -z-10" />

      {/* Cyber Grid Lines */}
      <div className="absolute inset-0 bg-cyber-grid bg-[size:40px_40px] opacity-40 pointer-events-none -z-20" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline & Action */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            {/* Pill Announcement */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-900/90 border border-violet-500/30 shadow-glow-purple/20 backdrop-blur-md">
              <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-medium text-slate-200">
                Next-Gen Collaboration for College Devs
              </span>
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              Find Teammates. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-400 to-blue-400">
                Build Game-Changing
              </span>{" "}
              Projects.
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              DevConnect unites college students, aspiring engineers, and hackers
              across universities. Discover hackathon squads, contribute to
              real-world open-source repos, and ship software that gets you hired.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Button
                href="/signup"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Start Collaborating
              </Button>
              <Button
                href="#projects"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
                leftIcon={<Code2 className="w-4 h-4 text-cyan-400" />}
              >
                Explore Projects
              </Button>
            </div>

            {/* Trust & Metric Highlights */}
            <div className="pt-6 border-t border-navy-800/80 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
              <div>
                <p className="text-2xl font-bold text-white tracking-tight">14,000+</p>
                <p className="text-xs text-slate-400 font-medium">Student Engineers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 tracking-tight">
                  3,850+
                </p>
                <p className="text-xs text-slate-400 font-medium">Active Repos</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-violet-400 tracking-tight">85+</p>
                <p className="text-xs text-slate-400 font-medium">Universities</p>
              </div>
              <p className="col-span-3 text-[10px] text-slate-500 font-mono pt-1">
                * Projected collegiate community benchmarks & rollout targets
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Live Preview Card */}
          <div className="lg:col-span-5 relative">
            {/* Glowing Accent Frame */}
            <div className="relative rounded-2xl bg-gradient-to-b from-violet-500/30 via-navy-800/50 to-cyan-500/20 p-[1px] shadow-2xl shadow-violet-900/30">
              <div className="rounded-2xl bg-navy-950/90 backdrop-blur-2xl p-5 sm:p-6 space-y-5">
                {/* Simulated Window Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-navy-800/80">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-mono text-slate-400 flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                      devconnect://radar/live-match
                    </span>
                  </div>
                  <Badge variant="emerald" size="sm" dot>
                    Live Match
                  </Badge>
                </div>

                {/* Simulated Radar Card */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-white">
                          NeuroDoc AI Assistant
                        </h4>
                        <Badge variant="cyber" size="sm">
                          AI & ML
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        Autonomous biomedical paper digest system. Looking for a
                        Python / LangChain engineer.
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block text-xs font-bold text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded-lg">
                        98% Match
                      </span>
                    </div>
                  </div>

                  {/* Required Tech Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {["Next.js 15", "Python", "LangChain", "VectorDB"].map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-navy-800 border border-navy-700 text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Team Members & College Avatars */}
                  <div className="p-3 rounded-xl bg-navy-900/80 border border-navy-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center font-bold text-xs text-white">
                        AS
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-200">Aarav Sharma</p>
                        <p className="text-[11px] text-slate-400">Stanford University • '26</p>
                      </div>
                    </div>

                    <div className="flex items-center text-xs text-violet-300 font-medium gap-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>2 Open Slots</span>
                    </div>
                  </div>

                  {/* Interactive Quick Join Button */}
                  <div className="pt-1">
                    <button
                      onClick={() => setSimulatedApplied(!simulatedApplied)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                        simulatedApplied
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                          : "bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-glow-purple/30"
                      }`}
                    >
                      {simulatedApplied ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          Application Sent! Team Lead Notified
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4" />
                          Simulate One-Click Application
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Floating Notification Badge */}
                <div className="pt-2 border-t border-navy-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    Verified .edu University Accounts
                  </span>
                  <span className="font-mono text-slate-500">23s ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
