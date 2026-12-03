import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

type IconName = "arrow" | "arrow-up-right" | "briefcase" | "check" | "chevron" | "close" | "code" | "education" | "github" | "globe" | "map" | "message" | "paperclip" | "send" | "settings" | "sparkles" | "user";
type Message = { role: "user" | "assistant"; text: string };
type Provider = "gemini" | "openai";

const CV_CONTEXT = `You are the AI assistant on Nihat Alaz Akkent's professional CV website. Answer recruiter questions using only the resume facts below. Be concise, professional, and clear. If a detail is not listed, politely say it is not included in the resume and suggest reaching out through the Contact section. Do not invent dates, qualifications, employers, metrics, or other facts.

Name: Nihat Alaz Akkent.
Headline: Management Information Systems Student & Web Developer | B2B Export Operations.
Location: Istanbul, Turkey.
GitHub: https://github.com/Glaych
About: Analytical Management Information Systems undergraduate at Boğaziçi University combining full-stack web development with hands-on international B2B trade experience. Experienced in building modern web applications and managing global export supply operations.
Education: Boğaziçi University — B.A. in Management Information Systems (MIS), Istanbul, Turkey. Relevant coursework: Web-Based Application Development, Object-Oriented Programming, Statistics, Macroeconomics, Financial & Managerial Accounting.
Experience: B2B Export & Supply Operations — Akkent Şekerleme / Ottoman Brand (Istanbul, Turkey). Managing international B2B client outreach, export documentation workflows, and global supply of Turkish confectionery, tea, coffee, and dried fruit commodities across international markets.
Projects:
- EtkinKampüs (etkinkampus): Full-stack university event discovery and club registration platform built with React, Vite, and TypeScript, deployed on Vercel.
- AI-Powered Personal CV Webpage: Interactive resume portfolio integrated with a context-aware LLM chatbot capable of answering recruiter questions in real time.
Technical skills: TypeScript, JavaScript (ES6+), Python, React, Vite, HTML5, CSS3, Deno, Hono, SQLite, Git & GitHub, REST APIs.
Languages: Turkish (Native), English (Fluent).
Contact: alazakkent03@gmail.com, GitHub https://github.com/Glaych, Istanbul, Turkey.`;

const STARTERS = [
  "What are Alaz's technical skills?",
  "Tell me about EtkinKampüs",
  "Summarize his experience",
];

const NAV_ITEMS = ["About", "Education", "Experience", "Projects", "Skills", "Contact"];
const SKILLS = ["TypeScript", "JavaScript (ES6+)", "Python", "React", "Vite", "HTML5", "CSS3", "Deno", "Hono", "SQLite", "Git & GitHub", "REST APIs"];

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    "arrow-up-right": <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    code: <><path d="m8 17-5-5 5-5M16 7l5 5-5 5M14 4l-4 16" /></>,
    education: <><path d="m22 10-10 5L2 10l10-5 10 5Z" /><path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6" /></>,
    github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.5 1 15 3a13.4 13.4 0 0 0-7 0C5.5 1 4.3 1.5 4.3 1.5a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 2.8 8.7c0 5.2 3.1 6.4 6.1 6.7A3.4 3.4 0 0 0 8 18.1V22" /></>,
    globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15m6-12v15" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
    paperclip: <><path d="m21.4 11.1-8.5 8.5a5 5 0 0 1-7.1-7.1l8.5-8.5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-2.8-2.8l7.8-7.8" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.9Z" transform="translate(-1 -1)" /></>,
    sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14ZM5 2l.8 2.2L8 5l-2.2.8L5 8l-.8-2.2L2 5l2.2-.8L5 2Z" /></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function SectionHeading({ eyebrow, title, number }: { eyebrow: string; title: string; number: string }) {
  return (
    <div className="section-heading">
      <span className="section-number">{number}</span>
      <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>
    </div>
  );
}

function readSavedKey(): { key: string; provider: Provider } {
  try {
    const saved = sessionStorage.getItem("alaz-cv-api-key");
    if (saved) {
      const parsed = JSON.parse(saved) as { key?: string; provider?: Provider };
      if (parsed.key) return { key: parsed.key, provider: parsed.provider === "openai" ? "openai" : "gemini" };
    }
  } catch {
    // An unavailable or malformed session value should not prevent the chat from opening.
  }
  return {
    key: "",
    provider: import.meta.env.VITE_GEMINI_API_KEY ? "gemini" : import.meta.env.VITE_OPENAI_API_KEY ? "openai" : "gemini",
  };
}

