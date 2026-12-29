"use client";

import { useMemo, useState } from "react";
import {
  Aperture, AudioLines, Clapperboard, Film, FolderOpen, Image as ImageIcon,
  LayoutDashboard, Menu, Mic2, Plus, Search, Settings2, Sparkles, WandSparkles,
  X, ArrowUpRight, Clock3, Video, ChevronDown, CheckCircle2
} from "lucide-react";

type Project = { id: number; title: string; kind: string; updated: string; status: string; };

const initialProjects: Project[] = [
  { id: 1, title: "Brand launch campaign", kind: "Advertisement", updated: "Today", status: "Draft" },
  { id: 2, title: "A story worth telling", kind: "Cinematic film", updated: "Yesterday", status: "In progress" },
  { id: 3, title: "Product showcase", kind: "Social video", updated: "Dec 26", status: "Draft" },
];

const tools = [
  { name: "AI Video", detail: "Turn a prompt or image into a video", icon: Video, tag: "Coming next" },
  { name: "AI Image", detail: "Create visual concepts and frames", icon: ImageIcon, tag: "Coming next" },
  { name: "Voice Studio", detail: "Voice-over and multilingual dubbing", icon: Mic2, tag: "Coming next" },
  { name: "Film Maker", detail: "Plan scenes and maintain story continuity", icon: Clapperboard, tag: "Workspace" },
  { name: "Audio Studio", detail: "Plan sound, ambience and voice tracks", icon: AudioLines, tag: "Coming next" },
  { name: "Video Editor", detail: "Arrange clips and build a final cut", icon: Film, tag: "Coming next" },
];

export default function Home() {
  const [projects, setProjects] = useState(initialProjects);
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("Your creative workspace is ready.");
  const filtered = useMemo(() => projects.filter(p => p.title.toLowerCase().includes(query.toLowerCase())), [projects, query]);

  function createProject() {
    const title = newTitle.trim();
    if (!title) return;
    setProjects(current => [{ id: Date.now(), title, kind: "New project", updated: "Just now", status: "Draft" }, ...current]);
    setNewTitle("");
    setShowCreate(false);
    setNotice(`“${title}” was added to this workspace.`);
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
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu/></button><div className="crumb">Workspace <span>/</span> Overview</div><div className="top-actions"><span className="status-pill"><i/> Foundation preview</span><button className="icon-btn" aria-label="Settings"><Settings2 size={18}/></button></div></header>
        <div className="content">
          <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR CREATIVE COMMAND CENTER</div><h1>Make something<br/><em>remarkable.</em></h1><p>Bring your ideas into the studio. Plan, create and shape your next production.</p><button className="primary-btn" onClick={() => setShowCreate(true)}><Plus size={17}/> Start a project</button></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="hero-frame"><div className="frame-top"><span>SAEED / STUDIO 001</span><span>CREATIVE MODE</span></div><div className="frame-aperture"><Aperture size={86} strokeWidth={0.8}/></div><div className="frame-bottom"><span>IDEA → IMAGE → MOTION</span><span>∞</span></div></div><div className="float-chip"><span className="pulse"/> YOUR NEXT STORY STARTS HERE</div></div></section>

          <div className="notice"><CheckCircle2 size={16}/><span>{notice}</span><span className="notice-note">M0 FOUNDATION</span></div>

          <section className="section" id="tools"><div className="section-heading"><div><span className="eyebrow">THE PRODUCTION FLOOR</span><h2>Creative tools</h2></div><span className="muted">Your studio, one workspace</span></div><div className="tool-grid">{tools.map(({name, detail, icon: Icon, tag}) => <button className="tool-card" key={name} onClick={() => setNotice(`${name} is mapped in the roadmap. Its production engine will be connected in a later milestone.`)}><div className="tool-icon"><Icon size={20}/></div><div className="tool-copy"><strong>{name}</strong><span>{detail}</span></div><span className="tool-tag">{tag}</span><ArrowUpRight className="tool-arrow" size={16}/></button>)}</div></section>

          <section className="section projects-section" id="projects"><div className="section-heading"><div><span className="eyebrow">YOUR WORK, ORGANIZED</span><h2>Recent projects</h2></div><div className="project-actions"><label className="search"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a project"/></label><button className="outline-btn" onClick={() => setShowCreate(true)}><Plus size={15}/> New project</button></div></div><div className="project-list">{filtered.length ? filtered.map((p, i) => <div className="project-row" key={p.id}><div className={`project-thumb thumb-${i % 3}`}><Film size={23}/></div><div className="project-info"><strong>{p.title}</strong><span>{p.kind}</span></div><span className={`project-status ${p.status === "In progress" ? "working" : ""}`}>{p.status}</span><span className="project-date"><Clock3 size={13}/>{p.updated}</span><button className="row-more" aria-label={`Open ${p.title}`} onClick={() => setNotice(`Project “${p.title}” selected. Persistent project pages are part of milestone M1.`)}><ArrowUpRight size={17}/></button></div>) : <div className="empty">No projects match that search.</div>}</div></section>

          <footer><span>© 2026 SAEED AI STUDIO</span><span>BUILT FOR THE NEXT FRAME <Aperture size={13}/></span></footer>
        </div>
      </section>

      {showCreate && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowCreate(false); }}><div className="modal"><button className="modal-close" onClick={() => setShowCreate(false)} aria-label="Close"><X size={18}/></button><div className="modal-icon"><Plus size={21}/></div><span className="eyebrow">NEW CREATIVE PROJECT</span><h2>Give your idea a name.</h2><p>Start with a project space. You can shape the production brief next.</p><input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} onKeyDown={e => e.key === "Enter" && createProject()} placeholder="e.g. My first commercial"/><div className="modal-actions"><button className="outline-btn" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary-btn" disabled={!newTitle.trim()} onClick={createProject}>Create project <ArrowUpRight size={16}/></button></div><small>Foundation preview: project list is currently held in this browser session.</small></div></div>}
    </main>
  );
}
