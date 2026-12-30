"use client";

import { Aperture, ArrowRight, AudioLines, Clapperboard, Image as ImageIcon, Mic2, Play, Sparkles, Video, WandSparkles } from "lucide-react";

type Props = { onSignIn: () => void };

const capabilities = [
  { icon: Video, title: "AI Video Studio", copy: "Develop video concepts and production workflows.", status: "In development" },
  { icon: ImageIcon, title: "AI Image Studio", copy: "Shape visual concepts, frames and creative direction.", status: "In development" },
  { icon: Mic2, title: "Voice & Dubbing", copy: "Plan voice-over, narration and multilingual productions.", status: "Planned" },
  { icon: Clapperboard, title: "Film Maker", copy: "Organise scenes, scripts and production continuity.", status: "Workspace foundation" },
  { icon: AudioLines, title: "Audio Studio", copy: "Prepare voice, sound and audio production workflows.", status: "Planned" },
  { icon: WandSparkles, title: "Creative Workspace", copy: "Keep briefs, projects and creative work organised.", status: "Workspace foundation" },
];

export default function PublicLanding({ onSignIn }: Props) {
  return (
    <main className="public-site">
      <header className="public-nav">
        <a className="public-brand" href="#home" aria-label="Saeed AI Studio home">
          <span className="public-brand-mark"><Aperture size={22}/></span>
          <span><strong>SAEED</strong><small>AI STUDIO</small></span>
        </a>
        <nav className="public-nav-links" aria-label="Main navigation">
          <a href="#capabilities">Studio</a><a href="#how-it-works">How it works</a><a href="#about">About</a>
        </nav>
        <div className="public-nav-actions">
          <button className="public-signin" onClick={onSignIn}>Sign in</button>
          <button className="public-cta small" onClick={onSignIn}>Create account <ArrowRight size={15}/></button>
        </div>
      </header>

      <section className="public-hero" id="home">
        <div className="public-hero-copy">
          <span className="public-kicker"><Sparkles size={14}/> THE CREATIVE INTELLIGENCE WORKSPACE</span>
          <h1>Your ideas deserve<br/><em>a bigger canvas.</em></h1>
          <p>Bring your creative thinking, production planning and AI-powered workflows into one connected studio. From the first idea to the final frame, make every creative decision count.</p>
          <div className="public-hero-actions">
            <button className="public-cta" onClick={onSignIn}>Enter the studio <ArrowRight size={17}/></button>
            <a className="public-secondary" href="#capabilities"><Play size={15}/> Explore the studio</a>
          </div>
          <div className="public-proof"><span><i/> Creative workspace foundation</span><span>One connected ecosystem</span></div>
        </div>
        <div className="public-hero-visual" aria-label="Abstract creative studio preview">
          <div className="visual-glow"/>
          <div className="visual-window">
            <div className="visual-window-top"><span><i/><i/><i/></span><small>SAEED / CREATIVE WORKSPACE</small><span>•••</span></div>
            <div className="visual-stage"><div className="visual-orbit orbit-a"/><div className="visual-orbit orbit-b"/><Aperture size={94} strokeWidth={0.8}/><span className="visual-stage-label">IDEA → CREATE → REFINE</span></div>
            <div className="visual-window-bottom"><span><Sparkles size={13}/> YOUR NEXT CREATION</span><span>STUDIO 001</span></div>
          </div>
          <div className="visual-float float-top"><Sparkles size={15}/> Creative intelligence</div>
          <div className="visual-float float-bottom"><span className="visual-pulse"/> Built to evolve</div>
        </div>
      </section>

      <section className="public-capabilities" id="capabilities">
        <div className="public-section-heading"><div><span className="public-kicker">INSIDE THE STUDIO</span><h2>One workspace.<br/><em>Many ways to create.</em></h2></div><p>Explore the creative tools planned for the Saeed AI Studio ecosystem. Capabilities are introduced in stages as their production engines become ready.</p></div>
        <div className="public-tool-grid">{capabilities.map(({icon: Icon,title,copy,status})=><article className="public-tool-card" key={title}><span className="public-tool-icon"><Icon size={21}/></span><span className="public-tool-status">{status}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>

      <section className="public-how" id="how-it-works">
        <span className="public-kicker">A BETTER CREATIVE FLOW</span><h2>From imagination to<br/><em>intentional production.</em></h2>
        <div className="public-steps"><article><b>01</b><h3>Bring your idea</h3><p>Start with a concept, brief or creative project.</p></article><article><b>02</b><h3>Build your workspace</h3><p>Organise projects and prepare your production workflow.</p></article><article><b>03</b><h3>Create and refine</h3><p>Use available studio capabilities as they are released.</p></article></div>
      </section>

      <section className="public-final-cta" id="about"><div><span className="public-kicker">SAEED MEDIA HUB · FLAGSHIP PRODUCT</span><h2>Make room for<br/><em>what's next.</em></h2><p>Saeed AI Studio is part of the Saeed Media Hub creative technology ecosystem.</p></div><button className="public-cta" onClick={onSignIn}>Get started <ArrowRight size={17}/></button></section>
      <footer className="public-footer"><a className="public-brand" href="#home"><span className="public-brand-mark"><Aperture size={19}/></span><span><strong>SAEED</strong><small>AI STUDIO</small></span></a><span>© 2026 Saeed Media Hub. Technology. Creativity. Entertainment.</span><button onClick={onSignIn}>Sign in</button></footer>
    </main>
  );
}
