import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth";
import { api } from "@/api";
import { defaultTranslations, useI18n } from "@/i18n";
import {
  ArrowLeft,
  LogOut,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Mail,
  Trash2,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

const SECTION_ORDER = [
  "nav",
  "hero",
  "stats",
  "services",
  "rallylynx",
  "why",
  "process",
  "about",
  "contact",
  "footer",
];

const SECTION_LABELS = {
  nav: "Navigation",
  hero: "Hero",
  stats: "Stats Strip",
  services: "Services",
  rallylynx: "RallyLynx",
  why: "Why Choose Us",
  process: "Process",
  about: "About",
  contact: "Contact",
  footer: "Footer",
};

/* ---------- helpers ---------- */
const deepClone = (v) => JSON.parse(JSON.stringify(v));

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

/* ---------- generic recursive field editor ---------- */
const FieldNode = ({ path, value, onChange, depth = 0 }) => {
  const key = path[path.length - 1];

  if (Array.isArray(value)) {
    return (
      <div className="space-y-3">
        {value.map((arrItem, i) => (
          <div key={i} className="border border-white/10 bg-black/40 p-4">
            <div className="font-mono-tech text-[10px] text-[#E60000] mb-3">// ITEM {i + 1}</div>
            <FieldNode
              path={[...path, i]}
              value={arrItem}
              onChange={(newItem) => {
                const next = [...value];
                next[i] = newItem;
                onChange(next);
              }}
              depth={depth + 1}
            />
          </div>
        ))}
      </div>
    );
  }

  if (isObj(value)) {
    return (
      <div className={depth === 0 ? "space-y-5" : "space-y-3 pl-3 border-l border-white/10"}>
        {Object.entries(value).map(([k, v]) => (
          <div key={k}>
            {!isObj(v) && !Array.isArray(v) ? (
              <label className="block">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-neutral-500 uppercase mb-1.5 block">
                  {k}
                </span>
                <StringInput
                  value={v}
                  onChange={(nv) => onChange({ ...value, [k]: nv })}
                  testid={[...path, k].join(".")}
                />
              </label>
            ) : (
              <div>
                <div className="font-mono-tech text-[10px] tracking-[0.2em] text-neutral-400 uppercase mb-2 mt-1">
                  ▸ {k}
                </div>
                <FieldNode
                  path={[...path, k]}
                  value={v}
                  onChange={(nv) => onChange({ ...value, [k]: nv })}
                  depth={depth + 1}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  // primitive
  return (
    <StringInput
      value={value}
      onChange={onChange}
      testid={path.join(".")}
    />
  );
};

const StringInput = ({ value, onChange, testid }) => {
  const str = value == null ? "" : String(value);
  const isLong = str.length > 80 || str.includes("\n");
  if (isLong) {
    return (
      <textarea
        data-testid={`field-${testid}`}
        rows={Math.min(8, Math.max(2, Math.ceil(str.length / 80)))}
        value={str}
        onChange={(e) => onChange(e.target.value)}
        className="tdc-input resize-y w-full text-sm leading-relaxed"
      />
    );
  }
  return (
    <input
      data-testid={`field-${testid}`}
      type="text"
      value={str}
      onChange={(e) => onChange(e.target.value)}
      className="tdc-input"
    />
  );
};

/* ---------- Content editor (per language) ---------- */
const ContentEditor = ({ lang }) => {
  const { refreshContent } = useI18n();
  const baseDefaults = defaultTranslations[lang];
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [openSection, setOpenSection] = useState({ hero: true });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/content");
      const override = (data && data[lang]) || {};
      // Merge override into defaults to get a fully-populated draft
      const merged = mergeDeep(deepClone(baseDefaults), override);
      setDraft(merged);
    } catch (e) {
      setDraft(deepClone(baseDefaults));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setSaving(true);
    try {
      // Send full merged content so we never lose a field
      await api.put("/content", { lang, content: draft });
      await refreshContent();
      toast.success(`Saved ${lang.toUpperCase()} content`);
    } catch (e) {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const resetSection = (sectionKey) => {
    if (!draft) return;
    setDraft({ ...draft, [sectionKey]: deepClone(baseDefaults[sectionKey]) });
    toast.message(`${SECTION_LABELS[sectionKey] || sectionKey} reset to default (unsaved)`);
  };

  const resetAll = async () => {
    if (!window.confirm(`Reset ALL ${lang.toUpperCase()} content to defaults? This deletes saved overrides.`)) return;
    try {
      await api.delete(`/content/${lang}`);
      await refreshContent();
      setDraft(deepClone(baseDefaults));
      toast.success("Reset to defaults");
    } catch (e) {
      toast.error("Reset failed");
    }
  };

  if (loading || !draft)
    return (
      <div className="font-mono-tech text-xs text-neutral-500 py-8">// LOADING CONTENT…</div>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          data-testid={`save-${lang}`}
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#E60000] hover:bg-[#FF1A1A] disabled:opacity-60 text-white px-5 py-2.5 font-mono-tech text-[11px] transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? "SAVING…" : `SAVE ${lang.toUpperCase()}`}
        </button>
        <button
          data-testid={`reset-${lang}`}
          onClick={resetAll}
          className="inline-flex items-center gap-2 bg-transparent border border-white/15 hover:border-white text-white px-5 py-2.5 font-mono-tech text-[11px] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          RESET ALL
        </button>
        <span className="font-mono-tech text-[10px] text-neutral-500">
          // EDITING LANG = {lang.toUpperCase()}
        </span>
      </div>

      <div className="space-y-3">
        {SECTION_ORDER.map((sectionKey) => {
          if (!(sectionKey in draft)) return null;
          const open = !!openSection[sectionKey];
          return (
            <div key={sectionKey} className="border border-white/10 bg-[#0F0F0F]">
              <button
                data-testid={`section-toggle-${sectionKey}`}
                type="button"
                onClick={() => setOpenSection((s) => ({ ...s, [sectionKey]: !s[sectionKey] }))}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
              >
                <span className="flex items-center gap-3">
                  {open ? <ChevronDown className="w-4 h-4 text-[#E60000]" /> : <ChevronRight className="w-4 h-4 text-neutral-500" />}
                  <span className="font-display text-xl">{SECTION_LABELS[sectionKey] || sectionKey}</span>
                  <span className="font-mono-tech text-[10px] text-neutral-500">/ {sectionKey}</span>
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    resetSection(sectionKey);
                  }}
                  className="font-mono-tech text-[10px] text-neutral-500 hover:text-[#E60000] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> RESET SECTION
                </span>
              </button>
              {open && (
                <div className="px-5 pb-6 pt-2 border-t border-white/10">
                  <FieldNode
                    path={[sectionKey]}
                    value={draft[sectionKey]}
                    onChange={(nv) => setDraft({ ...draft, [sectionKey]: nv })}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- Local deep merge ---------- */
function mergeDeep(base, override) {
  if (override === undefined || override === null) return base;
  if (Array.isArray(override)) return override;
  if (!isObj(base) || !isObj(override)) return override;
  const out = { ...base };
  for (const k of Object.keys(override)) {
    out[k] = mergeDeep(base?.[k], override[k]);
  }
  return out;
}

/* ---------- Leads list ---------- */
const LeadsList = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/leads");
      setLeads(data);
    } catch (e) {
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onDelete = async (id) => {
    if (!window.confirm("Delete this lead?")) return;
    try {
      await api.delete(`/leads/${id}`);
      setLeads((ls) => ls.filter((l) => l.id !== id));
      toast.success("Lead deleted");
    } catch (e) {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="font-mono-tech text-[10px] text-neutral-500">
          // {leads.length} TOTAL · MOST RECENT FIRST
        </div>
        <button
          data-testid="reload-leads"
          onClick={load}
          className="inline-flex items-center gap-2 border border-white/15 hover:border-white text-white px-3 py-1.5 font-mono-tech text-[10px]"
        >
          <RefreshCw className="w-3 h-3" /> REFRESH
        </button>
      </div>

      {loading ? (
        <div className="font-mono-tech text-xs text-neutral-500 py-8">// LOADING…</div>
      ) : leads.length === 0 ? (
        <div className="border border-dashed border-white/10 p-10 text-center font-mono-tech text-xs text-neutral-500">
          NO LEADS YET. SUBMISSIONS WILL APPEAR HERE.
        </div>
      ) : (
        <div className="space-y-3">
          {leads.map((l) => (
            <div
              key={l.id}
              data-testid={`lead-${l.id}`}
              className="border border-white/10 bg-[#0F0F0F] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="font-display text-xl">{l.name}</div>
                  <div className="font-mono-tech text-[10px] text-neutral-400 mt-1">
                    {l.organization || "—"} · {l.country || "—"} ·{" "}
                    {l.event_name || "no event"}
                  </div>
                </div>
                <div className="text-right">
                  <a
                    href={`mailto:${l.email}`}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#E60000] hover:text-white"
                  >
                    <Mail className="w-3 h-3" /> {l.email}
                  </a>
                  <div className="font-mono-tech text-[10px] text-neutral-600 mt-1">
                    {new Date(l.created_at).toLocaleString()}
                  </div>
                </div>
              </div>
              <p className="text-sm text-neutral-300 whitespace-pre-wrap">{l.message}</p>
              <div className="mt-3 flex justify-end">
                <button
                  data-testid={`delete-lead-${l.id}`}
                  onClick={() => onDelete(l.id)}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-neutral-500 hover:text-[#E60000]"
                >
                  <Trash2 className="w-3 h-3" /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------- Admin page ---------- */
export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("content");
  const [lang, setLang] = useState("et");

  const onLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <header className="border-b border-white/10 bg-black/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              data-testid="admin-view-site"
              className="font-mono-tech text-[10px] text-neutral-400 hover:text-white inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> VIEW SITE
            </Link>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 bg-[#E60000] pulse-dot" />
              <span className="font-display text-lg">CONTROL ROOM</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono-tech text-[10px] text-neutral-500 hidden sm:inline">
              {user?.username?.toUpperCase()} · ADMIN
            </span>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-neutral-400 hover:text-white"
            >
              OPEN SITE <ExternalLink className="w-3 h-3" />
            </a>
            <button
              data-testid="admin-logout"
              onClick={onLogout}
              className="inline-flex items-center gap-2 bg-transparent border border-white/15 hover:border-[#E60000] hover:text-[#FF6666] text-white px-3 py-1.5 font-mono-tech text-[10px] transition-colors"
            >
              <LogOut className="w-3 h-3" /> LOGOUT
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center gap-1 border-t border-white/10">
          {[
            { id: "content", label: "Content" },
            { id: "leads", label: "Leads" },
          ].map((it) => (
            <button
              key={it.id}
              data-testid={`tab-${it.id}`}
              onClick={() => setTab(it.id)}
              className={`px-4 py-3 font-mono-tech text-[11px] border-b-2 transition-colors ${
                tab === it.id
                  ? "border-[#E60000] text-white"
                  : "border-transparent text-neutral-500 hover:text-white"
              }`}
            >
              {it.label.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        {tab === "content" && (
          <div>
            <div className="flex items-center gap-2 mb-6">
              <span className="font-mono-tech text-[10px] text-neutral-500 mr-2">// LANGUAGE</span>
              {["et", "en"].map((l) => (
                <button
                  key={l}
                  data-testid={`tab-lang-${l}`}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1.5 font-mono-tech text-[11px] border transition-colors ${
                    lang === l
                      ? "bg-[#E60000] border-[#E60000] text-white"
                      : "border-white/15 text-neutral-400 hover:text-white"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <ContentEditor key={lang} lang={lang} />
          </div>
        )}
        {tab === "leads" && <LeadsList />}
      </main>
    </div>
  );
}
