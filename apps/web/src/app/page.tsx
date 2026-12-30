"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { FormEvent } from "react";
import PublicLanding from "./PublicLanding";
import {
  Aperture, AudioLines, Clapperboard, Film, FolderOpen, Image as ImageIcon, Chrome,
  LayoutDashboard, Menu, Mic2, Plus, Search, Settings2, Sparkles, WandSparkles,
  X, ArrowUpRight, Clock3, Video, ChevronDown, CheckCircle2, Pencil, Trash2
} from "lucide-react";

type User = { id: string; email: string; created_at: string; };

type Project = {
  id: string;
  title: string;
  description: string | null;
  project_type: string;
  status: "draft" | "in_progress" | "completed" | "archived";
  created_at: string;
  updated_at: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

const tools = [
  { name: "AI Video", detail: "Turn a prompt or image into a video", icon: Video, tag: "Coming next" },
  { name: "AI Image", detail: "Create visual concepts and frames", icon: ImageIcon, tag: "Coming next" },
  { name: "Voice Studio", detail: "Voice-over and multilingual dubbing", icon: Mic2, tag: "Coming next" },
  { name: "Film Maker", detail: "Plan scenes and maintain story continuity", icon: Clapperboard, tag: "Workspace" },
  { name: "Audio Studio", detail: "Plan sound, ambience and voice tracks", icon: AudioLines, tag: "Coming next" },
  { name: "Video Editor", detail: "Arrange clips and build a final cut", icon: Film, tag: "Coming next" },
];

function friendlyDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "Today";
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("Connecting to your project workspace…");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const supabase = useMemo(() => {
    try { return createSupabaseBrowserClient(); } catch { return null; }
  }, []);

  const filtered = useMemo(
    () => projects.filter(project => project.title.toLowerCase().includes(query.toLowerCase())),
    [projects, query]
  );

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    if (!supabase) throw new Error("Supabase Auth is not configured for this preview.");
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error("Your session has expired. Please sign in again.");
    const response = await fetch(\`\${API_BASE}\${path}\`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Authorization: \`Bearer \${session.access_token}\`,
        ...(init?.headers ?? {}),
      },
    });
    if (!response.ok) {
      let message = \`Request failed (\${response.status})\`;
      try {
        const body = await response.json();
        message = body.detail ?? message;
      } catch { /* keep the HTTP status message */ }
      throw new Error(message);
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }

  async function loadProjects() {
    setLoading(true);
    setError("");
    try {
      const data = await request<Project[]>("/api/v1/projects");
      setProjects(data);
      setNotice(data.length ? "Your saved projects are ready." : "Your workspace is ready for its first project.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load projects.");
      setNotice("The project API could not be reached.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return;
      if (!session) { setUser(null); setLoading(false); return; }
      try {
        const account = await request<User>("/api/v1/auth/me");
        if (active) { setUser(account); await loadProjects(); }
      } catch {
        if (active) { setUser(null); setProjects([]); setLoading(false); }
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === "INITIAL_SESSION") return;
      if (!session) {
        setUser(null); setProjects([]); setLoading(false);
      } else {
        setUser({ id: session.user.id, email: session.user.email ?? "", created_at: session.user.created_at });
        window.setTimeout(() => { if (active) void loadProjects(); }, 0);
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [supabase]);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (authLoading) return;
    if (!supabase) { setError("Authentication is not configured yet. Please try again later."); return; }
    setAuthLoading(true);
    setError("");
    setAuthNotice("");
    try {
      if (authMode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (signUpError) throw signUpError;
        setAuthPassword("");
        if (!data.session) {
          setAuthNotice("Account created. Check your email for the verification link, then return here to sign in.");
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (signInError) throw signInError;
      }
      const account = await request<User>("/api/v1/auth/me");
      setUser(account);
      setAuthPassword("");
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function signInWithGoogle() {
    if (!supabase || authLoading) {
      setError("Supabase Auth is not configured yet.");
      return;
    }
    setAuthLoading(true);
    setError("");
    setAuthNotice("");
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (oauthError) {
      setError(oauthError.message);
      setAuthLoading(false);
    }
  }

