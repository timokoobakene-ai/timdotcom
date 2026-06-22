import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Activity,
  ShieldCheck,
  Map,
  Satellite,
  ClipboardList,
  Wrench,
  Timer,
  Radio,
  AlertTriangle,
  PhoneCall,
  Gauge,
  Compass,
  UserCheck,
  CheckCircle2,
  Flag,
  Mail,
  ExternalLink,
  Globe2,
  Menu,
  X,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const NAV_ITEMS = [
  { id: "home", key: "home" },
  { id: "services", key: "services" },
  { id: "rallylynx", key: "rallylynx" },
  { id: "process", key: "process" },
  { id: "about", key: "about" },
  { id: "contact", key: "contact" },
];

/* ---------------- HERO BACKGROUND CANVAS ---------------- */
const HeroCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 80 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.2) * 2.4 * window.devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.6 * window.devicePixelRatio,
      r: Math.random() * 1.6 + 0.4,
      red: Math.random() < 0.25,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Telemetry trails
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > canvas.width + 40) p.x = -40;
        if (p.x < -40) p.x = canvas.width + 40;
        if (p.y > canvas.height) p.y = 0;
        if (p.y < 0) p.y = canvas.height;

        const trail = p.red ? "rgba(230,0,0," : "rgba(255,255,255,";
        const grad = ctx.createLinearGradient(p.x - 80, p.y, p.x, p.y);
        grad.addColorStop(0, trail + "0)");
        grad.addColorStop(1, trail + (p.red ? "0.9)" : "0.5)"));
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.r;
        ctx.beginPath();
        ctx.moveTo(p.x - 80, p.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 hero-grid" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0A0A0A]" />
      <div className="absolute inset-x-0 top-1/3 race-line" style={{ animationDelay: "0s" }} />
      <div className="absolute inset-x-0 top-1/2 race-line" style={{ animationDelay: "1.2s" }} />
      <div className="absolute inset-x-0 top-2/3 race-line" style={{ animationDelay: "2.4s" }} />
    </div>
  );
};

