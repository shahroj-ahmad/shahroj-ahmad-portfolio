import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { certificates, journey, profile, projects, skillGroups } from "./data/profile";

const Scene = lazy(() => import("./Scene"));
const navItems = [["Home", "home"], ["About", "about"], ["Skills", "skills"], ["Projects", "projects"], ["Journey", "journey"], ["Learning", "recognition"], ["Contact", "contact"]] as const;

function goToSlide(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  const topbarHeight = document.querySelector<HTMLElement>(".topbar")?.offsetHeight ?? 78;
  const scrollTarget = section.offsetTop - topbarHeight - 16;
  window.history.replaceState(null, "", `#${id}`);
  const stage = section.querySelector<HTMLElement>(".container") ?? section.querySelector<HTMLElement>(".hero-copy");
  if (stage) {
    stage.classList.remove("slide-entering");
    void stage.offsetWidth;
    stage.classList.add("slide-entering");
    stage.addEventListener("animationend", () => stage.classList.remove("slide-entering"), { once: true });
  }
  window.scrollTo({ top: scrollTarget, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function useWebGL() {
  return useMemo(() => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch { return false; } }, []);
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const current = [...document.querySelectorAll<HTMLElement>("main section[id]")].filter((s) => s.getBoundingClientRect().top < innerHeight * 0.44).at(-1)?.id;
      if (current) setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <header className={`topbar ${scrolled ? "topbar-scrolled" : ""}`}>
    <a className="brand" href="#home" aria-label="Shahroj Ahmad home"><span className="brand-mark">S<span>A</span></span><span className="brand-name">SHAHROJ<span className="muted">.AHMAD</span></span></a>
    <button className="menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
    <nav className={open ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">{navItems.map(([label, id]) => <a key={id} className={active === id ? "nav-active" : ""} href={`#${id}`} onClick={(event) => { event.preventDefault(); setOpen(false); goToSlide(id); }}>{label}</a>)}<a className="nav-resume" href={profile.resumePath || "#contact"} download={profile.resumePath ? true : undefined} aria-label={profile.resumePath ? "Download resume" : "Resume file placeholder; open contact section"}>Resume <span>{profile.resumePath ? "↓" : "↗"}</span></a></nav>
  </header>;
}

function Hero() {
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  return <section className="hero" id="home">
    <div className="hero-grid" aria-hidden="true" /><div className="hero-glow" aria-hidden="true" />
    <div className="hero-copy">
      <motion.div initial={reduced ? false : { opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="eyebrow"><i /> AVAILABLE FOR COLLABORATION <span>·</span> LUCKNOW, INDIA</motion.div>
      <motion.p initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }} className="hello">HELLO, I'M</motion.p>
      <motion.h1 initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.18 }}>SHAHROJ<br /><span>AHMAD<span className="period">.</span></span></motion.h1>
      <div className="hero-role"><span className="role-line" />AI/ML DEVELOPER<span className="role-index">01 / 07</span></div>
      <p className="hero-tagline">{profile.tagline}</p>
      <p className="hero-summary">Turning curiosity into intelligent, human-centered technology.<br className="desktop-break" /> Exploring the intersection of data, design, and code.</p>
      <div className="hero-actions"><a className="button button-primary" href="#projects" onClick={(event) => { event.preventDefault(); goToSlide("projects"); }}>EXPLORE PROJECTS <span>↗</span></a><a className="button button-quiet" href={profile.resumePath || "#contact"} download={profile.resumePath ? true : undefined}>{profile.resumePath ? "DOWNLOAD RESUME" : "RESUME · ADD FILE"} <span>{profile.resumePath ? "↓" : "↗"}</span></a></div>
      <div className="hero-coordinates">26°50' N &nbsp; 80°56' E <span>·</span> BUILDING WHAT'S NEXT</div>
    </div>
    <div className="hero-art" aria-label="Animated 3D neuron network visualization">{webgl && !reduced ? <Suspense fallback={<div className="core-fallback" />}><Scene /></Suspense> : <div className="core-fallback"><div className="fallback-orb" /><span>NEURAL NETWORK · 01</span></div>}<div className="art-caption"><span>FIG. 01</span><span>NEURAL NETWORK / 001</span></div></div>
    <a className="scroll-cue" href="#about" onClick={(event) => { event.preventDefault(); goToSlide("about"); }}><span className="scroll-stem" />SCROLL TO EXPLORE</a>
    <span className="hero-side-note">ARTIFICIAL INTELLIGENCE&nbsp; / &nbsp;HUMAN CURIOSITY</span>
  </section>;
}

function SectionTitle({ label, title, number }: { label: string; title: ReactNode; number: string }) {
  return <div className="section-title"><div className="section-kicker"><span>{number}</span><i />{label}</div><h2>{title}</h2></div>;
}

function About() {
  return <section id="about" className="section about-section"><div className="container"><SectionTitle label="A LITTLE ABOUT ME" title={<>BEYOND THE <em>CODE.</em></>} number="01" />
    <div className="about-grid"><div className="portrait-frame"><div className="portrait-placeholder"><div className="portrait-orbit orbit-one" /><div className="portrait-orbit orbit-two" /><span className="portrait-initials">SA</span><span className="portrait-caption">IMAGE PLACEHOLDER</span></div><span className="portrait-index">FIG. 01&nbsp; / &nbsp;THE BUILDER</span></div>
      <div className="about-copy"><div className="large-intro">Curiosity is the<br />beginning of <em>everything.</em></div><p>{profile.bio}</p><p className="small-note">{profile.aboutNote}</p><div className="education-card"><div className="education-icon">⌂</div><div><span className="card-overline">CURRENTLY LEARNING</span><h3>{profile.education}</h3><p>{profile.college}</p></div><span className="education-arrow">↗</span></div><div className="about-foot"><span>BASED IN LUCKNOW, INDIA</span><span>26.8467° N&nbsp; 80.9462° E</span></div></div></div>
  </div></section>;
}

function Skills() {
  return <section className="section skills-section" id="skills"><div className="container"><SectionTitle label="THE TOOLS I EXPLORE" title={<>MY TECHNICAL <em>UNIVERSE.</em></>} number="02" /><div className="skills-intro"><p>A growing toolkit for turning complex problems into thoughtful solutions.</p><span>NO SCORES. JUST THE CRAFT.</span></div><div className="skill-grid">{skillGroups.map((group, i) => <motion.article key={group.title} whileHover={{ y: -4 }} className="skill-card"><div className="skill-card-head"><span className="skill-icon">{group.icon}</span><span className="skill-count">0{i + 1}</span></div><h3>{group.title}</h3><div className="skill-tags">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></motion.article>)}</div></div></section>;
}

function ProjectCard({ project }: { project: typeof projects[number] }) {
  const [open, setOpen] = useState(false);
  return <motion.article className={`project-card accent-${project.accent}`} whileHover={{ y: -6, rotateX: 1.3 }} transition={{ duration: 0.25 }}>
    <div className="project-image"><div className="project-art-grid" /><div className="project-art-orb" /><span className="project-image-label">PROJECT / {project.number}</span><span className="project-image-code">{project.number} — 0{Number(project.number) + 3}</span></div>
    <div className="project-content"><div className="project-category">{project.category}</div><h3>{project.title}</h3><p>{project.description}</p><div className="project-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><div className="project-links"><button onClick={() => setOpen(!open)} aria-expanded={open}>PROJECT NOTES <span>{open ? "−" : "+"}</span></button>{project.github ? <a href={project.github} target="_blank" rel="noreferrer">GITHUB ↗</a> : <span className="unavailable-link">GITHUB · ADD URL</span>}{project.demo ? <a href={project.demo} target="_blank" rel="noreferrer">LIVE ↗</a> : <span className="unavailable-link">LIVE · ADD URL</span>}</div>{open && <div className="project-details"><b>Details to add</b><p>Replace this sample summary with the project problem, your contribution, outcomes, and verified repository or demo links.</p></div>}</div>
  </motion.article>;
}

function Projects() {
  return <section className="section projects-section" id="projects"><div className="container"><SectionTitle label="SELECTED EXPLORATIONS" title={<>EXPLORING MY <em>WORK.</em></>} number="03" /><div className="projects-intro"><p>Ideas at the intersection of intelligence and impact.</p><span>04 PROJECT SPOTLIGHTS</span></div><div className="project-grid">{projects.map((p) => <ProjectCard key={p.number} project={p} />)}</div></div></section>;
}

function Journey() {
  return <section className="section journey-section" id="journey"><div className="container"><SectionTitle label="EDUCATION & EXPERIENCE" title={<>MY <em>JOURNEY.</em></>} number="04" /><div className="timeline">{journey.map((item, i) => <article className="timeline-item" key={item.title}><div className="timeline-marker"><span>{String(i + 1).padStart(2, "0")}</span></div><div className="timeline-content"><div className="timeline-date">{item.date}</div><h3>{item.title}</h3><div className="timeline-subtitle">{item.subtitle}</div><div className="timeline-org">{item.organization}</div><p>{item.detail}</p></div><span className="timeline-status">{i === 0 ? "CURRENT" : "EDITABLE"}</span></article>)}</div></div></section>;
}

function Recognition() {
  return <section className="section recognition-section" id="recognition"><div className="container"><SectionTitle label="CONTINUOUSLY CURIOUS" title={<>RECOGNITION & <em>LEARNING.</em></>} number="05" /><div className="certificate-grid">{certificates.map((cert, i) => <article className="certificate-card" key={`${cert.title}-${i}`}><div className="certificate-preview"><div className="certificate-lines"><span /><span /><span /></div><span className="certificate-seal">✳</span><small>CERTIFICATE / {String(i + 1).padStart(2, "0")}</small></div><div className="certificate-meta"><div><h3>{cert.title}</h3><p>{cert.issuer} <span>·</span> {cert.date}</p>{cert.credentialId && <small className="credential-id">ID · {cert.credentialId}</small>}</div>{cert.url ? <a href={cert.url} target="_blank" rel="noreferrer" aria-label={`View ${cert.title} on LinkedIn`}>LINKEDIN ↗</a> : <span className="cert-placeholder">ADD</span>}</div></article>)}</div><p className="cert-note">Listed on the <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn profile ↗</a>. Add certificate images to <code>public/certificates/</code> when available.</p></div></section>;
}

function Contact() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const form = event.currentTarget;
    data.append("access_key", profile.web3formsAccessKey);
    data.append("from_name", "Shahroj Ahmad Portfolio");
    data.append("botcheck", "");
    setSending(true);
    setStatus("Sending your message…");
    try {
      const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data, headers: { Accept: "application/json" } });
      const result = await response.json() as { success?: boolean; message?: string };
      if (response.ok && result.success) {
        setStatus("Message sent successfully. Thanks for reaching out!");
        form.reset();
      } else {
        setStatus(result.message || "The message could not be sent. Please try again in a moment.");
      }
    } catch {
      setStatus("Could not reach the form service. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };
  return <section className="section contact-section" id="contact"><div className="container"><SectionTitle label="HAVE SOMETHING IN MIND?" title={<>LET'S BUILD SOMETHING <em>AMAZING.</em></>} number="06" /><div className="contact-grid"><div className="contact-copy"><div className="contact-big">Good things<br />start with <em>hello.</em></div><p>Have a question, an idea, or a collaboration in mind? Leave a note and let’s start a conversation.</p><div className="social-list">{[["EMAIL", profile.email ? `mailto:${profile.email}` : ""], ["LINKEDIN", profile.linkedin], ["GITHUB", profile.github]].map(([label, link]) => <div key={label} className="social-row"><span>{label}</span>{link ? <a href={link} target={label === "EMAIL" ? undefined : "_blank"} rel="noreferrer">{label === "EMAIL" ? profile.email : "OPEN PROFILE"} ↗</a> : <span className="social-placeholder">ADD LINK IN PROFILE DATA</span>}</div>)}</div></div>
    <form className="contact-form" onSubmit={onSubmit}><input className="botcheck" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" /><div className="form-row"><label>Your name<input name="name" type="text" autoComplete="name" placeholder="Ada Lovelace" required minLength={2} /></label><label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label></div><label>Subject<input name="subject" type="text" placeholder="A little about your message" required minLength={3} /></label><label>Your message<textarea name="message" rows={5} placeholder="Tell me what's on your mind..." required minLength={10} /></label><button className="button button-primary submit-button" type="submit" disabled={sending}>{sending ? "SENDING…" : "SEND MESSAGE"} <span>{sending ? "◌" : "↗"}</span></button><div className={`form-status ${status ? "status-visible" : ""}`} role="status" aria-live="polite">{status}</div><p className="form-note">Messages go to the email account connected to the form key. Your email is used for replies.</p></form>
  </div></div></section>;
}

function Footer() {
  return <footer className="footer"><div className="container footer-inner"><a className="brand" href="#home"><span className="brand-mark">S<span>A</span></span><span className="brand-name">SHAHROJ<span className="muted">.AHMAD</span></span></a><p>DESIGNED WITH INTENTION. BUILT WITH CURIOSITY.</p><a className="back-top" href="#home">BACK TO TOP ↑</a><span className="copyright">© {new Date().getFullYear()} · SHAHROJ AHMAD</span></div></footer>;
}

function Loader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem("portfolio-intro"));
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!show) return;
    const start = performance.now(); let frame = 0;
    const tick = (now: number) => { const next = Math.min(100, Math.round((now - start) / 6)); setProgress(next); if (next < 100) frame = requestAnimationFrame(tick); else { sessionStorage.setItem("portfolio-intro", "done"); window.setTimeout(() => setShow(false), 180); } };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [show]);
  return <AnimatePresence>{show && <motion.div className="loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.32 }} aria-label={`Loading portfolio ${progress}%`}><div className="loader-inner"><div className="loader-logo">S<span>A</span></div><div className="loader-name">SHAHROJ AHMAD</div><div className="loader-track"><motion.div animate={{ width: `${progress}%` }} /></div><div className="loader-percent">INITIALIZING EXPERIENCE <span>{String(progress).padStart(3, "0")}%</span></div></div></motion.div>}</AnimatePresence>;
}