function getEnvironmentKey(provider: Provider): string {
  return provider === "gemini"
    ? import.meta.env.VITE_GEMINI_API_KEY ?? ""
    : import.meta.env.VITE_OPENAI_API_KEY ?? "";
}

async function askModel(provider: Provider, apiKey: string, history: Message[]): Promise<string> {
  let response: Response;
  if (provider === "gemini") {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: CV_CONTEXT }] },
        contents: history.map(({ role, text }) => ({
          role: role === "assistant" ? "model" : "user",
          parts: [{ text }],
        })),
        generationConfig: { temperature: 0.4, maxOutputTokens: 600 },
      }),
    });
  } else {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "system", content: CV_CONTEXT }, ...history.map(({ role, text }) => ({ role, content: text }))],
        temperature: 0.4,
        max_tokens: 600,
      }),
    });
  }

  const data: unknown = await response.json();
  if (!response.ok) {
    const message = typeof data === "object" && data !== null && "error" in data
      && typeof data.error === "object" && data.error !== null && "message" in data.error
      && typeof data.error.message === "string" ? data.error.message : "The AI service could not complete the request.";
    throw new Error(message);
  }

  if (provider === "gemini") {
    const candidate = (data as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }).candidates?.[0];
    const text = candidate?.content?.parts?.map((part) => part.text ?? "").join("").trim();
    if (text) return text;
  } else {
    const text = (data as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content?.trim();
    if (text) return text;
  }
  throw new Error("The AI returned an empty response. Please try asking another question.");
}

