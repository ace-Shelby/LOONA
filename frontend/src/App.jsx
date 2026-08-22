import { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@supabase/supabase-js'
import pptxgen from 'pptxgenjs'
import {
  ArrowRight,
  BarChart3,
  Bot,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleX,
  FileCheck2,
  FileText,
  Flame,
  Gavel,
  Globe2,
  Grid3X3,
  HelpCircle,
  Keyboard,
  Layers3,
  Languages,
  Lock,
  LogIn,
  Mail,
  Menu,
  MessageSquareText,
  MousePointer2,
  Play,
  Rocket,
  Scale,
  Scroll,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  WandSparkles,
  X,
  Zap,
  Activity,
  CheckCircle2,
  Clock,
  Eye,
  Megaphone,
  PenTool,
  LayoutDashboard,
  User,
  LogOut,
  History,
  AlertCircle,
  Download,
  CheckSquare,
  Square
} from 'lucide-react'
import './App.css'

import loonaLogo from './assets/Loona.png'
import heroBg from './assets/pexels-raybilcliff-7508276.jpg'

// ─── Configurable API base URL ───
const API_BASE = import.meta.env.PROD ? 'https://loona-production-d918.up.railway.app' : 'http://localhost:3000'

// ─── Supabase client (frontend) ───
const SUPABASE_URL = 'https://vyylwgvhlykwrmidebuk.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_ZzzSuLUeqHbuHgGR5JEH2g_lNNXYnaM'
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

const pages = [
  { id: 'home', label: 'Home' },
  { id: 'chat', label: 'Dashboard' },
  { id: 'history', label: 'History' },
  { id: 'docs', label: 'Docs' },
]

const pipelineTemplate = [
  { key: 'strategy', label: 'Strategy', icon: Target, description: 'ICP, positioning, promise', required: true },
  { key: 'brand', label: 'Brand Kit', icon: Sparkles, description: 'Palette, voice, direction' },
  { key: 'landing', label: 'Landing Page', icon: Layers3, description: 'Hero, copy, CTA blocks' },
  { key: 'marketing', label: 'Ads & Social', icon: Flame, description: 'Ad angles & social posts' },
  { key: 'seo', label: 'SEO', icon: Search, description: 'Keywords & meta content' },
  { key: 'pitch', label: 'Pitch Deck', icon: BarChart3, description: 'Investor slide deck' },
]

const faqs = [
  {
    question: 'What does LOONA generate from a brief?',
    answer:
      'It turns a product idea into launch strategy, landing copy, brand direction, SEO, social posts, ads, launch tasks, and a readiness score.',
  },
  {
    question: 'Is the chat page connected to live AI yet?',
    answer:
      'This frontend is ready for the API contract in the spec. The current build includes a polished demo response state so the product can be tested immediately.',
  },
  {
    question: 'Can I regenerate only one output?',
    answer:
      'Yes. The interface is structured around independent launch sections so a backend can regenerate ads, SEO, brand, or landing copy without rerunning everything.',
  },
  {
    question: 'What should a user type first?',
    answer:
      'A short product brief works best: product name, audience, problem, desired tone, launch goal, and any competitors or constraints.',
  },
]

const useCases = [
  {
    title: 'Launch Strategy',
    iconSet: ['ICP', 'Offer', 'Plan'],
    text: 'LOONA studies the brief, identifies the strongest audience, sharpens the promise, and turns messy notes into a launch plan your team can actually follow.',
    image: 'strategy',
  },
  {
    title: 'Brand & Landing Page',
    iconSet: ['Hero', 'Copy', 'CTA'],
    text: 'Generate a launch-ready landing page structure, headline system, benefits, proof points, visual direction, and conversion-focused calls to action.',
    image: 'landing',
  },
  {
    title: 'Campaigns & Content',
    iconSet: ['Ads', 'SEO', 'Social'],
    text: 'Create ad angles, platform-specific social posts, keyword clusters, and a rollout calendar from the same positioning so every channel stays aligned.',
    image: 'campaigns',
  },
]

function App() {
  const [activePage, setActivePage] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [showAuthModal, setShowAuthModal] = useState(false)

  // Auth state from Supabase
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id || null
  const userEmail = session?.user?.email || null

  const goTo = (page) => {
    if (page !== 'chat') setSelectedProject(null)
    setActivePage(page)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    goTo('home')
  }

  const ActivePage = useMemo(() => {
    const map = {
      home: <LandingPage goTo={goTo} />,
      chat: <ChatPage goTo={goTo} initialProject={selectedProject} userId={userId} session={session} />,
      history: <HistoryPage goTo={goTo} userId={userId} session={session} onSelectProject={(p) => { setSelectedProject(p); goTo('chat'); }} />,
      docs: <DocsPage goTo={goTo} />,
    }
    return map[activePage] ?? map.home
  }, [activePage, selectedProject, userId, session])

  return (
    <div className="app-shell">
      <Topbar
        activePage={activePage}
        goTo={goTo}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        userEmail={userEmail}
        onLoginClick={() => setShowAuthModal(true)}
        onLogout={handleLogout}
      />
      <main>{ActivePage}</main>
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} onSuccess={() => { setShowAuthModal(false); goTo('chat'); }} />}
    </div>
  )
}

