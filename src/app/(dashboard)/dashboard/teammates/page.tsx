"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import {
  Search,
  GraduationCap,
  Users,
  Check,
  UserPlus,
  Github,
  Linkedin,
  Clock,
  X,
  UserCheck,
  Sparkles,
  AlertCircle,
} from "lucide-react";

type ConnectionStatus = "none" | "sent_pending" | "received_pending" | "connected";

interface DevConnectionMap {
  [devId: string]: {
    status: ConnectionStatus;
    connectionId?: string;
  };
}

export default function DashboardTeammatesPage() {
  const [activeTab, setActiveTab] = useState<"directory" | "requests" | "connections">("directory");
  const [searchQuery, setSearchQuery] = useState("");
  const [hackathonOnly, setHackathonOnly] = useState(false);
  const [developers, setDevelopers] = useState<any[]>([]);
  const [connectionMap, setConnectionMap] = useState<DevConnectionMap>({});
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadDevelopersAndConnections() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setCurrentUserId(user.id);
        }

        // 1. Fetch real profiles from Supabase
        const { data: dbProfiles, error: profileErr } = await (supabase as any)
          .from("profiles")
          .select("*")
          .neq("id", user?.id || "");

        if (profileErr) {
          setErrorMessage(profileErr.message);
          setDevelopers([]);
          setLoading(false);
          return;
        }

        // 2. Fetch connections involving current user
        const map: DevConnectionMap = {};
        if (user) {
          const { data: connections, error: connErr } = await (supabase as any)
            .from("developer_connections")
            .select("*")
            .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

          if (connErr) {
            console.warn("Connection lookup warning:", connErr.message);
          } else if (connections) {
            connections.forEach((c: any) => {
              if (c.status === "connected") {
                const otherId = c.sender_id === user.id ? c.receiver_id : c.sender_id;
                map[otherId] = { status: "connected", connectionId: c.id };
              } else if (c.status === "pending") {
                if (c.sender_id === user.id) {
                  map[c.receiver_id] = { status: "sent_pending", connectionId: c.id };
                } else {
                  map[c.sender_id] = { status: "received_pending", connectionId: c.id };
                }
              }
            });
          }
        }
        setConnectionMap(map);

        if (dbProfiles && dbProfiles.length > 0) {
          const formatted = (dbProfiles as any[]).map((p: any) => ({
            id: p.id,
            name: p.full_name,
            handle: p.github_handle
              ? `@${p.github_handle}`
              : `@${p.full_name.toLowerCase().replace(/\s+/g, "")}`,
            role: p.role_title,
            college: p.college,
            gradYear: p.grad_year,
            bio: p.bio,
            skills: p.skills || [],
            projectsCount: 1,
            availableForHackathons: p.available_for_hackathons,
            github: p.github_handle,
            linkedin: p.linkedin_url,
          }));

          setDevelopers(formatted);
        } else {
          setDevelopers([]);
        }
      } catch (err: any) {
        console.error("Error loading teammates:", err);
        setErrorMessage(err.message || "Failed to load teammates from database.");
        setDevelopers([]);
      } finally {
        setLoading(false);
      }
    }

    loadDevelopersAndConnections();
  }, []);

  // Send connection request
  const handleSendRequest = async (devId: string) => {
    if (!currentUserId) return;
    setActionLoadingId(devId);

    // Optimistic update
    setConnectionMap((prev) => ({
      ...prev,
      [devId]: { status: "sent_pending" },
    }));

    try {
      const supabase = createClient();
      if (devId.length > 20) {
        await (supabase as any).from("developer_connections").insert({
          sender_id: currentUserId,
          receiver_id: devId,
          status: "pending",
        });
      }
    } catch (err) {
      console.error("Connection request error:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Accept incoming connection request
  const handleAcceptRequest = async (devId: string) => {
    if (!currentUserId) return;
    setActionLoadingId(devId);

    // Optimistic update
    setConnectionMap((prev) => ({
      ...prev,
      [devId]: { status: "connected" },
    }));

    try {
      const supabase = createClient();
      await (supabase as any)
        .from("developer_connections")
        .update({ status: "connected" })
        .eq("sender_id", devId)
        .eq("receiver_id", currentUserId);
    } catch (err) {
      console.error("Accept request error:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Reject / Cancel / Disconnect
  const handleRemoveConnection = async (devId: string) => {
    if (!currentUserId) return;
    setActionLoadingId(devId);

    // Optimistic update
    setConnectionMap((prev) => {
      const updated = { ...prev };
      delete updated[devId];
      return updated;
    });

    try {
      const supabase = createClient();
      await (supabase as any)
        .from("developer_connections")
        .delete()
        .or(
          `and(sender_id.eq.${currentUserId},receiver_id.eq.${devId}),and(sender_id.eq.${devId},receiver_id.eq.${currentUserId})`
        );
    } catch (err) {
      console.error("Remove connection error:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const pendingRequests = developers.filter(
    (dev) => connectionMap[dev.id]?.status === "received_pending"
  );

  const connectedList = developers.filter(
    (dev) => connectionMap[dev.id]?.status === "connected"
  );

  const filteredDevs = developers.filter((dev) => {
    if (activeTab === "requests") {
      return connectionMap[dev.id]?.status === "received_pending";
    }
    if (activeTab === "connections") {
      return connectionMap[dev.id]?.status === "connected";
    }

    const matchesSearch =
      dev.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.college?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.skills?.some((s: string) =>
        s.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesHackathon = !hackathonOnly || dev.availableForHackathons;
    return matchesSearch && matchesHackathon;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Find Teammates & Collaborators
          </h1>
          <p className="text-xs text-slate-400">
            Connect with student developers, build squads, and find hackathon partners
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="emerald" size="md" dot>
            {developers.filter((d) => d.availableForHackathons).length} Hackathon Ready Devs
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-navy-800 pb-2">
        <button
          onClick={() => setActiveTab("directory")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "directory"
              ? "bg-violet-600 text-white shadow-glow-purple/20"
              : "text-slate-400 hover:text-white hover:bg-navy-900"
          }`}
        >
          Explore All ({developers.length})
        </button>
        <button
          onClick={() => setActiveTab("requests")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === "requests"
              ? "bg-violet-600 text-white shadow-glow-purple/20"
              : "text-slate-400 hover:text-white hover:bg-navy-900"
          }`}
        >
          <span>Incoming Requests</span>
          {pendingRequests.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-cyan-400 text-navy-950 font-bold text-[10px] flex items-center justify-center">
              {pendingRequests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("connections")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "connections"
              ? "bg-violet-600 text-white shadow-glow-purple/20"
              : "text-slate-400 hover:text-white hover:bg-navy-900"
          }`}
        >
          My Connections ({connectedList.length})
        </button>
      </div>

      {/* Filter and Search Bar (only in directory) */}
      {activeTab === "directory" && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-navy-900/60 border border-navy-800">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, university, or skill (e.g. Next.js, Rust)..."
              className="w-full pl-9 pr-4 py-1.5 bg-navy-950 border border-navy-800 rounded-xl text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none px-2">
            <input
              type="checkbox"
              checked={hackathonOnly}
              onChange={(e) => setHackathonOnly(e.target.checked)}
              className="rounded bg-navy-950 border-navy-700 text-violet-600 focus:ring-0"
            />
            <span>Hackathon Ready only</span>
          </label>
        </div>
      )}

      {/* Developers Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading developers...</p>
        </div>
      ) : filteredDevs.length === 0 ? (
        <Card className="p-12 text-center bg-navy-900/40 border-navy-800 space-y-3">
          <Users className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm text-slate-300 font-medium">
            {activeTab === "requests"
              ? "No pending connection requests."
              : activeTab === "connections"
              ? "You haven't connected with any developers yet."
              : "No developers found matching your search."}
          </p>
          <p className="text-xs text-slate-500">
            {activeTab === "connections"
              ? "Explore the directory and send connection requests to collaborate."
              : "Try adjusting your search filters or university criteria."}
          </p>
          {activeTab !== "directory" && (
            <Button
              onClick={() => setActiveTab("directory")}
              variant="secondary"
              size="sm"
              className="mt-2"
            >
              Explore Directory
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredDevs.map((dev) => {
            const conn = connectionMap[dev.id] || { status: "none" };
            const isSelf = currentUserId === dev.id;
            const isActionLoading = actionLoadingId === dev.id;

            return (
              <Card
                key={dev.id}
                className="flex flex-col justify-between p-5 bg-navy-900/60 border-navy-800 space-y-4 hover:border-violet-500/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <Link
                      href={`/dashboard/teammates/${dev.id}`}
                      className="w-12 h-12 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 p-[1.5px] group hover:scale-105 transition-transform"
                    >
                      <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center font-bold text-sm text-cyan-300 group-hover:text-white transition-colors">
                        {dev.name?.[0] || "D"}
                      </div>
                    </Link>

                    {dev.availableForHackathons ? (
                      <Badge variant="emerald" size="sm" dot>
                        Available
                      </Badge>
                    ) : (
                      <Badge variant="default" size="sm">
                        Busy
                      </Badge>
                    )}
                  </div>

                  <div>
                    <Link
                      href={`/dashboard/teammates/${dev.id}`}
                      className="group inline-block"
                    >
                      <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {dev.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-violet-400 font-mono">{dev.handle}</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
                      {dev.college} ({dev.gradYear})
                    </p>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {dev.bio}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {dev.skills?.map((s: string) => (
                      <span
                        key={s}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-950 text-slate-300 border border-navy-800"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-navy-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {dev.github && (
                      <a
                        href={`https://github.com/${dev.github}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-white"
                        aria-label="GitHub"
                      >
                        <Github className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {dev.linkedin && (
                      <a
                        href={dev.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-cyan-400"
                        aria-label="LinkedIn"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {/* Dynamic Connection Controls */}
                  {isSelf ? (
                    <Badge variant="default" size="sm">
                      You
                    </Badge>
                  ) : conn.status === "connected" ? (
                    <button
                      onClick={() => handleRemoveConnection(dev.id)}
                      disabled={isActionLoading}
                      title="Click to disconnect"
                      className="px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition-all cursor-pointer group"
                    >
                      <Check className="w-3.5 h-3.5 text-cyan-400 group-hover:hidden" />
                      <X className="w-3.5 h-3.5 text-rose-400 hidden group-hover:inline" />
                      <span className="group-hover:hidden">Connected</span>
                      <span className="hidden group-hover:inline">Disconnect</span>
                    </button>
                  ) : conn.status === "sent_pending" ? (
                    <button
                      onClick={() => handleRemoveConnection(dev.id)}
                      disabled={isActionLoading}
                      title="Cancel connection request"
                      className="px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition-all cursor-pointer group"
                    >
                      <Clock className="w-3.5 h-3.5 text-violet-400 group-hover:hidden" />
                      <X className="w-3.5 h-3.5 text-rose-400 hidden group-hover:inline" />
                      <span className="group-hover:hidden">Pending</span>
                      <span className="hidden group-hover:inline">Cancel</span>
                    </button>
                  ) : conn.status === "received_pending" ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleAcceptRequest(dev.id)}
                        disabled={isActionLoading}
                        className="px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30 transition-all cursor-pointer"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleRemoveConnection(dev.id)}
                        disabled={isActionLoading}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Decline"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSendRequest(dev.id)}
                      disabled={isActionLoading}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-navy-950 hover:bg-violet-600/30 text-slate-200 hover:text-white border border-navy-800 transition-all cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Connect
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
