import { useState, useEffect, useRef } from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hey! 👋 I'm Shreyaas's portfolio assistant. Ask me anything about his skills, projects, or experience!" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const currentInput = input;
    setMessages((prev) => [...prev, { role: "user", content: currentInput }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentInput }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply || "Sorry, I could not get a response." }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, something went wrong!" }]);
    }
    setLoading(false);
  };

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} className="chat-toggle-btn">
        {open
          ? <svg width="22" height="22" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" /></svg>
          : <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        }
      </button>

      {open && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-avatar">S</div>
            <div>
              <div className="chat-name">Shreyaas's Assistant</div>
              <div className="chat-status">● Online</div>
            </div>
          </div>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                <div className={`chat-bubble ${m.role}`}>{m.content}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-msg assistant">
                <div className="chat-bubble assistant">
                  <div className="typing-dots"><span /><span /><span /></div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="chat-input-row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask me anything..."
              className="chat-input"
            />
            <button onClick={send} disabled={loading} className="chat-send-btn">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setStatus("loading");
    try {
      const res = await fetch(`${BACKEND_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (res.ok) {
        setStatus("success");
        setName(""); setEmail(""); setMessage("");
        setTimeout(() => setStatus("idle"), 3000);
      } else { setStatus("error"); }
    } catch { setStatus("error"); }
  };

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <input className="contact-input" type="text" placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} required />
      <input className="contact-input" type="email" placeholder="Your Email" value={email} onChange={e => setEmail(e.target.value)} required />
      <textarea className="contact-input" placeholder="Your Message" rows={5} value={message} onChange={e => setMessage(e.target.value)} required />
      {status === "success" && <p className="form-success">✅ Message sent! I'll get back to you soon.</p>}
      {status === "error" && <p className="form-error">❌ Something went wrong. Try again.</p>}
      <button type="submit" className="btn" disabled={status === "loading"}>
        {status === "loading" ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [typedText, setTypedText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const roles = ["Web Developer", "Software Designer", "Programmer", "Software Developer"];
  const roleIndex = useRef(0);
  const charIndex = useRef(0);
  const deleting = useRef(false);

  useEffect(() => {
    const tick = () => {
      const current = roles[roleIndex.current];
      if (!deleting.current) {
        setTypedText(current.slice(0, charIndex.current + 1));
        charIndex.current++;
        if (charIndex.current === current.length) { deleting.current = true; setTimeout(tick, 1500); return; }
      } else {
        setTypedText(current.slice(0, charIndex.current - 1));
        charIndex.current--;
        if (charIndex.current === 0) { deleting.current = false; roleIndex.current = (roleIndex.current + 1) % roles.length; }
      }
      setTimeout(tick, deleting.current ? 60 : 100);
    };
    const t = setTimeout(tick, 500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const sections = ["home", "skills", "education", "experience", "contact"];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom >= 100) { setActiveSection(id); break; }
        }
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); };

  const skills = [
    { name: "HTML/CSS", icon: "🌐" }, { name: "JavaScript", icon: "⚡" },
    { name: "C / C++", icon: "⚙️" }, { name: "Python", icon: "🐍" },
    { name: "Java", icon: "☕" }, { name: "Git & GitHub", icon: "🔗" },
    { name: "MySQL", icon: "🗄️" }, { name: "Linux", icon: "🐧" },
  ];

  const projects = [
    { title: "Speech Emotion Classification", tag: "Research · Ongoing", desc: "End-to-end audio pipeline for speech emotion recognition using MFCC features and ML models.", tech: ["Python", "Audio ML", "EDA"] },
    { title: "CacheLab – CPU Cache Simulator", tag: "Systems · C++", desc: "Simulates FIFO, LRU, LFU cache algorithms with dynamic hit/miss rate visualization.", tech: ["C++", "Algorithms", "Visualization"] },
    { title: "Traffic Routing Engine", tag: "Graph Algorithms", desc: "Graph-based routing with BFS, DFS, Dijkstra. Benchmarks performance under varying traffic loads.", tech: ["C++", "Graphs", "Benchmarking"] },
    { title: "Personal Portfolio Website", tag: "Full Stack · Live", desc: "This very site! Full-stack developer portfolio with an AI-powered chatbot assistant.", tech: ["React", "Python", "OpenRouter AI"] },
  ];

  return (
    <div className="app">
      <header className="header">
        <span className="logo" onClick={() => scrollTo("home")}>Shreyaas</span>
        <nav className={`nav ${menuOpen ? "open" : ""}`}>
          {["home", "skills", "education", "experience", "contact"].map(link => (
            <button key={link} className={`nav-link ${activeSection === link ? "active" : ""}`} onClick={() => scrollTo(link)}>
              {link.charAt(0).toUpperCase() + link.slice(1)}
            </button>
          ))}
        </nav>
        <button className="hamburger" onClick={() => setMenuOpen(o => !o)}>☰</button>
      </header>

      <section id="home" className="section home-section fade-in">
        <div className="home-content">
          <p className="section-label">Welcome to my portfolio</p>
          <h1>Hi, I'm <span className="accent">Shreyaas</span></h1>
          <h2 className="typed-line">I'm a <span className="accent">{typedText}</span><span className="cursor-blink" /></h2>
          <p className="home-desc">
            Second-year B.Tech CSE student at SRM University. I build system simulators,
            algorithmic engines, data pipelines, and web apps. CGPA: <span className="accent bold">8.8/10</span>
          </p>
          <div className="home-btns">
            <button className="btn" onClick={() => scrollTo("contact")}>Hire Me</button>
            <button className="btn btn-outline" onClick={() => scrollTo("skills")}>View Work</button>
          </div>
          <div className="social-icons">
            <a href="https://github.com/itsShreyaas" target="_blank" rel="noreferrer" className="social-btn">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
            </a>
            <a href="https://www.linkedin.com/in/shreyaas-gupta-35896a324/" target="_blank" rel="noreferrer" className="social-btn">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            </a>
            <a href="https://www.instagram.com/shreyaas._.g/" target="_blank" rel="noreferrer" className="social-btn">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
            </a>
          </div>
        </div>
        <div className="home-img-wrap">
          <div className="home-img-circle">
            <img src="/shreyaas.jpeg" alt="Shreyaas" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          </div>
        </div>
      </section>

      <section id="skills" className="section fade-in">
        <p className="section-label">What I know</p>
        <h2 className="section-title">My <span className="accent">Skills</span></h2>
        <div className="skills-grid">
          {skills.map(s => (
            <div key={s.name} className="skill-card">
              <div className="skill-icon">{s.icon}</div>
              <div className="skill-name">{s.name}</div>
            </div>
          ))}
        </div>
        <p className="section-label" style={{ marginTop: "5rem" }}>What I've built</p>
        <h2 className="section-title">My <span className="accent">Projects</span></h2>
        <div className="projects-grid">
          {projects.map(p => (
            <div key={p.title} className="project-card">
              <p className="project-tag">{p.tag}</p>
              <h3 className="project-title">{p.title}</h3>
              <p className="project-desc">{p.desc}</p>
              <div className="tech-tags">
                {p.tech.map(t => <span key={t} className="tech-tag">{t}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="education" className="section fade-in">
        <p className="section-label">Academic background</p>
        <h2 className="section-title">My <span className="accent">Education</span></h2>
        <div className="timeline">
          {[
            { title: "B.Tech in Computer Science & Engineering", sub: "SRM Institute of Science & Technology, Chennai", detail: "CGPA: 8.8/10 · 2024 – 2028 (Expected)" },
            { title: "Non-Medical (Class XII)", sub: "ASAM Memorial Senior Secondary School, Chennai", detail: "2022 – 2024" },
          ].map(e => (
            <div key={e.title} className="timeline-card">
              <h3 className="timeline-title">{e.title}</h3>
              <p className="timeline-sub">{e.sub}</p>
              <p className="timeline-detail">{e.detail}</p>
            </div>
          ))}
          <div style={{ marginTop: "2rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem", color: "rgba(255,255,255,0.8)" }}>Certifications</h3>
            <div className="cert-tags">
              {["NPTEL: Java Programming (91%)", "NPTEL: OOP Fundamentals (81%)", "Udemy: Java Beginner to Master"].map(c => (
                <span key={c} className="cert-tag">{c}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="experience" className="section fade-in">
        <p className="section-label">What I've done</p>
        <h2 className="section-title">My <span className="accent">Experience</span></h2>
        <div className="timeline">
          <div className="timeline-card">
            <div className="exp-header">
              <h3 className="timeline-title">Research Intern (UROP)</h3>
              <span className="exp-badge">Ongoing</span>
            </div>
            <p className="timeline-sub" style={{ marginTop: "0.5rem" }}>
              Built and trained a machine learning model to classify human emotions from speech as part of a University Research Opportunities Program (UROP). Involved end-to-end pipeline design, feature extraction (MFCC), and EDA.
            </p>
          </div>
        </div>
      </section>

      <section id="contact" className="section fade-in">
        <p className="section-label">Get in touch</p>
        <h2 className="section-title">My <span className="accent">Contact</span></h2>
        <p className="contact-sub">Looking for a Summer 2026 internship. Let's talk!</p>
        <ContactForm />
      </section>

      <footer className="footer">
        © 2025 Shreyaas Gupta · Built with React + Python + OpenRouter AI + ❤️
      </footer>

      <ChatBot />
    </div>
  );
}