export default function App() {
  const reduced = useReducedMotion();
  const cursorGlow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches || !cursorGlow.current) return;
    const glow = cursorGlow.current;
    const move = (event: PointerEvent) => { glow.style.transform = `translate3d(${event.clientX - 180}px, ${event.clientY - 180}px, 0)`; };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduced]);
  useEffect(() => {
    if (reduced) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapModule, triggerModule]) => {
      if (disposed) return;
      const gsap = gsapModule.default;
      gsap.registerPlugin(triggerModule.ScrollTrigger);
      const context = gsap.context(() => {
        const isMobile = window.matchMedia("(max-width: 680px)").matches;
        gsap.to(".scroll-progress-fill", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.12 },
        });
        gsap.utils.toArray<HTMLElement>("main .section").forEach((section) => {
          const depth = isMobile ? 70 : 185;
          const tilt = isMobile ? 5 : 12;
          gsap.timeline({
            scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.8 },
          })
            .fromTo(section,
              { rotationX: tilt, scale: isMobile ? 0.96 : 0.92, z: -depth, autoAlpha: 0.72, transformOrigin: "50% 50%" },
              { rotationX: 0, scale: 1, z: 0, autoAlpha: 1, duration: 0.46, ease: "none" },
            )
            .to(section,
              { rotationX: isMobile ? -3 : -8, scale: isMobile ? 0.985 : 0.965, z: -depth * 0.42, autoAlpha: 0.82, duration: 0.54, ease: "none" },
            );
        });
        gsap.utils.toArray<HTMLElement>(".section-title").forEach((title) => {
          gsap.fromTo(title, { autoAlpha: 0, y: 18 }, {
            autoAlpha: 1, y: 0, duration: 0.65, ease: "power2.out",
            scrollTrigger: { trigger: title, start: "top 90%", once: true },
          });
        });
      });
      cleanup = () => context.revert();
    });
    return () => { disposed = true; cleanup?.(); };
  }, [reduced]);
  return <><Loader /><div className="scroll-progress" aria-hidden="true"><div className="scroll-progress-fill" /></div><Header /><main><Hero /><About /><Skills /><Projects /><Journey /><Recognition /><Contact /></main><Footer /><a href="#home" className="back-top-fixed" aria-label="Back to top">↑</a><div ref={cursorGlow} className="cursor-glow" aria-hidden="true" /></>;
}