function ChatWidget() {
  const saved = useRef(readSavedKey()).current;
  const [isOpen, setIsOpen] = useState(() => window.matchMedia("(min-width: 760px)").matches);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [provider, setProvider] = useState<Provider>(saved.provider);
  const [customKey, setCustomKey] = useState(saved.key);
  const [notice, setNotice] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const apiKey = customKey || getEnvironmentKey(provider);
  const hasEnvironmentKey = Boolean(getEnvironmentKey(provider));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (customKey.trim()) {
      const detectedProvider = customKey.trim().startsWith("sk-") ? "openai" : provider;
      setProvider(detectedProvider);
      setCustomKey(customKey.trim());
      sessionStorage.setItem("alaz-cv-api-key", JSON.stringify({ key: customKey.trim(), provider: detectedProvider }));
      setNotice("Key saved for this browser session.");
    } else {
      sessionStorage.removeItem("alaz-cv-api-key");
      setCustomKey("");
      setNotice("Using the selected environment key, if configured.");
    }
    setIsSettingsOpen(false);
  }

  async function sendMessage(text: string) {
    const question = text.trim();
    if (!question || isLoading) return;
    setNotice("");
    const nextMessages = [...messages, { role: "user" as const, text: question }];
    setMessages(nextMessages);
    setDraft("");
    if (!apiKey) {
      setMessages([...nextMessages, { role: "assistant", text: "To try the assistant, add a Gemini or OpenAI API key in settings. Your key stays in this browser session." }]);
      setIsSettingsOpen(true);
      return;
    }

    const requestProvider: Provider = customKey && customKey.startsWith("sk-") ? "openai" : provider;
    const requestKey = customKey || getEnvironmentKey(requestProvider);
    setIsLoading(true);
    try {
      const answer = await askModel(requestProvider, requestKey, nextMessages);
      setMessages([...nextMessages, { role: "assistant", text: answer }]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Please check your connection and try again.";
      setMessages([...nextMessages, { role: "assistant", text: `I couldn't get a response just now. ${detail} Please check your API key or try again shortly.` }]);
    } finally {
      setIsLoading(false);
    }
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(draft);
    }
  }

  return (
    <div className="chat-launcher">
      {isOpen ? (
        <section className="chat-panel" aria-label="Ask Alaz's AI Assistant">
          <header className="chat-header">
            <div className="chat-brand"><div className="assistant-avatar"><Icon name="sparkles" size={17} /></div><div><h2>Ask Alaz&apos;s AI Assistant</h2><p><span className="online-dot" /> Here to help recruiters</p></div></div>
            <div className="chat-actions">
              <button className="icon-button" aria-label="Chat settings" title="API key settings" onClick={() => { setIsSettingsOpen(!isSettingsOpen); setNotice(""); }}><Icon name="settings" size={18} /></button>
              <button className="icon-button" aria-label="Close chat" title="Close chat" onClick={() => setIsOpen(false)}><Icon name="close" size={19} /></button>
            </div>
          </header>
          {isSettingsOpen ? (
            <form className="settings-panel" onSubmit={saveSettings}>
              <div className="settings-title"><div><strong>Connect an AI provider</strong><p>Your key is stored only for this browser session.</p></div><button type="button" className="icon-button" aria-label="Close settings" onClick={() => setIsSettingsOpen(false)}><Icon name="close" size={17} /></button></div>
              <div className="provider-switch" role="group" aria-label="AI provider">
                <button type="button" className={provider === "gemini" ? "provider-option selected" : "provider-option"} onClick={() => setProvider("gemini")}>Gemini</button>
                <button type="button" className={provider === "openai" ? "provider-option selected" : "provider-option"} onClick={() => setProvider("openai")}>OpenAI</button>
              </div>
              <label className="key-label" htmlFor="api-key">API key</label>
              <div className="key-input-wrap"><Icon name="paperclip" size={15} /><input id="api-key" type="password" autoComplete="off" placeholder={provider === "gemini" ? "Paste your Gemini API key" : "Paste your OpenAI key (sk-...)"} value={customKey} onChange={(event) => setCustomKey(event.target.value)} /></div>
              <p className="key-help">{hasEnvironmentKey ? "An environment key is configured. A pasted key will take priority." : "No environment key detected. Add one above to enable chat."}</p>
              <button type="submit" className="save-key-button"><Icon name="check" size={15} /> Save for this session</button>
              {customKey && <button className="clear-key-button" type="button" onClick={() => { setCustomKey(""); sessionStorage.removeItem("alaz-cv-api-key"); setNotice("Saved key removed."); }}>Remove saved key</button>}
              {notice && <p className="settings-notice" role="status">{notice}</p>}
            </form>
          ) : (
            <>
              <div className="chat-messages" aria-live="polite">
                {messages.length === 0 ? (
                  <div className="chat-welcome">
                    <p className="chat-greeting">Hello, I&apos;m Alaz&apos;s AI assistant.</p>
                    <p>Ask me about his background, projects, or skills. I&apos;ll answer using the information on this page.</p>
                    <span className="starter-label">SUGGESTED QUESTIONS</span>
                    <div className="starter-list">{STARTERS.map((prompt) => <button key={prompt} className="starter-chip" onClick={() => void sendMessage(prompt)}>{prompt}<Icon name="arrow-up-right" size={13} /></button>)}</div>
                  </div>
                ) : messages.map((message, index) => <div key={`${index}-${message.role}`} className={`message-row ${message.role}`}><div className="message-avatar">{message.role === "assistant" ? <Icon name="sparkles" size={13} /> : "A"}</div><p className="message-bubble">{message.text}</p></div>)}
                {isLoading && <div className="message-row assistant"><div className="message-avatar"><Icon name="sparkles" size={13} /></div><div className="typing-bubble" role="status" aria-label="Assistant is typing"><span /><span /><span /></div></div>}
                <div ref={bottomRef} />
              </div>
              <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); void sendMessage(draft); }}>
                <textarea aria-label="Your question" placeholder="Ask a question about Alaz..." rows={1} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onComposerKeyDown} />
                <button className="send-button" type="submit" aria-label="Send message" disabled={!draft.trim() || isLoading}><Icon name="send" size={16} /></button>
              </form>
              <p className="chat-disclaimer">AI responses are based on the information in this CV.</p>
            </>
          )}
        </section>
      ) : <button className="chat-reopen" onClick={() => setIsOpen(true)} aria-label="Open AI assistant"><Icon name="message" size={18} /><span>Ask Alaz&apos;s AI</span><span className="online-dot" /></button>}
    </div>
  );
}

