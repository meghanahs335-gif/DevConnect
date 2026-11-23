"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { signupSchema } from "@/lib/validations/auth";
import {
  Code2,
  Mail,
  Lock,
  User,
  GraduationCap,
  ArrowRight,
  AlertCircle,
  Github,
  CheckCircle2,
} from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("");
  const [roleTitle, setRoleTitle] = useState("Full-Stack Developer");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    // Validate with Zod
    const validation = signupSchema.safeParse({
      fullName,
      email,
      password,
      college,
      roleTitle,
    });

    if (!validation.success) {
      setErrorMessage(validation.error.issues[0]?.message || "Invalid input");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: validation.data.email,
        password: validation.data.password,
        options: {
          data: {
            full_name: validation.data.fullName,
            college: validation.data.college,
            role: validation.data.roleTitle,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      // Check if email confirmation is required by Supabase project settings
      if (data.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccessMessage(
          "Account created successfully! Please check your email inbox to confirm your address before logging in."
        );
        setLoading(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create account.");
      setLoading(false);
    }
  };

  const handleGitHubSignup = async () => {
    setOauthLoading(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirectTo=/dashboard`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setOauthLoading(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to initialize GitHub sign up.");
      setOauthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Background glow orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-gradient-to-r from-violet-600/30 via-indigo-500/20 to-cyan-500/20 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 p-[1.5px] shadow-glow-purple/40">
              <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center">
                <Code2 className="w-5 h-5 text-cyan-400 group-hover:rotate-6 transition-transform" />
              </div>
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">
              Dev<span className="text-cyan-400">Connect</span>
            </span>
          </Link>
          <h2 className="text-xl font-bold text-white pt-2">Create Account</h2>
          <p className="text-xs text-slate-400">
            Join verified student engineers building production software
          </p>
        </div>

        {/* Signup Card */}
        <div className="rounded-2xl bg-navy-900/80 backdrop-blur-2xl border border-navy-800 p-6 sm:p-8 space-y-6 shadow-2xl">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-400 text-xs animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {successMessage ? (
            <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3 animate-in fade-in">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-xs text-emerald-300 leading-relaxed font-medium">
                {successMessage}
              </p>
              <Button href="/login" variant="primary" size="sm" className="w-full">
                Go to Sign In
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <Input
                label="Full Name"
                type="text"
                required
                placeholder="Maya Patel"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                icon={<User className="w-4 h-4" />}
              />

              <Input
                label="College / University"
                type="text"
                required
                placeholder="UC Berkeley"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                icon={<GraduationCap className="w-4 h-4" />}
              />

              <Input
                label="Email Address"
                type="email"
                required
                placeholder="maya@berkeley.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
              />

              <Input
                label="Password (min 6 characters)"
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-4 h-4" />}
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300 tracking-wide">
                  Primary Specialty
                </label>
                <select
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="w-full rounded-xl bg-navy-950/70 border border-navy-700/80 px-4 py-2.5 text-xs text-slate-100 focus:border-violet-500 outline-none"
                >
                  <option value="Full-Stack Developer">Full-Stack Developer</option>
                  <option value="AI / ML Engineer">AI / ML Engineer</option>
                  <option value="Frontend UI/UX">Frontend UI/UX</option>
                  <option value="Systems / Rust / C++">Systems / Rust / C++</option>
                  <option value="Mobile (React Native / Flutter)">
                    Mobile (React Native / Flutter)
                  </option>
                  <option value="Smart Contract / Web3">Smart Contract / Web3</option>
                </select>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full text-sm font-semibold justify-center mt-2"
                isLoading={loading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Create Account
              </Button>
            </form>
          )}

          {!successMessage && (
            <div className="space-y-4">
              <div className="relative flex items-center justify-center">
                <div className="border-t border-navy-800 w-full" />
                <span className="bg-navy-900 px-3 text-[11px] text-slate-500 uppercase tracking-wider relative">
                  Or register with
                </span>
              </div>

              <button
                type="button"
                onClick={handleGitHubSignup}
                disabled={oauthLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-navy-950 hover:bg-navy-800 border border-navy-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Github className="w-4 h-4" />
                {oauthLoading ? "Connecting to GitHub..." : "Sign up with GitHub"}
              </button>
            </div>
          )}
        </div>

        {/* Footer Link */}
        <p className="text-center text-xs text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="text-cyan-400 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
