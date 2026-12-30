"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { FormEvent } from "react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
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

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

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
    if (!API_BASE) throw new Error("The Studio API has not been connected to this preview yet.");
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error("Your session has expired. Please sign in again.");
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        ...(init?.headers ?? {}),
      },
    });
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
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
    if (!API_BASE) {
      setProjects([]);
      setNotice("Your account is connected. Project storage will be enabled when the Studio API is deployed.");
      setLoading(false);
      return;
    }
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
    if (!supabase) { setLoading(false); return; }
    let active = true;
    supabase.auth.getSession().then(async ({ data }: { data: { session: Session | null } }) => {
      const session = data.session;
      if (!active) return;
      if (!session) { setUser(null); setLoading(false); return; }
      if (active) {
        setUser({ id: session.user.id, email: session.user.email ?? "", created_at: session.user.created_at });
        await loadProjects();
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) => {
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
    setAuthLoading(true); setError(""); setAuthNotice("");
    try {
      if (authMode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: authEmail.trim(), password: authPassword,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (signUpError) throw signUpError;
        setAuthPassword("");
        if (!data.session) {
          setAuthNotice("Account created. Check your email for the verification link, then return here to sign in.");
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
        if (signInError) throw signInError;
      }
      const { data: { user: authUser }, error: userError } = await supabase.auth.getUser();
      if (userError || !authUser) throw userError ?? new Error("Could not read the authenticated account.");
      setUser({ id: authUser.id, email: authUser.email ?? "", created_at: authUser.created_at });
      setAuthPassword("");
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally { setAuthLoading(false); }
  }

  async function signInWithGoogle() {
    if (!supabase || authLoading) { setError("Supabase Auth is not configured yet."); return; }
    setAuthLoading(true); setError(""); setAuthNotice("");
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (oauthError) { setError(oauthError.message); setAuthLoading(false); }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setUser(null); setProjects([]); setNotice("Sign in to open your private workspace.");
  }

  function openCreate() {
    setActiveProjectId(null);
    setNewTitle("");
    setModalMode("create");
  }

  function openEdit(project: Project) {
    setActiveProjectId(project.id);
    setNewTitle(project.title);
    setModalMode("edit");
  }

  async function saveProject() {
    const title = newTitle.trim();
    if (!title || saving) return;
    setSaving(true);
    setError("");
    try {
      if (modalMode === "edit" && activeProjectId) {
        const updated = await request<Project>(`/api/v1/projects/${activeProjectId}`, {
          method: "PATCH",
          body: JSON.stringify({ title }),
        });
        setProjects(current => current.map(project => project.id === updated.id ? updated : project));
        setNotice(`“${updated.title}” was updated and saved.`);
      } else {
        const created = await request<Project>("/api/v1/projects", {
          method: "POST",
          body: JSON.stringify({ title, project_type: "general" }),
        });
        setProjects(current => [created, ...current]);
        setNotice(`“${created.title}” was saved to your workspace.`);
      }
      setModalMode(null);
      setNewTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save project.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(project: Project) {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    setError("");
    try {
      await request<void>(`/api/v1/projects/${project.id}`, { method: "DELETE" });
      setProjects(current => current.filter(item => item.id !== project.id));
      setNotice(`“${project.title}” was deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete project.");
    }
  }

  if (!user && !showAuth) {
    return <PublicLanding onSignIn={() => setShowAuth(true)} />;
  }

  if (!user) {
    return (
      <main className="auth-shell">
        <form className="auth-card" onSubmit={submitAuth}>
          <button className="auth-back" type="button" onClick={() => { setShowAuth(false); setError(""); }}>← Back to Saeed AI Studio</button>
          <div className="brand auth-brand"><div className="brand-mark"><Aperture size={22}/></div><div><strong>SAEED</strong><span>AI STUDIO</span></div></div>
          <span className="eyebrow">YOUR PRIVATE CREATIVE WORKSPACE</span>
          <h1>{authMode === "register" ? "Create your account." : "Welcome back."}</h1>
          <p>{authMode === "register" ? "Register to save and protect your creative projects." : "Sign in to continue working on your projects."}</p>
          {error && <div className="error-banner" role="alert">{error}</div>}
          {authNotice && <div className="notice" role="status">{authNotice}</div>}
          <button className="google-auth-btn" type="button" onClick={() => void signInWithGoogle()} disabled={authLoading || !supabase}><Chrome size={18}/> Continue with Google</button>
          <div className="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>
          <label>Email address<input type="email" autoComplete="email" required value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="you@example.com"/></label>
          <label>Password<input type="password" autoComplete={authMode === "register" ? "new-password" : "current-password"} minLength={authMode === "register" ? 12 : 1} maxLength={128} required value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder={authMode === "register" ? "At least 12 characters" : "Your password"}/></label>
          <button className="primary-btn auth-submit" type="submit" disabled={authLoading || !supabase}>{authLoading ? "Please wait…" : authMode === "register" ? "Create secure account" : "Sign in"} <ArrowUpRight size={16}/></button>
          <button className="auth-switch" type="button" onClick={() => { setAuthMode(authMode === "register" ? "login" : "register"); setError(""); }}>{authMode === "register" ? "Already registered? Sign in" : "New to Saeed AI Studio? Create an account"}</button>
          <small>Authentication and account recovery are managed by Saeed Media Hub’s Supabase identity service. Your workspace is private to your account.</small>
        </form>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Aperture size={22}/></div><div><strong>SAEED</strong><span>AI STUDIO</span></div><button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18}/></button></div>
        <div className="workspace-label">WORKSPACE <ChevronDown size={13}/></div>
        <nav>
          <a className="nav-link active" href="#overview"><LayoutDashboard size={17}/> Overview</a>
          <a className="nav-link" href="#projects"><FolderOpen size={17}/> My projects</a>
          <a className="nav-link" href="#tools"><WandSparkles size={17}/> Creative tools</a>
        </nav>
        <div className="side-bottom"><a className="nav-link" href="#settings"><Settings2 size={17}/> Settings</a><div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><strong>Creator plan</strong><p>Free foundation access</p><span>Early access workspace</span></div><div className="profile"><div className="avatar">S</div><div><strong>Saeed</strong><span>Studio owner</span></div><span className="online-dot"/></div></div>
      </aside>

      <section className="main-panel">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu/></button><div className="crumb">Workspace <span>/</span> Overview</div><div className="top-actions"><span className="status-pill"><i/> {user.email}</span><button className="outline-btn" onClick={() => void signOut()}>Sign out</button></div></header>
        <div className="content" id="overview">
          <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR CREATIVE COMMAND CENTER</div><h1>Make something<br/><em>remarkable.</em></h1><p>Bring your ideas into the studio. Plan, create and shape your next production.</p><button className="primary-btn" onClick={openCreate}><Plus size={17}/> Start a project</button></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="hero-frame"><div className="frame-top"><span>SAEED / STUDIO 001</span><span>CREATIVE MODE</span></div><div className="frame-aperture"><Aperture size={86} strokeWidth={0.8}/></div><div className="frame-bottom"><span>IDEA → IMAGE → MOTION</span><span>∞</span></div></div><div className="float-chip"><span className="pulse"/> YOUR NEXT STORY STARTS HERE</div></div></section>

          <div className="notice"><CheckCircle2 size={16}/><span>{notice}</span><span className="notice-note">M1 / PROJECTS</span></div>
          {error && <div className="error-banner" role="alert">{error}</div>}

          <section className="section" id="tools"><div className="section-heading"><div><span className="eyebrow">THE PRODUCTION FLOOR</span><h2>Creative tools</h2></div><span className="muted">Your studio, one workspace</span></div><div className="tool-grid">{tools.map(({name, detail, icon: Icon, tag}) => <button className="tool-card" key={name} onClick={() => setNotice(`${name} is mapped in the roadmap. Its production engine will be connected in a later milestone.`)}><div className="tool-icon"><Icon size={20}/></div><div className="tool-copy"><strong>{name}</strong><span>{detail}</span></div><span className="tool-tag">{tag}</span><ArrowUpRight className="tool-arrow" size={16}/></button>)}</div></section>

          <section className="section projects-section" id="projects"><div className="section-heading"><div><span className="eyebrow">YOUR WORK, ORGANIZED</span><h2>Recent projects</h2></div><div className="project-actions"><label className="search"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a project"/></label><button className="outline-btn" onClick={openCreate}><Plus size={15}/> New project</button></div></div>
            <div className="project-list">
              {loading ? <div className="empty">Loading saved projects…</div> : filtered.length ? filtered.map((project, index) => <div className="project-row" key={project.id}><div className={`project-thumb thumb-${index % 3}`}><Film size={23}/></div><div className="project-info"><strong>{project.title}</strong><span>{project.project_type.replaceAll("_", " ")}</span></div><span className={`project-status ${project.status === "in_progress" ? "working" : ""}`}>{project.status.replaceAll("_", " ")}</span><span className="project-date"><Clock3 size={13}/>{friendlyDate(project.updated_at)}</span><div className="project-row-actions"><button className="row-action" onClick={() => openEdit(project)} aria-label={`Rename ${project.title}`} title="Rename"><Pencil size={15}/></button><button className="row-action danger" onClick={() => void deleteProject(project)} aria-label={`Delete ${project.title}`} title="Delete"><Trash2 size={15}/></button></div></div>) : <div className="empty">{query ? "No projects match that search." : "No saved projects yet. Create your first one to get started."}</div>}
            </div>
          </section>

          <footer><span>© 2026 SAEED AI STUDIO</span><span>BUILT FOR THE NEXT FRAME <Aperture size={13}/></span></footer>
        </div>
      </section>

      {modalMode && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModalMode(null); }}><div className="modal"><button className="modal-close" onClick={() => setModalMode(null)} aria-label="Close"><X size={18}/></button><div className="modal-icon"><Plus size={21}/></div><span className="eyebrow">{modalMode === "edit" ? "EDIT PROJECT" : "NEW CREATIVE PROJECT"}</span><h2>{modalMode === "edit" ? "Rename your project." : "Give your idea a name."}</h2><p>{modalMode === "edit" ? "Your change will be saved to the workspace." : "Start with a saved project space. You can shape the production brief next."}</p><input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} onKeyDown={e => e.key === "Enter" && void saveProject()} placeholder="e.g. My first commercial"/><div className="modal-actions"><button className="outline-btn" onClick={() => setModalMode(null)}>Cancel</button><button className="primary-btn" disabled={!newTitle.trim() || saving} onClick={() => void saveProject()}>{saving ? "Saving…" : modalMode === "edit" ? "Save changes" : "Create project"} <ArrowUpRight size={16}/></button></div><small>Projects are stored by the API in PostgreSQL.</small></div></div>}
    </main>
  );
}
