"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Zap, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        if (!res.ok) { toast.error(await res.text()); return; }
        toast.success("Account created! Signing in…");
      }
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) { toast.error("Invalid email or password"); return; }
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-0 flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(0,212,220,0.05),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(124,108,246,0.04),transparent_60%)]" />
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(0,210,220,0.04) 1px,transparent 1px)", backgroundSize: "32px 32px" }} />

      <div className="relative z-10 w-[400px] bg-bg-1 border border-border rounded-2xl p-10 shadow-2xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
            <Zap size={16} className="text-bg-0" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight">CodeSentinel</span>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-bg-2 p-1 rounded-lg mb-7">
          {(["login", "register"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-md text-sm font-semibold capitalize transition-colors ${tab === t ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt"}`}>
              {t === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        <h2 className="font-display font-bold text-xl mb-1">{tab === "login" ? "Welcome back" : "Create account"}</h2>
        <p className="text-sm text-txt-2 mb-6">{tab === "login" ? "Sign in to your workspace" : "Start your 14-day free trial"}</p>

        {/* OAuth */}
        <div className="space-y-2.5 mb-5">
          <button onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
            className="w-full flex items-center gap-3 bg-bg-2 border border-border hover:border-accent/40 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors">
            <span className="text-lg">🐙</span> Continue with GitHub
          </button>
          <button onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            className="w-full flex items-center gap-3 bg-bg-2 border border-border hover:border-accent/40 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors">
            <span className="text-lg">🔵</span> Continue with Google
          </button>
        </div>

        <div className="flex items-center gap-3 mb-5 text-xs text-txt-3">
          <div className="flex-1 h-px bg-border" /><span>or</span><div className="flex-1 h-px bg-border" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === "register" && (
            <div>
              <label className="form-label">Full Name</label>
              <input className="input-base w-full" placeholder="Arjun Kumar" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div>
            <label className="form-label">Email Address</label>
            <input className="input-base w-full" type="email" placeholder="arjun@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="form-label">Password</label>
            <div className="relative">
              <input className="input-base w-full pr-10" type={showPass ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-3 hover:text-txt-2" onClick={() => setShowPass((s) => !s)}>
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="btn-primary w-full justify-center py-2.5 mt-1 text-sm">
            {loading ? "Please wait…" : tab === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <p className="text-center text-xs text-txt-3 mt-5">
          Demo: <span className="text-accent">admin@codesentinel.dev</span> / <span className="text-accent">password123</span>
        </p>
      </div>
    </div>
  );
}
