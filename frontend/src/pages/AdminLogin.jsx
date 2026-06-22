import React, { useState } from "react";
import { useAuth } from "@/auth";
import { Navigate, useLocation, useNavigate, Link } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import { toast } from "sonner";

export default function AdminLogin() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/admin";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await login(username.trim(), password);
      toast.success("Logged in");
      navigate(from, { replace: true });
    } catch (e) {
      const msg = e?.response?.data?.detail || "Login failed";
      setErr(typeof msg === "string" ? msg : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0 hero-grid opacity-40 pointer-events-none" />
      <div className="absolute inset-x-0 top-1/3 race-line" />
      <div className="absolute inset-x-0 top-2/3 race-line" style={{ animationDelay: "1.6s" }} />

      <div className="relative w-full max-w-md">
        <Link
          to="/"
          data-testid="admin-back-home"
          className="font-mono-tech text-[10px] text-neutral-500 hover:text-white inline-flex items-center gap-2 mb-6"
        >
          ← BACK TO SITE
        </Link>

        <div className="border border-white/10 bg-[#111] p-8 md:p-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-[#E60000] flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" strokeWidth={2} />
            </div>
            <div>
              <div className="font-mono-tech text-[10px] text-[#E60000]">// ADMIN ACCESS</div>
              <h1 className="font-display text-2xl mt-0.5">CONTROL ROOM</h1>
            </div>
          </div>

          <form onSubmit={submit} data-testid="admin-login-form" className="space-y-5">
            <label className="block">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-neutral-500 uppercase mb-2 block">
                Username
              </span>
              <input
                data-testid="login-username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="tdc-input"
                placeholder="admin"
                required
              />
            </label>
            <label className="block">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-neutral-500 uppercase mb-2 block">
                Password
              </span>
              <input
                data-testid="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="tdc-input"
                placeholder="••••••••"
                required
              />
            </label>

            {err && (
              <div
                data-testid="login-error"
                className="border border-[#E60000]/40 bg-[#E60000]/10 text-[#FF6666] font-mono-tech text-[11px] px-3 py-2"
              >
                {err}
              </div>
            )}

            <button
              type="submit"
              data-testid="login-submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-3 bg-[#E60000] hover:bg-[#FF1A1A] disabled:opacity-60 text-white px-6 py-4 font-mono-tech text-xs transition-colors"
            >
              {loading ? "AUTHENTICATING…" : "ENTER CONTROL ROOM"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <p className="mt-6 font-mono-tech text-[10px] text-neutral-600 text-center">
          TIMDOTCOM OÜ · ADMIN PANEL
        </p>
      </div>
    </div>
  );
}
