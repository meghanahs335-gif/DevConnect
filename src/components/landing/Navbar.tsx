"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Code2,
  Menu,
  X,
  Sparkles,
  Compass,
  Users,
  Layers,
  ArrowRight,
} from "lucide-react";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full max-w-full ${
        isScrolled
          ? "bg-navy-950/85 backdrop-blur-xl border-b border-navy-800/80 shadow-lg shadow-black/40 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-400 p-[1.5px] shadow-glow-purple/50 group-hover:shadow-glow-cyan/50 transition-all duration-300">
              <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center">
                <Code2 className="w-5 h-5 text-cyan-400 group-hover:rotate-6 transition-transform duration-300" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Dev<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">Connect</span>
                <Badge variant="cyber" size="sm" className="hidden sm:inline-flex text-[10px] py-0 px-1.5">
                  v2.0
                </Badge>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-navy-900/60 border border-navy-800/80 rounded-full px-4 py-1.5 backdrop-blur-md">
            <Link
              href="#features"
              className="text-xs font-medium text-slate-300 hover:text-white px-3.5 py-1.5 rounded-full transition-colors hover:bg-white/5"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-xs font-medium text-slate-300 hover:text-white px-3.5 py-1.5 rounded-full transition-colors hover:bg-white/5"
            >
              How It Works
            </Link>
            <Link
              href="#projects"
              className="text-xs font-medium text-slate-300 hover:text-white px-3.5 py-1.5 rounded-full transition-colors hover:bg-white/5 flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              Projects
            </Link>
            <Link
              href="#community"
              className="text-xs font-medium text-slate-300 hover:text-white px-3.5 py-1.5 rounded-full transition-colors hover:bg-white/5 flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5 text-violet-400" />
              Developers
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center gap-3">
            <Button
              href="/login"
              variant="ghost"
              size="sm"
              className="text-slate-300 hover:text-white text-xs font-medium"
            >
              Log In
            </Button>
            <Button
              href="/signup"
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />}
            >
              Join Platform
            </Button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden items-center gap-2">
            <Button
              href="/signup"
              variant="primary"
              size="sm"
              className="text-xs py-1.5 px-3"
            >
              Join
            </Button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-navy-900 border border-navy-800 text-slate-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 p-4 rounded-2xl bg-navy-900/95 border border-navy-800 backdrop-blur-2xl space-y-3 animate-in fade-in duration-200 shadow-2xl">
            <nav className="flex flex-col space-y-1">
              <Link
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-navy-800/80 rounded-lg"
              >
                <Sparkles className="w-4 h-4 text-violet-400" />
                Features
              </Link>
              <Link
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-navy-800/80 rounded-lg"
              >
                <Layers className="w-4 h-4 text-cyan-400" />
                How It Works
              </Link>
              <Link
                href="#projects"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-navy-800/80 rounded-lg"
              >
                <Compass className="w-4 h-4 text-emerald-400" />
                Featured Projects
              </Link>
              <Link
                href="#community"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-navy-800/80 rounded-lg"
              >
                <Users className="w-4 h-4 text-purple-400" />
                Community & Tutors
              </Link>
            </nav>

            <div className="pt-3 border-t border-navy-800 flex flex-col gap-2">
              <Button
                href="/login"
                variant="outline"
                size="md"
                className="w-full justify-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                Log In
              </Button>
              <Button
                href="/signup"
                variant="primary"
                size="md"
                className="w-full justify-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign Up for Free
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
