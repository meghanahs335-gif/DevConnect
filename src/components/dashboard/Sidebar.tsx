"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Code2,
  LayoutDashboard,
  Compass,
  Users,
  PlusCircle,
  Inbox,
  User,
  LogOut,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [profile, setProfile] = useState<{
    full_name: string;
    college: string;
  }>({
    full_name: "Developer",
    college: "University Chapter",
  });

  useEffect(() => {
    async function loadUser() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data } = await (supabase as any)
            .from("profiles")
            .select("full_name, college")
            .eq("id", user.id)
            .maybeSingle();

          if (data) {
            const d = data as any;
            setProfile({
              full_name: d.full_name || "Developer",
              college: d.college || "University Student",
            });
          }
        }
      } catch (err) {
        // Fallback
      }
    }

    loadUser();
  }, []);

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Signout error:", err);
    } finally {
      localStorage.removeItem("devconnect_user");
      router.push("/login");
      router.refresh();
    }
  };

  const navItems = [
    {
      label: "Overview",
      href: "/dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "Explore Projects",
      href: "/dashboard/projects",
      icon: <Compass className="w-4 h-4" />,
    },
    {
      label: "Applications",
      href: "/dashboard/applications",
      icon: <Inbox className="w-4 h-4" />,
    },
    {
      label: "Find Teammates",
      href: "/dashboard/teammates",
      icon: <Users className="w-4 h-4" />,
    },
    {
      label: "Post New Project",
      href: "/dashboard/create-project",
      icon: <PlusCircle className="w-4 h-4" />,
    },
    {
      label: "My Profile",
      href: "/dashboard/profile",
      icon: <User className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="w-64 bg-navy-950 border-r border-navy-800 flex flex-col justify-between h-full p-4 select-none">
      <div className="space-y-6">
        {/* Brand Logo */}
        <div className="px-2 pt-2">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 p-[1.5px] shadow-glow-purple/40">
              <div className="w-full h-full bg-navy-950 rounded-[9px] flex items-center justify-center">
                <Code2 className="w-4 h-4 text-cyan-400 group-hover:rotate-6 transition-transform" />
              </div>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Dev<span className="text-cyan-400">Connect</span>
            </span>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          <p className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Workspace
          </p>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-glow-purple/30 font-semibold"
                    : "text-slate-400 hover:text-white hover:bg-navy-900"
                }`}
              >
                <span className={isActive ? "text-white" : "text-slate-400"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Hackathon Callout Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-violet-950/60 to-navy-900/80 border border-violet-500/30 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            HackMIT Sprint
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Team formation window closes in 48 hours. Discover open teams now.
          </p>
          <Link
            href="/dashboard/projects"
            onClick={onClose}
            className="inline-block text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
          >
            Browse Squads →
          </Link>
        </div>
      </div>

      {/* User Logout & Info */}
      <div className="pt-4 border-t border-navy-800 space-y-3">
        <Link
          href="/dashboard/profile"
          onClick={onClose}
          className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-navy-900 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center font-bold text-xs text-white shrink-0">
            {profile.full_name?.[0] || "U"}
          </div>
          <div className="truncate">
            <p className="text-xs font-semibold text-white truncate">
              {profile.full_name}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {profile.college}
            </p>
          </div>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