/* ---------------- NAVIGATION ---------------- */
const Navbar = () => {
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);

  const scrollTo = (id) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-black/70 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between">
        <button
          data-testid="brand-logo"
          onClick={() => scrollTo("home")}
          className="flex items-center gap-2.5 group"
        >
          <span className="w-2.5 h-2.5 bg-[#E60000] pulse-dot" />
          <span className="font-display text-xl md:text-2xl tracking-tight">TIMDOTCOM</span>
          <span className="font-mono-tech text-[10px] text-neutral-500 hidden sm:inline">OÜ</span>
        </button>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((n) => (
            <button
              key={n.id}
              data-testid={`nav-${n.id}`}
              onClick={() => scrollTo(n.id)}
              className="font-mono-tech text-[11px] text-neutral-400 hover:text-white transition-colors"
            >
              {t.nav[n.key]}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center border border-white/10 font-mono-tech text-[11px]">
            <button
              data-testid="lang-en"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1.5 transition-colors ${
                lang === "en" ? "bg-[#E60000] text-white" : "text-neutral-400 hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              data-testid="lang-et"
              onClick={() => setLang("et")}
              className={`px-2.5 py-1.5 transition-colors ${
                lang === "et" ? "bg-[#E60000] text-white" : "text-neutral-400 hover:text-white"
              }`}
            >
              ET
            </button>
          </div>
          <button
            data-testid="nav-cta"
            onClick={() => scrollTo("contact")}
            className="hidden md:inline-flex items-center gap-2 bg-[#E60000] hover:bg-[#FF1A1A] text-white px-4 py-2.5 font-mono-tech text-[11px] transition-colors"
          >
            {t.nav.cta} <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden text-white p-2 border border-white/10"
            aria-label="menu"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-white/10 bg-black/95">
          <div className="px-6 py-6 flex flex-col gap-4">
            {NAV_ITEMS.map((n) => (
              <button
                key={n.id}
                data-testid={`mobile-nav-${n.id}`}
                onClick={() => scrollTo(n.id)}
                className="font-mono-tech text-xs text-neutral-300 text-left"
              >
                {t.nav[n.key]}
              </button>
            ))}
            <div className="flex items-center border border-white/10 w-fit font-mono-tech text-xs">
              <button
                onClick={() => setLang("en")}
                className={`px-3 py-1.5 ${lang === "en" ? "bg-[#E60000]" : "text-neutral-400"}`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("et")}
                className={`px-3 py-1.5 ${lang === "et" ? "bg-[#E60000]" : "text-neutral-400"}`}
              >
                ET
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

/* ---------------- HERO ---------------- */
const Hero = () => {
  const { t } = useI18n();
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="relative min-h-screen flex items-end pt-24 pb-16 scanline overflow-hidden">
      <HeroCanvas />

      {/* Side rails */}
      <div className="absolute top-24 left-6 md:left-10 hidden md:flex flex-col gap-3 font-mono-tech text-[10px] text-neutral-500 z-10">
        <span className="text-[#E60000]">// LIVE</span>
        <span>LAT 58.5953° N</span>
        <span>LON 25.0136° E</span>
        <span>SAT 12 / GPS</span>
      </div>
      <div className="absolute top-24 right-6 md:right-10 hidden md:flex flex-col gap-3 font-mono-tech text-[10px] text-neutral-500 z-10 text-right">
        <span>TIMING SYNC</span>
        <span>STAGE 04 / 12</span>
        <span className="text-[#E60000]">RED FLAG · 00</span>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 w-full">
        <div className="fade-up">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-8 h-px bg-[#E60000]" />
            <span className="font-mono-tech text-[11px] text-[#E60000]">{t.hero.eyebrow}</span>
          </div>
          <h1
            data-testid="hero-title"
            className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[8rem] text-white max-w-5xl"
          >
            {t.hero.title}
          </h1>
          <p className="mt-8 text-neutral-400 max-w-2xl text-base md:text-lg leading-relaxed">
            {t.hero.subtitle}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button
              data-testid="hero-cta-primary"
              onClick={() => scrollTo("contact")}
              className="group inline-flex items-center gap-3 bg-[#E60000] hover:bg-[#FF1A1A] text-white px-7 py-4 font-mono-tech text-xs transition-colors"
            >
              {t.hero.ctaPrimary}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              data-testid="hero-cta-secondary"
              onClick={() => scrollTo("services")}
              className="group inline-flex items-center gap-3 bg-transparent border border-white/20 hover:border-white text-white px-7 py-4 font-mono-tech text-xs transition-colors"
            >
              {t.hero.ctaSecondary}
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Ticker */}
        <div className="mt-16 md:mt-24 -mx-6 md:-mx-10 border-y border-white/10 overflow-hidden bg-black/60">
          <div className="flex ticker-track py-3 whitespace-nowrap">
            {[...t.hero.ticker, ...t.hero.ticker, ...t.hero.ticker, ...t.hero.ticker].map((tk, i) => (
              <span key={i} className="font-mono-tech text-[11px] text-neutral-500 px-8 flex items-center gap-3">
                <span className="w-1.5 h-1.5 bg-[#E60000]" />
                {tk}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------------- STATS STRIP ---------------- */
const Stats = () => {
  const { t } = useI18n();
  const stats = [
    { v: "120+", l: t.stats.events },
    { v: "08", l: t.stats.countries },
    { v: "1.4K", l: t.stats.stages },
    { v: "99.9%", l: t.stats.uptime },
  ];
  return (
    <section className="border-b border-white/10 bg-[#0A0A0A]">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={i}
            data-testid={`stat-${i}`}
            className={`p-8 md:p-12 ${i !== 0 ? "md:border-l border-white/10" : ""} ${
              i < 2 ? "border-b md:border-b-0 border-white/10" : ""
            } ${i === 1 ? "md:border-l border-white/10" : ""}`}
          >
            <div className="font-mono-tech text-[10px] text-neutral-500 mb-3">// 0{i + 1}</div>
            <div className="font-display text-5xl md:text-6xl text-white">{s.v}</div>
            <div className="font-mono-tech text-[10px] text-neutral-400 mt-3">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ---------------- SERVICES ---------------- */
const SERVICE_ICONS = [Activity, ShieldCheck, Map, Satellite, ClipboardList, Wrench, Timer, Radio];

const Services = () => {
  const { t } = useI18n();
  return (
    <section id="services" className="py-24 md:py-32 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <SectionHeader eyebrow={t.services.eyebrow} title={t.services.title} subtitle={t.services.subtitle} />
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-white/5">
          {t.services.items.map((item, i) => {
            const Icon = SERVICE_ICONS[i] || Activity;
            return (
              <div
                key={i}
                data-testid={`service-card-${i}`}
                className="tdc-card p-8 md:p-10 flex flex-col gap-6 min-h-[260px]"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 border border-white/10 flex items-center justify-center bg-black">
                    <Icon className="w-5 h-5 text-[#E60000]" strokeWidth={1.5} />
                  </div>
                  <span className="font-mono-tech text-[10px] text-neutral-600">0{i + 1}</span>
                </div>
                <div>
                  <h3 className="font-display text-2xl md:text-3xl text-white">{item.title}</h3>
                  <p className="mt-3 text-sm text-neutral-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ---------------- RALLYLYNX ---------------- */
const RALLY_FEATURE_ICONS = [Satellite, Flag, PhoneCall, Gauge, Compass, UserCheck, Timer, ClipboardList];

const RallyLynx = () => {
  const { t } = useI18n();
  return (
    <section id="rallylynx" className="py-24 md:py-32 border-b border-white/10 relative overflow-hidden">
      <div className="absolute inset-0 hero-grid opacity-40 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 md:px-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          <div className="lg:col-span-5 lg:sticky lg:top-32 lg:self-start">
            <SectionHeader eyebrow={t.rallylynx.eyebrow} title={t.rallylynx.title} subtitle={t.rallylynx.subtitle} align="left" />

            <div className="mt-10 border border-white/10 bg-black overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-[#111]">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-[#E60000]" />
                  <span className="w-2 h-2 bg-neutral-700" />
                  <span className="w-2 h-2 bg-neutral-700" />
                </div>
                <span className="font-mono-tech text-[10px] text-neutral-500">rallylynx.live / map</span>
              </div>
              <div
                className="aspect-[16/10] relative bg-[#0A0A0A]"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1555371363-27a37f8e8c46?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODd8MHwxfHNlYXJjaHwxfHxncHMlMjBtYXAlMjB0cmFja2luZyUyMGRhc2hib2FyZHxlbnwwfHx8fDE3ODIxNDQ0NDd8MA&ixlib=rb-4.1.0&q=85')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/30 to-[#E60000]/10 mix-blend-multiply" />
                <div className="absolute top-4 left-4 font-mono-tech text-[10px] text-white/90 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#E60000] pulse-dot" /> LIVE TRACKING · 24 CARS
                </div>
                <div className="absolute bottom-4 right-4 font-mono-tech text-[10px] text-white/80">
                  STAGE SS04 · 12.4 KM
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/5">
            {t.rallylynx.features.map((f, i) => {
              const Icon = RALLY_FEATURE_ICONS[i] || Activity;
              return (
                <div
                  key={i}
                  data-testid={`rallylynx-feature-${i}`}
                  className="tdc-card p-6 md:p-7 min-h-[170px]"
                >
                  <div className="flex items-start justify-between mb-4">
                    <Icon className="w-5 h-5 text-[#E60000]" strokeWidth={1.5} />
                    <span className="font-mono-tech text-[10px] text-neutral-600">FEAT.0{i + 1}</span>
                  </div>
                  <h4 className="font-display text-xl text-white">{f.label}</h4>
                  <p className="mt-2 text-xs text-neutral-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------------- WHY CHOOSE ---------------- */
const Why = () => {
  const { t } = useI18n();
  return (
    <section className="py-24 md:py-32 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <SectionHeader eyebrow={t.why.eyebrow} title={t.why.title} />
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5">
          {t.why.items.map((w, i) => (
            <div key={i} data-testid={`why-${i}`} className="tdc-card p-10 min-h-[220px]">
              <div className="font-mono-tech text-[10px] text-[#E60000] mb-4">// 0{i + 1}</div>
              <h3 className="font-display text-2xl md:text-3xl text-white">{w.title}</h3>
              <p className="mt-4 text-sm text-neutral-400 leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ---------------- PROCESS ---------------- */
const Process = () => {
  const { t } = useI18n();
  return (
    <section id="process" className="py-24 md:py-32 border-b border-white/10 relative">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <SectionHeader eyebrow={t.process.eyebrow} title={t.process.title} />
        <div className="mt-16 relative">
          <div className="absolute left-3 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-px bg-white/10" />
          <div className="space-y-12">
            {t.process.steps.map((s, i) => (
              <div
                key={i}
                data-testid={`process-step-${i}`}
                className={`relative grid grid-cols-1 md:grid-cols-2 gap-8 ${
                  i % 2 === 0 ? "" : "md:[&>div:first-child]:order-2"
                }`}
              >
                {/* Marker */}
                <div className="absolute left-3 md:left-1/2 md:-translate-x-1/2 top-1.5 z-10">
                  <span className="block w-3 h-3 bg-[#E60000] pulse-dot" />
                </div>

                <div className={`pl-12 md:pl-0 ${i % 2 === 0 ? "md:pr-16 md:text-right" : "md:pl-16"}`}>
                  <div className="font-mono-tech text-[10px] text-[#E60000]">STEP 0{i + 1}</div>
                  <h3 className="font-display text-3xl md:text-4xl text-white mt-2">{s.title}</h3>
                </div>
                <div className={`pl-12 md:pl-0 ${i % 2 === 0 ? "md:pl-16" : "md:pr-16 md:text-right"}`}>
                  <p className="text-neutral-400 leading-relaxed text-base">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------------- ABOUT ---------------- */
const About = () => {
  const { t } = useI18n();
  return (
    <section id="about" className="py-24 md:py-32 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="relative">
          <div className="relative border border-white/10 overflow-hidden">
            <div
              className="aspect-[4/5]"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1765202663853-5072b1464dd3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2OTV8MHwxfHNlYXJjaHwxfHxtb3RvcnNwb3J0JTIwdGVhbSUyMHByb2Zlc3Npb25hbHxlbnwwfHx8fDE3ODIxNDQ0NDd8MA&ixlib=rb-4.1.0&q=85')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 font-mono-tech text-[10px] text-white/90">
              <div className="text-[#E60000] mb-1">// FIELD OPERATIONS</div>
              ESTONIA · 2024
            </div>
          </div>
          <div className="absolute -top-4 -right-4 w-24 h-24 red-stripe opacity-90 hidden md:block" />
        </div>

        <div>
          <SectionHeader eyebrow={t.about.eyebrow} title={t.about.title} align="left" />
          <p className="mt-8 text-neutral-300 text-lg leading-relaxed">{t.about.body}</p>

          <div className="mt-10 space-y-px bg-white/5">
            {t.about.kpis.map((k, i) => (
              <div key={i} className="bg-[#0A0A0A] flex items-center gap-6 p-5 border border-white/10">
                <span className="font-display text-3xl text-[#E60000]">{k.k}</span>
                <span className="font-mono-tech text-xs text-neutral-300">{k.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------------- CONTACT ---------------- */
const Contact = () => {
  const { t } = useI18n();
  const [form, setForm] = useState({
    name: "",
    organization: "",
    event_name: "",
    country: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill name, email and message.");
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/leads`, form);
      toast.success(t.contact.success);
      setForm({ name: "", organization: "", event_name: "", country: "", email: "", message: "" });
    } catch (err) {
      console.error(err);
      toast.error(t.contact.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 md:py-32 border-b border-white/10 relative">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <SectionHeader eyebrow={t.contact.eyebrow} title={t.contact.title} align="left" />
          <p className="mt-6 text-neutral-400 leading-relaxed">{t.contact.subtitle}</p>

          <div className="mt-10 space-y-4 font-mono-tech text-xs text-neutral-400">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#E60000]" />
              <a href="mailto:info@timdotcom.ee" className="hover:text-white">
                info@timdotcom.ee
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Globe2 className="w-4 h-4 text-[#E60000]" />
              <span>TIMDOTCOM OÜ · ESTONIA</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#E60000]" />
              <span>RESPONSE WITHIN 2 WORKING DAYS</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={submit}
          data-testid="contact-form"
          className="lg:col-span-7 border border-white/10 bg-[#0A0A0A] p-8 md:p-10"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label={t.contact.labels.name} required>
              <input
                data-testid="input-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder={t.contact.placeholders.name}
                className="tdc-input"
                required
              />
            </Field>
            <Field label={t.contact.labels.organization}>
              <input
                data-testid="input-organization"
                name="organization"
                value={form.organization}
                onChange={handleChange}
                placeholder={t.contact.placeholders.organization}
                className="tdc-input"
              />
            </Field>
            <Field label={t.contact.labels.eventName}>
              <input
                data-testid="input-event"
                name="event_name"
                value={form.event_name}
                onChange={handleChange}
                placeholder={t.contact.placeholders.eventName}
                className="tdc-input"
              />
            </Field>
            <Field label={t.contact.labels.country}>
              <input
                data-testid="input-country"
                name="country"
                value={form.country}
                onChange={handleChange}
                placeholder={t.contact.placeholders.country}
                className="tdc-input"
              />
            </Field>
            <div className="md:col-span-2">
              <Field label={t.contact.labels.email} required>
                <input
                  data-testid="input-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={t.contact.placeholders.email}
                  className="tdc-input"
                  required
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label={t.contact.labels.message} required>
                <textarea
                  data-testid="input-message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={5}
                  placeholder={t.contact.placeholders.message}
                  className="tdc-input resize-none"
                  required
                />
              </Field>
            </div>
          </div>

          <button
            type="submit"
            data-testid="contact-submit"
            disabled={loading}
            className="mt-8 inline-flex items-center gap-3 bg-[#E60000] hover:bg-[#FF1A1A] disabled:opacity-60 disabled:cursor-not-allowed text-white px-8 py-4 font-mono-tech text-xs transition-colors"
          >
            {loading ? t.contact.sending : t.contact.submit}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
};

const Field = ({ label, required, children }) => (
  <label className="block">
    <span className="font-mono-tech text-[10px] tracking-[0.2em] text-neutral-500 uppercase mb-2 block">
      {label} {required && <span className="text-[#E60000]">*</span>}
    </span>
    {children}
  </label>
);

/* ---------------- SECTION HEADER ---------------- */
const SectionHeader = ({ eyebrow, title, subtitle, align = "center" }) => (
  <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
    <div className={`flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
      <span className="w-8 h-px bg-[#E60000]" />
      <span className="font-mono-tech text-[11px] text-[#E60000]">{eyebrow}</span>
      <span className="w-8 h-px bg-[#E60000]" />
    </div>
    <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-white mt-5">{title}</h2>
    {subtitle && <p className="mt-5 text-neutral-400 text-base md:text-lg leading-relaxed">{subtitle}</p>}
  </div>
);

/* ---------------- FOOTER ---------------- */
const Footer = () => {
  const { t } = useI18n();
  return (
    <footer className="relative pt-24 pb-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-16 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 bg-[#E60000]" />
              <span className="font-display text-2xl">TIMDOTCOM</span>
              <span className="font-mono-tech text-[10px] text-neutral-500">OÜ</span>
            </div>
            <p className="mt-5 text-sm text-neutral-400 max-w-xs leading-relaxed">{t.footer.tagline}</p>
          </div>
          <div>
            <h4 className="font-mono-tech text-[10px] text-neutral-500 mb-4">// NAVIGATION</h4>
            <ul className="space-y-2.5 font-mono-tech text-xs">
              {NAV_ITEMS.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="text-neutral-300 hover:text-[#E60000] transition-colors">
                    {t.nav[n.key]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-mono-tech text-[10px] text-neutral-500 mb-4">// CONTACT</h4>
            <a
              href={`mailto:${t.footer.email}`}
              className="inline-flex items-center gap-2 text-white hover:text-[#E60000] font-mono-tech text-sm"
            >
              {t.footer.email} <ExternalLink className="w-3 h-3" />
            </a>
            <p className="mt-4 text-xs text-neutral-500 font-mono-tech">EST. ESTONIA</p>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <span className="font-mono-tech text-[10px] text-neutral-600">
            © {new Date().getFullYear()} TIMDOTCOM OÜ · {t.footer.rights}
          </span>
          <span className="font-mono-tech text-[10px] text-neutral-600 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[#E60000] pulse-dot" /> SYSTEMS · OPERATIONAL
          </span>
        </div>

        <div className="mt-12 select-none pointer-events-none">
          <div className="giant-brand text-center md:text-left">TIMDOTCOM</div>
        </div>
      </div>
    </footer>
  );
};

/* ---------------- LANDING ---------------- */
export default function Landing() {
  useEffect(() => {
    document.title = "TimDotCom OÜ — Motorsport Event Solutions";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "TimDotCom OÜ provides professional motorsport event consulting, rally GPS tracking with RallyLynx, safety planning, digital registration, roadbooks, live timing and event management."
      );
    }
  }, []);

  return (
    <div className="bg-[#0A0A0A] text-white min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Services />
        <RallyLynx />
        <Why />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
