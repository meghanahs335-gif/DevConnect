"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MOCK_DEVELOPERS, PLATFORM_STATS } from "@/lib/data/mockData";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Users,
  GraduationCap,
  Sparkles,
  Check,
  UserPlus,
  Github,
  Award,
  Zap,
} from "lucide-react";

export function CommunitySection() {
  const [connectedDevs, setConnectedDevs] = useState<{ [key: string]: boolean }>({});

  const toggleConnect = (id: string) => {
    setConnectedDevs((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section id="community" className="py-24 relative bg-navy-950/40 border-t border-navy-900">
      {/* Background glow orb */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-violet-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="purple" size="md">
            Collegiate Developer Network
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Connect With Builders from <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-400 to-blue-400">
              Top Engineering Universities
            </span>
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Collaborate with student founders, competitive hackers, and
            open-source contributors across 85+ global collegiate chapters.
          </p>
        </div>

        {/* Developer Profiles Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MOCK_DEVELOPERS.map((dev) => {
            const isConnected = connectedDevs[dev.id];

            return (
              <Card
                key={dev.id}
                className="flex flex-col justify-between group hover:border-cyan-500/40 transition-all bg-navy-900/60"
              >
                <div className="space-y-4">
                  {/* Top: Avatar & Hackathon Status */}
                  <div className="flex items-start justify-between">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-cyan-500 p-[2px]">
                        <div className="w-full h-full rounded-2xl bg-navy-950 flex items-center justify-center font-bold text-base text-cyan-300">
                          {dev.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-navy-950" />
                    </div>

                    {dev.availableForHackathons ? (
                      <Badge variant="emerald" size="sm" dot>
                        Hackathon Ready
                      </Badge>
                    ) : (
                      <Badge variant="default" size="sm">
                        Building
                      </Badge>
                    )}
                  </div>

                  {/* Name & University */}
                  <div>
                    <Link
                      href={`/dashboard/teammates/${dev.id}`}
                      className="group/name block"
                    >
                      <h3 className="text-base font-bold text-white group-hover/name:text-cyan-300 transition-colors">
                        {dev.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-violet-400 font-mono">{dev.handle}</p>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
                      <span className="truncate">{dev.college}</span>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {dev.bio}
                  </p>

                  {/* Skill Pills */}
                  <div className="flex flex-wrap gap-1">
                    {dev.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-navy-950 border border-navy-800 text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                    {dev.skills.length > 3 && (
                      <span className="text-[10px] text-slate-500 px-1 py-0.5">
                        +{dev.skills.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-4 mt-4 border-t border-navy-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400 font-medium">
                    {dev.projectsCount} projects
                  </span>

                  <button
                    onClick={() => toggleConnect(dev.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isConnected
                        ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40"
                        : "bg-navy-950 hover:bg-violet-600/30 text-slate-200 hover:text-white border border-navy-800 hover:border-violet-500/50"
                    }`}
                  >
                    {isConnected ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-cyan-400" />
                        Connected
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        Connect
                      </>
                    )}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Live Platform Stats Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-violet-950/60 via-navy-900/80 to-navy-950/90 border border-violet-500/30 p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-navy-800">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
              Platform Targets & Network Benchmarks
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              (Illustrative growth indicators for university rollout)
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
            {PLATFORM_STATS.map((stat, idx) => (
              <div key={idx} className="space-y-1.5">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  {stat.label}
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-300">
                  {stat.value}
                </p>
                <p className="text-xs text-cyan-400 flex items-center justify-center md:justify-start gap-1 font-medium">
                  <Zap className="w-3 h-3" />
                  {stat.change}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
