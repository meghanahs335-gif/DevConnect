"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export function CTASection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Neon Beams */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 -z-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-violet-600/30 via-indigo-600/20 to-cyan-400/25 blur-[140px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-navy-900/90 via-navy-950/90 to-navy-900/90 border border-violet-500/40 p-8 sm:p-14 text-center space-y-8 shadow-2xl backdrop-blur-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-800 border border-violet-500/30 text-xs font-medium text-violet-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Join 14,000+ Collegiate Builders
          </div>

          <div className="space-y-4 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Ready to Ship Your Next <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-400 to-blue-400">
                Breakthrough Project?
              </span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Sign up with your university email or GitHub. Discover projects looking
              for your exact skillset and build lasting connections.
            </p>
          </div>

          {/* Quick email / action container */}
          {submitted ? (
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-sm font-semibold animate-in fade-in">
              <CheckCircle2 className="w-5 h-5" />
              Welcome aboard! Check your inbox for instant early access.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter university or personal email..."
                className="w-full sm:w-72 px-4 py-3 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full sm:w-auto text-sm py-3 px-5 shrink-0"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Get Started Free
              </Button>
            </form>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span>✓ 100% Free for College Students</span>
            <span>✓ Verified .edu and GitHub Sync</span>
            <span>✓ No Static Resumes Required</span>
          </div>
        </div>
      </div>
    </section>
  );
}