function Topbar({ activePage, goTo, menuOpen, setMenuOpen, userEmail, onLoginClick, onLogout }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const showCta = activePage !== 'chat'

  return (
    <header className="topbar">
      <button className="brand-lockup" onClick={() => goTo('home')} aria-label="Go to LOONA home">
        <img src={loonaLogo} alt="LOONA" className="brand-logo" />
      </button>

      <nav className="desktop-nav" aria-label="Primary navigation">
        {pages.map((page) => (
          <button
            key={page.id}
            className={activePage === page.id ? 'active' : ''}
            onClick={() => goTo(page.id)}
          >
            {page.label}
          </button>
        ))}
      </nav>

      <div className="topbar-actions">
        {userEmail ? (
          <div className="profile-wrapper">
            <button
              className="profile-pill"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <span className="profile-avatar">{userEmail[0].toUpperCase()}</span>
              <span className="profile-name">{userEmail.split('@')[0]}</span>
              <ChevronDown size={14} className={`profile-chevron ${profileOpen ? 'open' : ''}`} />
            </button>
            {profileOpen && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-email">{userEmail}</div>
                <button className="profile-dropdown-item" onClick={() => { setProfileOpen(false); goTo('history'); }}>
                  <History size={14} /> My History
                </button>
                <button className="profile-dropdown-item danger" onClick={() => { setProfileOpen(false); onLogout(); }}>
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="login-btn" onClick={onLoginClick}>Log in</button>
        )}
      </div>

      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {menuOpen && (
        <div className="mobile-menu">
          {pages.map((page) => (
            <button key={page.id} onClick={() => goTo(page.id)}>
              {page.label}
            </button>
          ))}
          {!userEmail && (
            <button className="mobile-launch" onClick={onLoginClick}>
              <LogIn size={15} />
              Log in
            </button>
          )}
        </div>
      )}
    </header>
  )
}

function LandingPage({ goTo }) {
  return (
    <>
      <section className="hero-section">
        <div className="hero-panel" style={{ backgroundImage: `url(${heroBg})` }}>
          <div className="hero-notch">
            <button onClick={() => goTo('chat')}>
              Launch with AI
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="hero-copy">
            <p className="eyebrow">One brief. Everything you need to launch.</p>
            <h1>LOONA</h1>
            <p>
              Turn a rough product idea into positioning, brand identity, landing page copy,
              ads, social content, SEO, and a readiness score in one focused workspace.
            </p>
          </div>

          <div className="window-stage" aria-label="Generated launch outputs preview">
            <MockWindow title="Strategy.md" className="window-doc">
              <div className="mock-doc">
                <span className="mock-badge green">Positioning</span>
                <h3>Launch Positioning</h3>
                <p className="mock-sub">For Indian college students who need affordable meal planning.</p>
                <div className="mock-list">
                  <div className="mock-list-item">
                    <Target size={13} />
                    <span>Primary angle: practical daily nutrition</span>
                  </div>
                  <div className="mock-list-item">
                    <ShieldCheck size={13} />
                    <span>Trust cue: local meals, student budgets</span>
                  </div>
                  <div className="mock-list-item">
                    <Zap size={13} />
                    <span>CTA: build my weekly plan</span>
                  </div>
                </div>
              </div>
            </MockWindow>
            <MockWindow title="Launch Center" className="window-center">
              <div className="mock-center">
                <div className="score-ring-hero">
                  <svg viewBox="0 0 120 120" width="100" height="100">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                    <circle cx="60" cy="60" r="50" fill="none" stroke="url(#scoreGrad)" strokeWidth="8" strokeLinecap="round" strokeDasharray="314" strokeDashoffset="25" transform="rotate(-90 60 60)" />
                    <defs><linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#2dbd8f" /><stop offset="100%" stopColor="#34d399" /></linearGradient></defs>
                    <text x="60" y="56" textAnchor="middle" fill="#202124" fontSize="28" fontWeight="850">92</text>
                    <text x="60" y="74" textAnchor="middle" fill="#848686" fontSize="10" fontWeight="600">READY</text>
                  </svg>
                </div>
                <h3>Ready to launch</h3>
                <div className="mini-bar-stack">
                  <div className="mini-bar-row"><span className="mini-bar-label">Brand</span><div className="mini-bar-track"><div className="mini-bar-fill" style={{width: '95%'}} /></div><span className="mini-bar-pct">95%</span></div>
                  <div className="mini-bar-row"><span className="mini-bar-label">Copy</span><div className="mini-bar-track"><div className="mini-bar-fill amber" style={{width: '82%'}} /></div><span className="mini-bar-pct">82%</span></div>
                  <div className="mini-bar-row"><span className="mini-bar-label">SEO</span><div className="mini-bar-track"><div className="mini-bar-fill" style={{width: '91%'}} /></div><span className="mini-bar-pct">91%</span></div>
                </div>
              </div>
            </MockWindow>
            <MockWindow title="Campaigns" className="window-sheet">
              <div className="mock-campaign">
                <div className="campaign-row header">
                  <span>Channel</span>
                  <span>Status</span>
                  <span>Score</span>
                </div>
                <div className="campaign-row">
                  <span><span className="channel-dot green" />Instagram</span>
                  <span className="status-pill ready">Ready</span>
                  <span className="score-val">94</span>
                </div>
                <div className="campaign-row">
                  <span><span className="channel-dot green" />Search Ads</span>
                  <span className="status-pill ready">Ready</span>
                  <span className="score-val">88</span>
                </div>
                <div className="campaign-row">
                  <span><span className="channel-dot amber" />SEO</span>
                  <span className="status-pill fix">Needs fix</span>
                  <span className="score-val">62</span>
                </div>
                <div className="campaign-row">
                  <span><span className="channel-dot green" />Social</span>
                  <span className="status-pill ready">Ready</span>
                  <span className="score-val">85</span>
                </div>
              </div>
            </MockWindow>
          </div>
        </div>
      </section>

      <section className="intro-video-section">
        <div className="center-heading">
          <h2>How to get started</h2>
          <p>Quickly learn how to create your first launch package and start shipping.</p>
        </div>
        <button className="video-card" onClick={() => goTo('chat')} aria-label="Play LOONA walkthrough">
          <div className="video-copy">
            <span>Welcome</span>
            <strong>to LOONA</strong>
          </div>
          <div className="laptop-preview">
            <div className="laptop-screen">
              <span>LOONA</span>
              <small>Launch with AI</small>
            </div>
          </div>
          <span className="play-button">
            <Play size={38} fill="currentColor" />
          </span>
        </button>
        <div className="starter-cards">
          {[
            ['Brief', 'Paste product notes, audience, problem, tone, and launch goal.'],
            ['Generate', 'Watch strategy, brand, landing copy, ads, social, and SEO resolve.'],
            ['Improve', 'Use the readiness score to fix weak messaging before launch.'],
          ].map(([title, text], index) => (
            <article key={title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="anything-section">
        <div className="center-heading">
          <h2>LOONA can launch anything</h2>
          <p>
            And can create <IconBubble label="LP" /> <IconBubble label="AD" />{' '}
            <IconBubble label="SEO" /> <IconBubble label="SOC" /> assets.
          </p>
        </div>

        <div className="use-case-stack">
          {useCases.map((caseItem, index) => (
            <article className="use-case-card" key={caseItem.title}>
              <div className="use-case-copy">
                <IconCluster items={caseItem.iconSet} />
                <h3>{caseItem.title}</h3>
                <p>{caseItem.text}</p>
                <button onClick={() => goTo('chat')}>
                  Watch flow
                  <Play size={17} fill="currentColor" />
                </button>
              </div>
              <div className={`use-case-visual visual-${caseItem.image}`}>
                <MockWindow title={index === 0 ? 'Strategy' : index === 1 ? 'Landing Page' : 'Campaigns'} icon={<Rocket size={14} />}>
                  <div className="visual-lines">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </MockWindow>
                <MockWindow title="Output" icon={<BarChart3 size={14} />}>
                  <div className="sheet-row strong">
                    <span>Asset</span>
                    <span>Status</span>
                  </div>
                  <div className="sheet-row">
                    <span>Copy</span>
                    <b>Done</b>
                  </div>
                  <div className="sheet-row">
                    <span>Score</span>
                    <b>92</b>
                  </div>
                </MockWindow>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="unique-section">
        <div className="center-heading">
          <h2>What makes us unique</h2>
        </div>
        <article className="comparison-card loona-card">
          <button className="brand-lockup comparison-brand" onClick={() => goTo('home')}>
            <span className="brand-mark">
              <span />
              <span />
              <span />
            </span>
            <span>LOONA</span>
          </button>
          <p>
            works like a launch strategist using <MousePointer2 size={22} /> research and{' '}
            <Keyboard size={23} /> campaign logic.
          </p>
          <div className="comparison-pills positive">
            <span>
              <CircleCheck size={19} fill="currentColor" />
              Produces complete launch assets
            </span>
            <span>
              <CircleCheck size={19} fill="currentColor" />
              You do not need to be a marketer
            </span>
          </div>
        </article>

        <div className="comparison-divider">
          <span />
          <b>In comparison to others</b>
          <span />
        </div>

        <article className="comparison-card others-card">
          <div className="competitor-row">
            <span>Claude</span>
            <span>OpenAI</span>
            <span>Grok</span>
          </div>
          <p>usually give you loose text, not a coordinated launch center.</p>
          <div className="comparison-pills negative">
            <span>
              <CircleX size={19} fill="currentColor" />
              Does not assemble every channel
            </span>
            <span>
              <CircleX size={19} fill="currentColor" />
              Requires manual launch planning
            </span>
          </div>
        </article>
      </section>

      <section className="walkthrough-section">
        <div className="center-heading">
          <h2>From input to launch center in four moves</h2>
        </div>
        <div className="steps-grid">
          {[
            ['01', 'Describe the product', 'Drop in the target audience, problem, tone, price, competitors, and goal.'],
            ['02', 'Watch sections resolve', 'Strategy runs first, then brand, landing page, social, ads, SEO, and launch plan appear.'],
            ['03', 'Review the score', 'LOONA checks consistency and highlights the fixes most likely to improve launch readiness.'],
            ['04', 'Ship the package', 'Use the generated copy, campaign briefs, keyword list, and timeline as your launch base.'],
          ].map(([num, title, text]) => (
            <article className="step-card" key={num}>
              <span>{num}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <Footer goTo={goTo} />
    </>
  )
}

function MockWindow({ title, children, className }) {
  return (
    <article className={`mock-window ${className ?? ''}`}>
      <div className="window-bar">
        <div className="traffic-lights">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <span className="window-title">{title}</span>
        <span className="window-bar-spacer" />
      </div>
      <div className="window-body">{children}</div>
    </article>
  )
}

function IconBubble({ label }) {
  return <span className="icon-bubble">{label}</span>
}

function IconCluster({ items }) {
  return (
    <div className="icon-cluster">
      <span>...</span>
      {items.map((item) => (
        <b key={item}>{item}</b>
      ))}
      <span>...</span>
    </div>
  )
}

/* ─── Animated Radial Ring ─── */
function RadialRing({ value, label, size = 120, strokeWidth = 10 }) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (animatedValue / 100) * circumference

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value), 100)
    return () => clearTimeout(timer)
  }, [value])

  const getColor = (v) => {
    if (v >= 85) return '#2dbd8f'
    if (v >= 60) return '#f2a35f'
    return '#ff6b6b'
  }

  return (
    <div className="radial-ring-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={value > 0 ? getColor(value) : 'rgba(255,255,255,0.08)'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.6s ease' }}
        />
      </svg>
      <div className="radial-ring-value">
        <strong>{value > 0 ? value : '—'}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}

/* ─── Channel Progress Bar ─── */
function ChannelBar({ name, icon: Icon, score, active }) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (active) {
      const timer = setTimeout(() => setWidth(score), 200)
      return () => clearTimeout(timer)
    } else {
      setWidth(0)
    }
  }, [active, score])

  return (
    <div className="channel-bar">
      <div className="channel-bar-header">
        <span className="channel-bar-label">
          <Icon size={14} />
          {name}
        </span>
        <span className="channel-bar-score">{active ? `${score}%` : '—'}</span>
      </div>
      <div className="channel-bar-track">
        <div
          className="channel-bar-fill"
          style={{ width: `${width}%` }}
          data-strength={score >= 85 ? 'strong' : score >= 60 ? 'moderate' : 'weak'}
        />
      </div>
    </div>
  )
}

/* ─── Launch Timeline ─── */
function LaunchTimeline({ stages, active }) {
  return (
    <div className="launch-timeline">
      {stages.map((stage, i) => (
        <div
          className={`timeline-node ${active && stage.done ? 'completed' : ''} ${active && !stage.done && i === stages.findIndex(s => !s.done) ? 'current' : ''}`}
          key={stage.label}
        >
          <div className="timeline-dot">
            {active && stage.done ? <CheckCircle2 size={14} /> : <span>{i + 1}</span>}
          </div>
          {i < stages.length - 1 && <div className={`timeline-line ${active && stage.done ? 'done' : ''}`} />}
          <span className="timeline-label">{stage.label}</span>
        </div>
      ))}
    </div>
  )
}

const exportToPPT = async (pitchDeck, branding, projectIdea) => {
  const pres = new pptxgen();
  
  // These helpers are assumed to return HEX like #RRGGBB
  const fallbackPrimary = projectIdea ? stringToColor(projectIdea) : '#EC4899';
  const fallbackAccent = projectIdea ? stringToSecondaryColor(projectIdea) : '#8B5CF6';
  
  const brandColors = branding?.color_palette || [fallbackPrimary, fallbackAccent, '#1E1B4B', '#F5F5F5'];
  
  const primary = brandColors[0].replace('#', '');
  const accent = (brandColors[1] || fallbackAccent).replace('#', '');
  const dark = (brandColors[2] || '#1E1B4B').replace('#', '');
  const light = (brandColors[3] || '#F5F5F5').replace('#', '');
  const brandName = branding?.startup_name || 'Pitch Deck';

  pres.layout = 'LAYOUT_WIDE';

  // Cover slide master
  pres.defineSlideMaster({
    title: 'COVER',
    background: { color: dark },
    objects: [
      { rect: { x: 0, y: 0, w: '100%', h: '100%', fill: { type: 'solid', color: dark } } },
      { rect: { x: 0, y: 0, w: 0.15, h: '100%', fill: { color: primary } } },
      { rect: { x: 0, y: '88%', w: '100%', h: '12%', fill: { color: accent } } },
    ]
  });

  // Content slide master
  pres.defineSlideMaster({
    title: 'CONTENT',
    background: { color: 'FFFFFF' },
    objects: [
      { rect: { x: 0, y: 0, w: '100%', h: 0.06, fill: { color: primary } } },
      { rect: { x: 0, y: '92%', w: '100%', h: '8%', fill: { color: light } } },
      { text: { text: brandName, options: { x: 0.5, y: '93%', w: 3, fontSize: 10, color: '999999' } } },
    ]
  });

  // Accent slide master (for key slides)
  pres.defineSlideMaster({
    title: 'ACCENT',
    background: { color: dark },
    objects: [
      { rect: { x: 0, y: 0, w: '35%', h: '100%', fill: { color: primary } } },
    ]
  });

  pitchDeck.slides.forEach((slideData, idx) => {
    if (idx === 0) {
      // Cover Slide — dark background, big brand name
      const slide = pres.addSlide({ masterName: 'COVER' });
      slide.addText(slideData.title, { x: 1, y: 1.8, w: 10, fontSize: 56, bold: true, color: 'FFFFFF', fontFace: 'Arial' });
      slide.addText(slideData.subtitle, { x: 1, y: 3.2, w: 10, fontSize: 22, color: primary, fontFace: 'Arial' });
      if (slideData.bullet_points?.length) {
        slide.addText(slideData.bullet_points.join('  •  '), { x: 1, y: 4.2, w: 10, fontSize: 14, color: 'AAAAAA', fontFace: 'Arial' });
      }
    } else if (idx === pitchDeck.slides.length - 1) {
      // Final "Ask" slide — accent layout
      const slide = pres.addSlide({ masterName: 'ACCENT' });
      slide.addText(slideData.title, { x: 0.8, y: 1.5, w: 3.5, fontSize: 36, bold: true, color: 'FFFFFF', fontFace: 'Arial' });
      slide.addText(slideData.subtitle, { x: 5, y: 1.2, w: 7, fontSize: 22, bold: true, color: 'FFFFFF', fontFace: 'Arial' });
      const bullets = slideData.bullet_points?.map(text => ({ text, options: { bullet: { type: 'number' }, color: 'CCCCCC', fontSize: 18, lineSpacing: 36, fontFace: 'Arial' } })) || [];
      slide.addText(bullets, { x: 5, y: 2.2, w: 7, h: 4 });
    } else {
      // Content slides
      const slide = pres.addSlide({ masterName: 'CONTENT' });
      
      // Slide number badge
      slide.addShape(pres.shapes.OVAL, { x: 0.4, y: 0.35, w: 0.55, h: 0.55, fill: { color: primary } });
      slide.addText(String(idx), { x: 0.4, y: 0.35, w: 0.55, h: 0.55, fontSize: 16, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fontFace: 'Arial' });
      
      // Title and subtitle
      slide.addText(slideData.title, { x: 1.2, y: 0.3, w: 10, fontSize: 30, bold: true, color: dark, fontFace: 'Arial' });
      slide.addText(slideData.subtitle, { x: 1.2, y: 0.9, w: 10, fontSize: 16, color: '666666', italic: true, fontFace: 'Arial' });
      
      // Divider line
      slide.addShape(pres.shapes.LINE, { x: 0.5, y: 1.5, w: 11.5, line: { color: 'DDDDDD', width: 1 } });
      
      // Bullet points with accent markers
      const bullets = slideData.bullet_points?.map(text => ({ text: `  ${text}`, options: { bullet: { code: '25CF', color: primary }, color: '333333', fontSize: 20, lineSpacing: 40, fontFace: 'Arial', paraSpaceAfter: 10 } })) || [];
      slide.addText(bullets, { x: 0.8, y: 1.8, w: 10.5, h: 4 });
    }
  });

  const filename = `${brandName.replace(/\s+/g, '_')}_Pitch_Deck.pptx`;
  await pres.writeFile({ fileName: filename });
}

/* ─── Chat / Dashboard Page ─── */
// Helper: Derive sectionStatus from actual project data fields
function deriveSectionStatus(project) {
  if (!project) return {};
  const status = {};
  if (project.idea_analysis) status.strategy = 'done';
  if (project.branding) status.brand = 'done';
  if (project.landing) status.landing = 'done';
  if (project.marketing) status.marketing = 'done';
  if (project.seo) status.seo = 'done';
  if (project.pitch_deck?.slides?.length) status.pitch = 'done';
  return status;
}

// Helper: Derive which sections were generated from data
function deriveSelectedSections(project) {
  if (!project) return ['strategy', 'brand', 'landing', 'marketing', 'seo', 'pitch'];
  const sections = [];
  if (project.idea_analysis) sections.push('strategy');
  if (project.branding) sections.push('brand');
  if (project.landing) sections.push('landing');
  if (project.marketing) sections.push('marketing');
  if (project.seo) sections.push('seo');
  if (project.pitch_deck?.slides?.length) sections.push('pitch');
  return sections.length > 0 ? sections : ['strategy', 'brand', 'landing', 'marketing', 'seo', 'pitch'];
}

function ChatPage({ goTo, initialProject, userId, session }) {
  // When loading from history, derive status from data — don't rely on in-memory sectionStatus
  const isLoadedFromHistory = !!(initialProject && (initialProject.status === 'completed' || initialProject.idea_analysis));
  const derivedStatus = isLoadedFromHistory ? deriveSectionStatus(initialProject) : (initialProject?.sectionStatus || {});
  const derivedSections = isLoadedFromHistory ? deriveSelectedSections(initialProject) : ['strategy', 'brand', 'landing', 'marketing', 'seo', 'pitch'];

  const [brief, setBrief] = useState('')
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: initialProject ? `📦 Loaded package: "${initialProject.idea?.slice(0, 80)}" — scroll down to view your outputs.` : 'Welcome to LOONA. Describe your product, audience, problem, tone, and launch goal — I\'ll turn it into a complete launch package.',
    },
  ])
  const [generating, setGenerating] = useState(false)
  const [projectId, setProjectId] = useState(initialProject ? initialProject.id : null)
  const [projectData, setProjectData] = useState(initialProject || null)
  const [sectionStatus, setSectionStatus] = useState(derivedStatus)
  const [completedNotified, setCompletedNotified] = useState(isLoadedFromHistory)

  // Section Picker State
  const [showSectionPicker, setShowSectionPicker] = useState(false)
  const [selectedSections, setSelectedSections] = useState(derivedSections)

  // Active Output Tab State
  const [activeOutputTab, setActiveOutputTab] = useState(null)

  // Auto-scroll ref
  const messagesEndRef = useRef(null)
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, generating, showSectionPicker])

  // Set initial active tab when outputs become available (or on load from history)
  useEffect(() => {
    if (!activeOutputTab) {
      const hasDone = Object.values(sectionStatus).some(s => s === 'done');
      if (hasDone) {
        const firstAvailable = pipelineTemplate.find(t => selectedSections.includes(t.key) && sectionStatus[t.key] === 'done');
        if (firstAvailable) setActiveOutputTab(firstAvailable.label);
      }
    }
  }, [sectionStatus, selectedSections, activeOutputTab]);

  // SSE stream effect with typed events
  useEffect(() => {
    if (projectId && generating) {
      const eventSource = new EventSource(`${API_BASE}/api/launch/${projectId}/stream`);

      eventSource.addEventListener('project', (event) => {
        try {
          const data = JSON.parse(event.data);
          setProjectData(data);
          if (data.sectionStatus) setSectionStatus(data.sectionStatus);
          if (data.status === 'completed' || data.status === 'failed') {
            eventSource.close();
            setGenerating(false);
          }
        } catch (e) {}
      });

      eventSource.addEventListener('chat', (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.text) {
            setMessages(msgs => [...msgs, { role: 'assistant', text: data.text }]);
          }
        } catch (e) {}
      });

      return () => eventSource.close();
    }
  }, [projectId, generating]);

  const handleSendClick = () => {
    if (!brief.trim() || generating) return;
    setShowSectionPicker(true);
  }

  const toggleSection = (key) => {
    if (key === 'strategy') return; // required
    setSelectedSections(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  }

  const generate = async () => {
    if (!brief.trim() || generating) return
    setShowSectionPicker(false);
    setActiveOutputTab(null);
    setGenerating(true)
    setCompletedNotified(false)
    setMessages((current) => [
      ...current,
      { role: 'user', text: brief },
      { role: 'assistant', text: `⏳ Launching pipeline for: ${selectedSections.map(k => pipelineTemplate.find(p => p.key === k)?.label).join(', ')}...`}
    ])

    try {
      const headers = { 'Content-Type': 'application/json' }
      if (userId) headers['X-User-Id'] = userId
      if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`

      const res = await fetch(`${API_BASE}/api/launch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ idea: brief, competitors: [], sections: selectedSections })
      });
      const data = await res.json();
      if (data.project) {
        setProjectId(data.project.id);
        setProjectData(data.project);
      } else if (data.error) {
        setMessages(msgs => [...msgs, { role: 'assistant', text: `❌ Error: ${data.error}` }]);
        setGenerating(false);
      }
    } catch (e) {
      setMessages(msgs => [...msgs, { role: 'assistant', text: '❌ Failed to connect to backend. Is the server running?' }]);
      setGenerating(false);
    }
    setBrief('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendClick()
    }
  }

  // ─── Dynamic scores based on pipeline status ───
  const activeTemplate = pipelineTemplate.filter(t => selectedSections.includes(t.key))
  const totalSections = activeTemplate.length
  const doneSections = Object.entries(sectionStatus).filter(([k, s]) => selectedSections.includes(k) && s === 'done').length
  const generated = projectData?.status === 'completed'
  const hasAnyData = doneSections > 0

  const channelScores = activeTemplate.filter(t => t.key !== 'strategy' && t.key !== 'pitch').map(t => {
    const status = sectionStatus[t.key];
    const score = status === 'done' ? (t.key === 'brand' ? 95 : t.key === 'landing' ? 92 : t.key === 'marketing' ? 88 : 91) : status === 'running' ? 40 : status === 'failed' ? 10 : 0;
    return { name: t.label, icon: t.icon, score, key: t.key };
  })

  // Calculate weighted readiness score
  const calculateReadiness = () => {
    if (totalSections === 0) return 0;
    let totalWeight = 0;
    let earnedWeight = 0;
    
    // Core foundations (highest weight)
    if (selectedSections.includes('strategy')) { totalWeight += 25; if (sectionStatus.strategy === 'done') earnedWeight += 25; }
    if (selectedSections.includes('brand')) { totalWeight += 20; if (sectionStatus.brand === 'done') earnedWeight += 20; }
    
    // Marketing assets (medium weight)
    if (selectedSections.includes('landing')) { totalWeight += 25; if (sectionStatus.landing === 'done') earnedWeight += 25; }
    if (selectedSections.includes('marketing')) { totalWeight += 15; if (sectionStatus.marketing === 'done') earnedWeight += 15; }
    
    // Distribution (lower weight)
    if (selectedSections.includes('seo')) { totalWeight += 10; if (sectionStatus.seo === 'done') earnedWeight += 10; }
    if (selectedSections.includes('pitch')) { totalWeight += 5; if (sectionStatus.pitch === 'done') earnedWeight += 5; }

    return totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
  }
  const readinessScore = calculateReadiness();

  const timelineStages = [
    { label: 'Brief', done: !!projectId },
    ...activeTemplate.map(t => ({ label: t.label, done: sectionStatus[t.key] === 'done' })),
    { label: 'Launch', done: generated },
  ]

  const outputCards = buildOutputCards(projectData, selectedSections)
  const activeCard = outputCards.find(c => c && c.title === activeOutputTab) || outputCards.find(c => c && c.hasData);

  return (
    <section className="dashboard-page">
      {/* Dashboard Header */}
      <div className="dash-header">
        <div className="dash-header-left">
          <LayoutDashboard size={22} />
          <div>
            <h1>Launch Dashboard</h1>
            <p>{generated ? 'Your launch package is ready. Review and refine below.' : hasAnyData ? 'Generating your launch package...' : 'Start by describing what you\'re launching.'}</p>
          </div>
        </div>
        <div className="dash-header-status">
          <span className={`status-dot ${generated ? 'active' : hasAnyData ? 'processing' : ''}`} />
          {generated ? 'Package Generated' : hasAnyData ? 'Generating...' : 'Awaiting Brief'}
        </div>
      </div>

      {/* Three-Column Dashboard Layout */}
      <div className="dash-layout">

        {/* Left — Pipeline */}
        <aside className="dash-pipeline">
          <div className="dash-panel-header">
            <Activity size={16} />
            <h2>Pipeline</h2>
          </div>
          <div className="pipeline-stages">
            {pipelineTemplate.map((item, index) => {
              const isActive = selectedSections.includes(item.key);
              const status = sectionStatus[item.key] || 'pending';
              const isDone = isActive && status === 'done';
              const isGenerating = isActive && status === 'running';
              const isFailed = isActive && status === 'failed';

              return (
                <div className={`pipeline-stage ${isDone ? 'done' : ''} ${isGenerating ? 'processing' : ''} ${isFailed ? 'failed' : ''} ${!isActive ? 'disabled' : ''}`} key={item.label}>
                  <div className="pipeline-icon-wrap">
                    <div className="pipeline-icon">
                      <item.icon size={16} />
                    </div>
                    {index < pipelineTemplate.length - 1 && <div className={`pipeline-connector ${isDone ? 'done' : ''}`} />}
                  </div>
                  <div className="pipeline-info">
                    <strong>{item.label}</strong>
                    <span>{!isActive ? 'Skipped' : isDone ? 'Completed' : isGenerating ? 'Processing…' : isFailed ? 'Failed' : item.description}</span>
                  </div>
                  <div className="pipeline-badge">
                    {isDone ? <CheckCircle2 size={14} /> : isGenerating ? <Clock size={14} className="spin" /> : isFailed ? <AlertCircle size={14} /> : null}
                  </div>
                </div>
              )
            })}
          </div>
        </aside>

        {/* Center — Chat Console */}
        <div className="dash-chat">
          <div className="dash-panel-header">
            <Bot size={16} />
            <h2>Launch Chat</h2>
          </div>
          <div className="dash-messages">
            {messages.map((message, index) => (
              <div className={`dash-message ${message.role}`} key={`${message.role}-${index}`}>
                <span className="msg-avatar">
                  {message.role === 'assistant' ? <Bot size={16} /> : <Sparkles size={16} />}
                </span>
                <div className="msg-content">
                  <span className="msg-role">{message.role === 'assistant' ? 'LOONA' : 'You'}</span>
                  <p>{message.text}</p>
                </div>
              </div>
            ))}
            {generating && !messages[messages.length - 1]?.text?.startsWith('🎉') && (
              <div className="dash-message assistant">
                <span className="msg-avatar"><Bot size={16} /></span>
                <div className="msg-content">
                  <span className="msg-role">LOONA</span>
                  <div className="typing-indicator">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
            
            {showSectionPicker && (
              <div className="section-picker-panel">
                <h4>What would you like to generate?</h4>
                <div className="section-picker-grid">
                  {pipelineTemplate.map(t => (
                    <div key={t.key} className={`picker-item ${selectedSections.includes(t.key) ? 'selected' : ''} ${t.required ? 'required' : ''}`} onClick={() => toggleSection(t.key)}>
                      {selectedSections.includes(t.key) ? <CheckSquare size={16} /> : <Square size={16} />}
                      <div className="picker-item-info">
                        <strong>{t.label}</strong>
                        <span>{t.required ? 'Required for context' : t.description}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="picker-actions">
                  <button className="btn-secondary" onClick={() => setShowSectionPicker(false)}>Cancel</button>
                  <button className="btn-primary" onClick={generate}>Start Generation <ArrowRight size={14}/></button>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="dash-prompt">
            <textarea
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your product, audience, problem, and launch goal…"
              disabled={generating || showSectionPicker}
            />
            <button onClick={handleSendClick} disabled={!brief.trim() || generating || showSectionPicker}>
              <Send size={16} />
              {generating ? 'Generating…' : 'Configure Launch'}
            </button>
          </div>
        </div>

        {/* Right — Analytics */}
        <aside className="dash-analytics">
          <div className="dash-panel-header">
            <TrendingUp size={16} />
            <h2>Analytics</h2>
          </div>

          {/* Readiness Score */}
          <div className="analytics-card readiness-ring-card">
            <h3>Launch Readiness</h3>
            <RadialRing value={readinessScore} label={hasAnyData ? `${doneSections}/${totalSections} sections` : 'awaiting brief'} />
          </div>

          {/* Channel Readiness */}
          <div className="analytics-card channels-card">
            <h3>Channel Readiness</h3>
            {channelScores.length > 0 ? channelScores.map((ch) => (
              <ChannelBar key={ch.name} name={ch.name} icon={ch.icon} score={ch.score} active={hasAnyData} />
            )) : <p className="analytics-empty">No channels selected.</p>}
          </div>

          {/* Launch Timeline */}
          <div className="analytics-card timeline-card">
            <h3>Launch Progress</h3>
            <LaunchTimeline stages={timelineStages} active={hasAnyData || !!projectId} />
          </div>
        </aside>
      </div>

      {/* Output Tabs — Real Data */}
      {hasAnyData && (
        <section className="dash-outputs-tabbed">
          <div className="outputs-tab-bar">
            {outputCards.filter(Boolean).map((card) => {
              const isActiveTab = activeCard?.title === card.title;
              return (
                <button 
                  key={card.title} 
                  className={`output-tab ${isActiveTab ? 'active' : ''} ${!card.hasData ? 'disabled' : ''}`}
                  onClick={() => card.hasData && setActiveOutputTab(card.title)}
                  disabled={!card.hasData}
                >
                  <card.icon size={16} />
                  {card.title}
                  {!card.hasData && <span className="tab-pending-dot" />}
                </button>
              )
            })}
          </div>
          
          <div className="output-tab-content">
            {activeCard && activeCard.hasData ? (
              <div className="active-output-view">
                <div className="active-output-header">
                  <div className="active-output-title">
                    <activeCard.icon size={24} />
                    <h2>{activeCard.title}</h2>
                  </div>
                  {activeCard.actionButton && activeCard.actionButton}
                </div>
                <div className="active-output-body">
                  {activeCard.content}
                </div>
              </div>
            ) : (
              <div className="output-empty-state">
                <Clock size={24} className="spin" />
                <p>Waiting for output to generate...</p>
              </div>
            )}
          </div>
        </section>
      )}

      <Footer goTo={goTo} />
    </section>
  )
}

// Helper to generate deterministic hex colors based on a string
function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = Math.abs(hash).toString(16).substring(0, 6);
  return '#' + '000000'.substring(0, 6 - color.length) + color;
}

function stringToSecondaryColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  // Reverse the hash logic slightly to get a different hex
  const color = Math.abs(~hash).toString(16).substring(0, 6);
  return '#' + '000000'.substring(0, 6 - color.length) + color;
}

// ─── Landing Page Sandbox ───
function LandingPreview({ landing, branding, idea }) {
  if (!landing) return null;

  const fallbackPrimary = idea ? stringToColor(idea) : '#EC4899';
  const fallbackSecondary = idea ? stringToSecondaryColor(idea) : '#8B5CF6';

  const primary = branding?.color_palette?.[0] || fallbackPrimary;
  const secondary = branding?.color_palette?.[1] || fallbackSecondary;
  const font = branding?.typography_suggestions?.[0] || 'Inter, sans-serif';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');
        body { font-family: '${font}', sans-serif; margin: 0; padding: 0; color: #1f2937; background: #fafafa; }
        .hero { background: linear-gradient(135deg, ${primary}15, ${secondary}15); padding: 5rem 2rem; text-align: center; border-bottom: 1px solid #eaeaea; }
        .hero h1 { font-size: 3rem; font-weight: 800; color: ${primary}; margin-bottom: 1.5rem; line-height: 1.2; max-width: 800px; margin-left: auto; margin-right: auto; }
        .hero p { font-size: 1.25rem; color: #4b5563; max-width: 600px; margin: 0 auto 2.5rem; line-height: 1.6; }
        .btn { display: inline-block; background: ${primary}; color: white; padding: 1rem 2rem; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 1.1rem; transition: transform 0.2s; }
        .btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px ${primary}40; }
        .features { padding: 5rem 2rem; max-width: 1200px; margin: 0 auto; }
        .features h2 { text-align: center; font-size: 2.5rem; margin-bottom: 4rem; color: #111827; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2.5rem; }
        .card { background: white; padding: 2rem; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); border: 1px solid #eaeaea; transition: transform 0.2s; }
        .card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px -10px rgba(0,0,0,0.1); border-color: ${primary}40; }
        .card h3 { color: ${secondary}; margin-top: 0; font-size: 1.4rem; margin-bottom: 1rem; }
        .card p { color: #6b7280; line-height: 1.6; margin: 0; }
        .benefits { background: ${primary}; color: white; padding: 5rem 2rem; text-align: center; }
        .benefits h2 { margin-bottom: 3rem; font-size: 2.5rem; }
        .b-grid { display: flex; justify-content: center; gap: 1.5rem; flex-wrap: wrap; max-width: 1000px; margin: 0 auto; }
        .b-item { background: rgba(255,255,255,0.15); padding: 1.25rem 2rem; border-radius: 99px; font-weight: 600; font-size: 1.1rem; backdrop-filter: blur(4px); }
      </style>
    </head>
    <body>
      <div class="hero">
        <h1>${landing.hero_title}</h1>
        <p>${landing.hero_subtitle}</p>
        <a href="#" class="btn">${landing.cta_button}</a>
      </div>
      <div class="features">
        <h2>Features</h2>
        <div class="grid">
          ${landing.features?.map(f => `<div class="card"><h3>${f.title}</h3><p>${f.description}</p></div>`).join('')}
        </div>
      </div>
      ${landing.benefits?.length ? `
      <div class="benefits">
        <h2>Why Choose Us</h2>
        <div class="b-grid">
          ${landing.benefits.map(b => `<div class="b-item">${b}</div>`).join('')}
        </div>
      </div>` : ''}
    </body>
    </html>
  `;

  return (
    <div className="sandbox-wrapper">
      <div className="sandbox-header">
        <div className="sandbox-dots">
          <span className="dot red"></span>
          <span className="dot yellow"></span>
          <span className="dot green"></span>
        </div>
        <span className="sandbox-url">localhost:3000/preview</span>
      </div>
      <iframe srcDoc={html} className="sandbox-iframe" title="Landing Page Preview" />
    </div>
  );
}

// ─── Build output cards from real project data ───
function buildOutputCards(projectData, selectedSections) {
  const pd = projectData || {}

  const cards = [];

  if (selectedSections.includes('strategy')) {
    cards.push({
      title: 'Strategy & Positioning',
      icon: Target,
      hasData: !!pd.idea_analysis,
      tags: ['ICP', 'UVP', 'Pricing'],
      content: pd.idea_analysis ? (
        <div className="output-grid-view">
          <div className="output-section-block highlight">
            <h4>Unique Value Proposition</h4>
            <p className="large-text">{pd.idea_analysis.unique_value_proposition}</p>
          </div>
          <div className="output-grid-2col">
            <div className="output-section-block">
              <h4>Problem Statement</h4>
              <p>{pd.idea_analysis.problem_statement}</p>
            </div>
            <div className="output-section-block">
              <h4>Solution</h4>
              <p>{pd.idea_analysis.solution}</p>
            </div>
          </div>
          <div className="output-grid-2col">
            <div className="output-section-block">
              <h4>Target Audience</h4>
              <p>{pd.idea_analysis.target_audience}</p>
            </div>
            <div className="output-section-block">
              <h4>Competitor Gap</h4>
              <p>{pd.idea_analysis.competitor_gap}</p>
            </div>
          </div>
          <div className="output-grid-2col">
            <div className="output-section-block">
              <h4>Business Model</h4>
              <p>{pd.idea_analysis.business_model}</p>
            </div>
            <div className="output-section-block">
              <h4>Pricing Strategy</h4>
              <p>{pd.idea_analysis.pricing_strategy}</p>
            </div>
          </div>
        </div>
      ) : null,
    });
  }

  if (selectedSections.includes('brand')) {
    cards.push({
      title: 'Brand Kit',
      icon: Sparkles,
      hasData: !!pd.branding,
      tags: ['Name', 'Palette', 'Voice'],
      content: pd.branding ? (
        <div className="output-grid-view">
          <div className="output-header-block">
            <div className="brand-name-display">
              <h2>{pd.branding.startup_name}</h2>
              <span className="brand-tagline">{pd.branding.tagline}</span>
            </div>
            {pd.logo_url && (
              <div className="brand-logo-display">
                <img src={pd.logo_url} alt="Generated Logo" />
              </div>
            )}
          </div>
          
          <div className="output-section-block">
            <h4>Brand Story</h4>
            <p>{pd.branding.brand_story}</p>
          </div>
          
          <div className="output-grid-2col">
            <div className="output-section-block">
              <h4>Color Palette</h4>
              <div className="color-swatches-large">
                {pd.branding.color_palette?.map((color, i) => (
                  <div key={i} className="color-swatch-box">
                    <div className="color-fill" style={{ background: color }}></div>
                    <span className="color-hex">{color}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="output-section-block">
              <h4>Typography & Personality</h4>
              <div className="typography-display">
                <span className="font-heading" style={{ fontFamily: pd.branding.typography_suggestions?.[0] || 'sans-serif' }}>{pd.branding.typography_suggestions?.[0]} (Heading)</span>
                <span className="font-body" style={{ fontFamily: pd.branding.typography_suggestions?.[1] || 'sans-serif' }}>{pd.branding.typography_suggestions?.[1] || 'Inter'} (Body)</span>
              </div>
              <p className="personality-text"><strong>Voice:</strong> {pd.branding.brand_personality}</p>
            </div>
          </div>
        </div>
      ) : null,
    });
  }

  if (selectedSections.includes('landing')) {
    cards.push({
      title: 'Landing Page',
      icon: Layers3,
      hasData: !!pd.landing,
      tags: ['Hero', 'Features', 'CTA'],
      content: pd.landing ? <LandingPreview landing={pd.landing} branding={pd.branding} idea={pd.idea} /> : null,
    });
  }

  if (selectedSections.includes('marketing')) {
    cards.push({
      title: 'Marketing & PR',
      icon: Megaphone,
      hasData: !!pd.marketing,
      tags: ['Social', 'Ads', 'Email', 'Launch'],
      content: pd.marketing ? (
        <div className="output-grid-view">
          <div className="output-section-block">
            <h4>Social Media Campaign</h4>
            <div className="social-tabs">
              <div className="social-platform">
                <strong>Instagram Caption</strong>
                <pre>{pd.marketing.instagram_caption}</pre>
                <strong>Story Ideas</strong>
                <ul>{pd.marketing.instagram_story_ideas?.map((s,i)=><li key={i}>{s}</li>)}</ul>
              </div>
              <div className="social-platform">
                <strong>LinkedIn / X</strong>
                <pre>{pd.marketing.linkedin_post}</pre>
                <pre>{pd.marketing.x_post}</pre>
                {pd.marketing.x_thread && (
                  <div className="twitter-thread">
                    <strong>X Thread:</strong>
                    {pd.marketing.x_thread.map((t,i) => <p key={i}>{t}</p>)}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="output-grid-2col">
            <div className="output-section-block">
              <h4>Paid Ads (Google & Meta)</h4>
              <div className="ad-preview google">
                <span className="ad-label">Google Search</span>
                <div className="ad-headline">{pd.marketing.google_search_ad?.split('|')[0] || 'Ad Headline'}</div>
                <div className="ad-desc">{pd.marketing.google_search_ad?.split('|')[1] || pd.marketing.google_search_ad}</div>
              </div>
              <div className="ad-preview meta">
                <span className="ad-label">Meta Ad</span>
                <div className="ad-headline">{pd.marketing.meta_ad_headline}</div>
                <div className="ad-desc">{pd.marketing.meta_ad_primary_text}</div>
              </div>
              {pd.marketing.meta_ad_variations?.map((ad, i) => (
                <div className="ad-variation" key={i}>
                  <strong>Var {i+1}: {ad.headline}</strong>
                  <p>{ad.text}</p>
                  <em>Target: {ad.audience}</em>
                </div>
              ))}
            </div>
            <div className="output-section-block">
              <h4>Launch Strategy</h4>
              <strong>Launch Channels</strong>
              <ul className="launch-channels-list">
                {pd.marketing.launch_channels?.map((ch, i) => (
                  <li key={i}>
                    <span className={`priority-badge ${ch.priority}`}>{ch.priority}</span>
                    <strong>{ch.channel}:</strong> {ch.rationale} <br/><small>Budget: {ch.budget_suggestion}</small>
                  </li>
                ))}
              </ul>
              
              <div className="pr-section">
                <strong>Press Pitch</strong>
                <pre className="small-pre">{pd.marketing.press_pitch}</pre>
              </div>
            </div>
          </div>
          
          <div className="output-section-block">
            <h4>Launch Email Sequence</h4>
            <div className="email-preview">
              <div className="email-subjects">
                <strong>Subject Line Ideas:</strong>
                <ul>{pd.marketing.email_subject_lines?.map((s,i)=><li key={i}>{s}</li>)}</ul>
              </div>
              <div className="email-body">
                <strong>Email Draft:</strong>
                <pre>{pd.marketing.email_body_preview}</pre>
              </div>
            </div>
          </div>
        </div>
      ) : null,
    });
  }

  if (selectedSections.includes('seo')) {
    cards.push({
      title: 'SEO Strategy',
      icon: Search,
      hasData: !!pd.seo,
      tags: ['Keywords', 'Meta', 'Content'],
      content: pd.seo ? (
        <div className="output-grid-view">
          <div className="output-grid-2col">
            <div className="output-section-block">
              <h4>Meta Data & Indexing</h4>
              <div className="output-field"><strong>Title:</strong> {pd.seo.meta_title}</div>
              <div className="output-field"><strong>Description:</strong> {pd.seo.meta_description}</div>
              <div className="output-field"><strong>Slug:</strong> /{pd.seo.url_slug}</div>
              <div className="output-field"><strong>H1 Suggestion:</strong> {pd.seo.h1_suggestion}</div>
              <div className="output-field"><strong>Schema:</strong> {pd.seo.structured_data_type}</div>
            </div>
            <div className="output-section-block">
              <h4>Target Keywords</h4>
              <strong>Primary Keywords:</strong>
              <div className="keyword-tags">
                {pd.seo.seo_keywords?.map((kw, i) => <span key={i} className="keyword-tag">{kw}</span>)}
              </div>
              <strong style={{marginTop: '1rem', display: 'block'}}>Long-Tail Opportunities:</strong>
              <div className="keyword-tags">
                {pd.seo.long_tail_keywords?.map((kw, i) => <span key={i} className="keyword-tag long-tail">{kw}</span>)}
              </div>
            </div>
          </div>
          
          <div className="output-grid-2col">
            <div className="output-section-block">
              <h4>Content & Blog Strategy</h4>
              <p className="internal-linking">{pd.seo.internal_linking_strategy}</p>
              <table className="content-table">
                <thead><tr><th>Topic Idea</th><th>Target Keyword</th><th>Intent</th></tr></thead>
                <tbody>
                  {pd.seo.content_topics?.map((topic, i) => (
                    <tr key={i}>
                      <td>{topic.title}</td>
                      <td><code>{topic.keyword}</code></td>
                      <td><span className={`intent-badge ${topic.search_intent}`}>{topic.search_intent}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="output-section-block">
              <h4>Technical & Competitor SEO</h4>
              <strong>Technical Audit Recommendations:</strong>
              <ul className="technical-list">
                {pd.seo.technical_recommendations?.map((rec, i) => <li key={i}>{rec}</li>)}
              </ul>
              
              <strong style={{marginTop: '1rem', display: 'block'}}>Competitor Gap Analysis:</strong>
              <div className="competitor-gaps">
                {pd.seo.competitor_keywords?.map((comp, i) => (
                  <div key={i} className="competitor-gap-item">
                    <strong>{comp.competitor}</strong>
                    <small>Ranks for: {comp.keywords.join(', ')}</small>
                    <p className="gap-opp">Opportunity: {comp.gap_opportunity}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null,
    });
  }

  if (selectedSections.includes('pitch')) {
    cards.push({
      title: 'Pitch Deck',
      icon: BarChart3,
      hasData: !!pd.pitch_deck?.slides?.length,
      tags: ['Slides', 'Investors', 'Deck'],
      actionButton: pd.pitch_deck?.slides ? (
        <button className="btn-icon" onClick={() => exportToPPT(pd.pitch_deck, pd.branding)} title="Download PPTX">
          <Download size={16} /> Export PPT
        </button>
      ) : null,
      content: pd.pitch_deck?.slides?.length ? (
        <div className="pitch-slides-grid">
          {pd.pitch_deck.slides.map((slide, i) => (
            <div key={i} className={`pitch-slide ${i === 0 ? 'cover' : ''} ${i === pd.pitch_deck.slides.length - 1 ? 'ask' : ''}`}>
              <div className="slide-num">{i + 1}</div>
              <h4 className="slide-title">{slide.title}</h4>
              <p className="slide-subtitle">{slide.subtitle}</p>
              <ul className="slide-bullets">
                {slide.bullet_points?.map((bp, j) => <li key={j}>{bp}</li>)}
              </ul>
            </div>
          ))}
        </div>
      ) : null,
    });
  }

  return cards;
}

/* ─── Docs Page (Privacy, Legal Notice, Terms, T&C, Licenses) ─── */
const docsSections = [
  {
    id: 'privacy',
    title: 'Privacy Policy',
    icon: ShieldCheck,
    content: [
      { heading: 'Data Collection', text: 'LOONA collects product briefs, audience descriptions, and launch goals that you submit through the chat interface. This information is processed to generate your launch package and is not shared with third parties.' },
      { heading: 'Data Storage & Retention', text: 'Your launch briefs and generated outputs are stored securely on encrypted servers. You can request deletion of your data at any time by contacting our support team. Data is automatically purged 90 days after account inactivity.' },
      { heading: 'AI Processing', text: 'Your inputs are processed through our AI pipeline to generate positioning, brand assets, landing page copy, and campaign materials. We do not use your data to train models or improve services without explicit consent.' },
      { heading: 'Cookies & Analytics', text: 'We use essential cookies for session management and optional analytics cookies to understand usage patterns. You can control cookie preferences through your browser settings.' },
    ],
  },
  {
    id: 'legal-notice',
    title: 'Legal Notice',
    icon: Scale,
    content: [
      { heading: 'Company Information', text: 'LOONA is operated by LOONA AG, registered in Switzerland. All inquiries regarding legal matters should be directed to legal@loona.ai.' },
      { heading: 'Intellectual Property', text: 'The LOONA name, logo, brand mark, and interface design are protected intellectual property. Generated launch materials become the property of the user upon creation.' },
      { heading: 'Liability Limitation', text: 'LOONA provides AI-generated launch materials as starting points. We do not guarantee the accuracy, completeness, or suitability of generated content for any specific purpose. Users are responsible for reviewing and validating all outputs.' },
    ],
  },
  {
    id: 'terms-of-use',
    title: 'Terms of Use',
    icon: FileCheck2,
    content: [
      { heading: 'Acceptable Use', text: 'You agree to use LOONA only for lawful purposes related to product launches and marketing. You may not use the service to generate content that is misleading, defamatory, or violates any applicable laws.' },
      { heading: 'Account Responsibility', text: 'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. Notify us immediately of any unauthorized access.' },
      { heading: 'Service Availability', text: 'We aim for high availability but do not guarantee uninterrupted access. We reserve the right to modify, suspend, or discontinue any part of the service with reasonable notice.' },
      { heading: 'Generated Content', text: 'You retain ownership of content you create using LOONA. However, you are solely responsible for ensuring that your use of generated materials complies with applicable advertising standards, trademark laws, and industry regulations.' },
    ],
  },
  {
    id: 'terms-conditions',
    title: 'Terms & Conditions',
    icon: Gavel,
    content: [
      { heading: 'Agreement', text: 'By accessing or using LOONA, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use the service.' },
      { heading: 'Subscription & Billing', text: 'LOONA offers free and paid tiers. Paid subscriptions are billed monthly or annually. You may cancel at any time, and your access will continue until the end of the current billing period.' },
      { heading: 'Refund Policy', text: 'Refunds are available within 14 days of initial purchase if you are not satisfied with the service. After 14 days, no refunds will be issued for unused portions of the subscription.' },
      { heading: 'Dispute Resolution', text: 'Any disputes arising from the use of LOONA will be resolved through binding arbitration in accordance with Swiss law. Both parties agree to participate in good faith in any arbitration proceedings.' },
    ],
  },
  {
    id: 'licenses',
    title: 'Licenses',
    icon: Scroll,
    content: [
      { heading: 'Software License', text: 'LOONA grants you a non-exclusive, non-transferable, revocable license to use the platform in accordance with these terms. This license does not include the right to modify, distribute, or reverse-engineer any part of the software.' },
      { heading: 'Generated Content License', text: 'All content generated through LOONA is licensed to you for commercial use. You may use generated copy, brand guidelines, and campaign materials freely in your products and marketing.' },
      { heading: 'Third-Party Licenses', text: 'LOONA uses open-source libraries and third-party services. A complete list of third-party licenses is available upon request. We ensure compliance with all applicable open-source license requirements.' },
      { heading: 'API License', text: 'If you access LOONA through our API, you are granted a limited license to integrate the service into your applications. API usage is subject to rate limits and fair use policies outlined in our developer documentation.' },
    ],
  },
]

function DocsPage({ goTo }) {
  const [activeSection, setActiveSection] = useState('privacy')
  const currentSection = docsSections.find((s) => s.id === activeSection) ?? docsSections[0]
  const SectionIcon = currentSection.icon

  return (
    <section className="docs-page">
      <div className="docs-header">
        <BookOpen size={22} />
        <div>
          <h1>Documentation & Legal</h1>
          <p>Privacy, terms, conditions, and licensing for the LOONA platform.</p>
        </div>
      </div>

      <div className="docs-layout">
        <aside className="docs-sidebar">
          <nav>
            {docsSections.map((section) => {
              const Icon = section.icon
              return (
                <button
                  key={section.id}
                  className={activeSection === section.id ? 'active' : ''}
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon size={16} />
                  <span>{section.title}</span>
                  <ChevronRight size={14} className="docs-arrow" />
                </button>
              )
            })}
          </nav>
          <div className="docs-sidebar-help">
            <Mail size={16} />
            <div>
              <strong>Need help?</strong>
              <span>legal@loona.ai</span>
            </div>
          </div>
        </aside>

        <div className="docs-content">
          <div className="docs-content-header">
            <div className="docs-content-icon">
              <SectionIcon size={20} />
            </div>
            <div>
              <h2>{currentSection.title}</h2>
              <p className="docs-last-updated">Last updated: August 2026</p>
            </div>
          </div>

          <div className="docs-sections">
            {currentSection.content.map((block, i) => (
              <article className="docs-block" key={block.heading}>
                <div className="docs-block-number">{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <h3>{block.heading}</h3>
                  <p>{block.text}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="docs-nav-footer">
            {docsSections.map((section) => (
              <button
                key={section.id}
                className={activeSection === section.id ? 'current' : ''}
                onClick={() => setActiveSection(section.id)}
              >
                {section.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Footer goTo={goTo} />
    </section>
  )
}

/* ─── History Page ─── */
function HistoryPage({ goTo, userId, session, onSelectProject }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    const headers = { 'X-User-Id': userId }
    if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`

    fetch(`${API_BASE}/projects`, { headers })
      .then(r => r.json())
      .then(d => { setProjects(d.projects || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [userId, session]);

  return (
    <section className="history-page">
      <div className="history-header">
        <History size={22} />
        <div>
          <h1>Launch History</h1>
          <p>All your previously generated launch packages.</p>
        </div>
      </div>

      <div className="history-list">
        {loading ? (
          <div className="history-empty"><Clock size={16} className="spin" /> Loading projects…</div>
        ) : !userId ? (
          <div className="history-empty">
            <p>Sign in to view your launch history.</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="history-empty">
            <p>No projects yet. Head to the Dashboard to create your first launch!</p>
            <button className="btn-primary" onClick={() => goTo('chat')} style={{ marginTop: '1rem' }}>
              <Sparkles size={15} /> Go to Dashboard
            </button>
          </div>
        ) : (
          projects.map(p => (
            <div key={p.id} className="history-card" onClick={() => onSelectProject(p)}>
              <div className="history-card-info">
                <h3>{p.idea?.slice(0, 60)}{p.idea?.length > 60 ? '…' : ''}</h3>
                <span className="history-card-date">{new Date(p.created_at).toLocaleString()}</span>
              </div>
              <span className={`history-card-status ${p.status}`}>{p.status?.toUpperCase()}</span>
            </div>
          ))
        )}
      </div>

      <Footer goTo={goTo} />
    </section>
  )
}

/* ─── Auth Modal (Supabase email/password) ─── */
function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.user && !data.session) {
          setSuccess('Check your email for a confirmation link!')
        } else {
          onSuccess()
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        onSuccess()
      }
    } catch (err) {
      setError(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>
        <div className="auth-modal-top">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
          <button className="auth-close" onClick={onClose}><X size={20} /></button>
        </div>
        <p className="auth-subtitle">
          {mode === 'login'
            ? 'Sign in to access your launch projects.'
            : 'Create an account to save and manage your launches.'}
        </p>

        {error && <div className="auth-error"><AlertCircle size={14} /> {error}</div>}
        {success && <div className="auth-success"><CheckCircle2 size={14} /> {success}</div>}

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@startup.com" />
          <label>Password</label>
          <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'Min 6 characters' : 'Your password'} minLength={6} />
          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'} {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="auth-toggle">
          {mode === 'login' ? (
            <p>Don't have an account? <button onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}>Sign up</button></p>
          ) : (
            <p>Already have an account? <button onClick={() => { setMode('login'); setError(''); setSuccess(''); }}>Sign in</button></p>
          )}
        </div>
      </div>
    </div>
  )
}

function Footer({ goTo = () => {} }) {
  return (
    <footer className="footer">
      <div className="footer-top">
        <button className="brand-lockup footer-brand" onClick={() => goTo('home')}>
          <img src={loonaLogo} alt="LOONA" className="brand-logo" />
        </button>
        <div className="footer-columns">
          <div>
            <h3>Product</h3>
            <button onClick={() => goTo('chat')}>Dashboard</button>
            <button onClick={() => goTo('docs')}>Documentation</button>
            <button>Careers <span>We're hiring</span></button>
            <button>Blog</button>
          </div>
          <div>
            <h3>Legal</h3>
            <button onClick={() => goTo('docs')}>Privacy Policy</button>
            <button onClick={() => goTo('docs')}>Legal Notice</button>
            <button onClick={() => goTo('docs')}>Terms of Use</button>
            <button onClick={() => goTo('docs')}>Terms & Conditions</button>
            <button onClick={() => goTo('docs')}>Licenses</button>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="social-pills">
          <button>
            <Languages size={18} />
            Change language
          </button>
          <button>
            <Play size={18} />
            Youtube
          </button>
          <button>
            <Globe2 size={18} />
            Instagram
          </button>
          <button>
            <Globe2 size={18} />
            X / Twitter
          </button>
        </div>
        <div className="sponsor-lockup">
          <span>LOONA Labs</span>
          <span>
            <Grid3X3 size={18} />
            Built for makers
          </span>
        </div>
      </div>
      <p className="copyright">Copyright (c) 2026 LOONA AG | Made for launches</p>
    </footer>
  )
}

export default App