export default function App() {
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Nihat Alaz Akkent, home"><span>NA</span><i>.</i></a>
        <nav className="main-nav" aria-label="Main navigation">{NAV_ITEMS.map((item) => <a key={item} href={`#${item.toLowerCase()}`}>{item}</a>)}</nav>
        <a className="header-cta" href="#contact">Let&apos;s connect <Icon name="arrow-up-right" size={15} /></a>
      </header>

      <main>
        <section id="home" className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="availability"><span className="online-dot" /> OPEN TO OPPORTUNITIES</div>
              <p className="hero-kicker">MIS STUDENT <span>+</span> WEB DEVELOPER <span>+</span> B2B EXPORT</p>
              <h1>Nihat Alaz<br /><span>Akkent</span><span className="hero-period">.</span></h1>
              <p className="hero-description">Bridging technology and international trade through thoughtful digital products and hands-on global operations.</p>
              <div className="hero-buttons"><a className="button button-dark" href="#contact">Get in touch <Icon name="arrow-up-right" size={16} /></a><a className="text-link" href="#projects">Explore my work <Icon name="arrow" size={16} /></a></div>
              <div className="hero-meta"><span><Icon name="map" size={15} /> Istanbul, Turkey</span><span className="meta-divider" /><a href="https://github.com/Glaych" target="_blank" rel="noreferrer"><Icon name="github" size={15} /> github.com/Glaych <Icon name="arrow-up-right" size={12} /></a></div>
            </div>
            <div className="hero-visual">
              <div className="visual-topline"><span>PORTFOLIO / 2026</span><span>IST. 41°00&apos;N</span></div>
              <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
              <div className="visual-monogram">N<span>A</span><b>.</b></div>
              <div className="visual-cross cross-one">+</div><div className="visual-cross cross-two">+</div>
              <div className="visual-caption"><span>01 — 03</span><span>TECHNOLOGY<br />MEETS TRADE</span></div>
              <div className="visual-vertical">BUILT WITH CURIOSITY</div>
            </div>
          </div>
          <div className="hero-bottom"><span>SCROLL TO EXPLORE</span><div className="scroll-line" /><span>01 / 06</span></div>
        </section>

        <section id="about" className="content-section about-section">
          <SectionHeading eyebrow="A LITTLE ABOUT ME" title="Building at the intersection." number="01" />
          <div className="about-content"><p className="about-lead">Analytical by nature.<br /><span>Curious by design.</span></p><div className="about-copy"><p>I&apos;m a Management Information Systems undergraduate at Boğaziçi University, combining full-stack web development with hands-on international B2B trade experience.</p><p>From building modern web applications to managing global export supply operations, I enjoy turning complex challenges into clear, practical outcomes.</p><div className="about-tags"><span>Digital products</span><span>Global operations</span><span>Always learning</span></div></div></div>
        </section>

        <section id="education" className="content-section tinted-section">
          <SectionHeading eyebrow="THE FOUNDATION" title="Education." number="02" />
          <div className="single-record"><div className="record-icon"><Icon name="education" size={21} /></div><div className="record-content"><span className="record-type">BACHELOR&apos;S DEGREE · ISTANBUL, TURKEY</span><h3>Boğaziçi University</h3><p className="record-subtitle">B.A. in Management Information Systems (MIS)</p><div className="coursework"><span className="coursework-label">RELEVANT COURSEWORK</span><p>Web-Based Application Development <i>·</i> Object-Oriented Programming <i>·</i> Statistics <i>·</i> Macroeconomics <i>·</i> Financial &amp; Managerial Accounting</p></div></div><span className="record-index">01</span></div>
        </section>

        <section id="experience" className="content-section experience-section">
          <SectionHeading eyebrow="HANDS-ON EXPERIENCE" title="Where business meets borders." number="03" />
          <div className="experience-card"><div className="experience-mark"><Icon name="globe" size={25} /></div><div className="experience-detail"><div className="experience-top"><span className="record-type">INTERNATIONAL TRADE · ISTANBUL, TURKEY</span><span className="experience-status"><span className="online-dot" /> ONGOING</span></div><h3>B2B Export &amp; Supply Operations</h3><p className="experience-company">Akkent Şekerleme <span>/</span> Ottoman Brand</p><p className="experience-description">Managing international B2B client outreach, export documentation workflows, and the global supply of Turkish confectionery, tea, coffee, and dried fruit commodities across international markets.</p><div className="experience-tags"><span>Client outreach</span><span>Export documentation</span><span>Global supply chain</span></div></div></div>
        </section>

        <section id="projects" className="content-section projects-section tinted-section">
          <SectionHeading eyebrow="SELECTED WORK" title="Ideas made tangible." number="04" />
          <div className="project-grid">
            <article className="project-card"><div className="project-visual project-campus"><div className="project-visual-head"><span>ETKİNKAMPÜS</span><Icon name="arrow-up-right" size={18} /></div><div className="campus-shapes"><span /><span /><span /></div><div className="project-visual-footer"><span>FIND YOUR<br />CAMPUS SCENE.</span><span className="project-visual-dot">e.</span></div></div><div className="project-info"><div className="project-heading"><div><span className="record-type">01 / EDUCATION TECH</span><h3>EtkinKampüs</h3></div><span className="project-code">etkinkampus</span></div><p>Full-stack university event discovery and club registration platform, built to help students find their campus community.</p><div className="project-bottom"><div className="tech-tags"><span>React</span><span>Vite</span><span>TypeScript</span></div><span className="deployed"><span className="online-dot" /> DEPLOYED ON VERCEL</span></div></div></article>
            <article className="project-card"><div className="project-visual project-cv"><div className="project-visual-head"><span>PERSONAL / AI</span><Icon name="sparkles" size={18} /></div><div className="cv-visual-card"><div className="cv-card-avatar">NA<span>.</span></div><div className="cv-card-lines"><i /><i /><i /></div><div className="cv-card-bubble"><Icon name="sparkles" size={13} /><span>How can I help?</span></div></div><div className="project-visual-footer"><span>YOUR STORY,<br />IN CONVERSATION.</span><span className="project-visual-dot"><Icon name="message" size={20} /></span></div></div><div className="project-info"><div className="project-heading"><div><span className="record-type">02 / PERSONAL PROJECT</span><h3>AI-Powered Personal CV</h3></div><span className="project-code">portfolio.ai</span></div><p>Interactive resume portfolio with a context-aware LLM chatbot that answers recruiter questions in real time.</p><div className="project-bottom"><div className="tech-tags"><span>React</span><span>TypeScript</span><span>LLM API</span></div><span className="deployed"><span className="online-dot" /> YOU&apos;RE HERE</span></div></div></article>
          </div>
        </section>

        <section id="skills" className="content-section skills-section">
          <SectionHeading eyebrow="TOOLS OF THE TRADE" title="Skills & languages." number="05" />
          <div className="skills-layout"><div className="skill-block"><div className="skill-block-title"><span className="skill-icon"><Icon name="code" size={17} /></span><div><h3>Technical toolkit</h3><p>Tools I use to bring ideas to life.</p></div></div><div className="skill-list">{SKILLS.map((skill, i) => <span className="skill-pill" key={skill}><i>{String(i + 1).padStart(2, "0")}</i>{skill}</span>)}</div></div><div className="language-block"><div className="skill-block-title"><span className="skill-icon"><Icon name="globe" size={17} /></span><div><h3>Languages</h3><p>Communication without borders.</p></div></div><div className="language-row"><div><span className="language-name">Turkish</span><span className="language-level">Native</span></div><div className="language-meter"><i style={{ width: "100%" }} /></div></div><div className="language-row"><div><span className="language-name">English</span><span className="language-level">Fluent</span></div><div className="language-meter"><i style={{ width: "86%" }} /></div></div></div></div>
        </section>

        <section id="contact" className="contact-section"><div className="contact-top"><span className="eyebrow">HAVE A PROJECT OR OPPORTUNITY?</span><span className="contact-index">06 / CONTACT</span></div><div className="contact-main"><h2>Let&apos;s make<br /><span>something matter.</span></h2><p>I&apos;m always interested in meaningful projects, new perspectives, and conversations about what&apos;s next.</p><a className="contact-email" href="mailto:alazakkent03@gmail.com">alazakkent03@gmail.com <Icon name="arrow-up-right" size={17} /></a></div><div className="contact-details"><a href="https://github.com/Glaych" target="_blank" rel="noreferrer"><span className="contact-icon"><Icon name="github" size={18} /></span><span><i>GITHUB</i>github.com/Glaych</span><Icon name="arrow-up-right" size={15} /></a><div className="contact-location"><span className="contact-icon"><Icon name="map" size={18} /></span><span><i>LOCATION</i>Istanbul, Turkey</span></div></div></section>
      </main>

      <footer className="site-footer"><a className="wordmark footer-mark" href="#home"><span>NA</span><i>.</i></a><p>Designed with intention. Built with curiosity.</p><span>© 2026 NIHAT ALAZ AKKENT</span><a className="back-top" href="#home">BACK TO TOP <Icon name="arrow-up-right" size={13} /></a></footer>
      <ChatWidget />
    </>
  );
}
