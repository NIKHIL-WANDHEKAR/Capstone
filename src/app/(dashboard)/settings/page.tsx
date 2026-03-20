"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { cn, generateApiKey } from "@/lib/utils";
import { Eye, EyeOff, Plus, Trash2, Copy } from "lucide-react";

const TABS = ["account", "appearance", "notifications", "api-keys", "sessions"];

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const [tab, setTab] = useState("account");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: session?.user?.name ?? "",
    email: session?.user?.email ?? "",
    currentPass: "",
    newPass: "",
    confirmPass: "",
  });
  const [apiKeys, setApiKeys] = useState([
    { id: "1", name: "CI/CD Pipeline", prefix: "cs_live_...4a2f", created: "Jan 15", lastUsed: "2h ago", perms: "Read, Scan" },
    { id: "2", name: "Dashboard Integration", prefix: "cs_live_...8b1c", created: "Feb 8", lastUsed: "1d ago", perms: "Read" },
  ]);
  const [showNewKey, setShowNewKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [revealedKey, setRevealedKey] = useState<string | null>(null);

  async function saveAccount() {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    toast.success("Account updated!");
    setSaving(false);
  }

  function addApiKey() {
    if (!newKeyName.trim()) return;
    const { key, prefix } = generateApiKey();
    setApiKeys((k) => [...k, { id: Date.now().toString(), name: newKeyName, prefix, created: "Now", lastUsed: "Never", perms: "Read" }]);
    setRevealedKey(key);
    setNewKeyName("");
    setShowNewKey(false);
    toast.success("API key created — save it now, it won't be shown again.");
  }

  return (
    <div className="page-container">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="text-sm text-txt-2 mt-1">Manage your account and preferences</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar nav */}
        <div className="w-44 flex-shrink-0 space-y-0.5">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={cn("w-full text-left px-3 py-2 rounded-md text-sm capitalize transition-colors",
                tab === t ? "bg-bg-2 text-txt font-semibold" : "text-txt-2 hover:text-txt hover:bg-bg-2")}>
              {t.replace("-", " ")}
            </button>
          ))}
        </div>

        <div className="flex-1">
          {/* Account tab */}
          {tab === "account" && (
            <div className="card-base p-6 space-y-4 animate-fade-in">
              <h3 className="section-title">Account Settings</h3>
              <div className="flex items-center gap-4 p-4 bg-bg-2 rounded-lg">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-accent-2 to-accent flex items-center justify-center text-xl font-bold text-bg-0">
                  {session?.user?.name?.slice(0, 2).toUpperCase() ?? "?"}
                </div>
                <div>
                  <p className="font-display font-bold text-base">{session?.user?.name}</p>
                  <p className="text-sm text-txt-2">{session?.user?.email}</p>
                  <p className="text-xs text-txt-3 mt-1">Member since 2024</p>
                </div>
                <button className="btn-secondary text-xs ml-auto">Change Photo</button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Full Name</label>
                  <input className="input-base w-full" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input className="input-base w-full" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="border-t border-border pt-4">
                <h4 className="text-sm font-semibold text-txt mb-3">Change Password</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="form-label">Current Password</label>
                    <input type="password" className="input-base w-full" value={form.currentPass} onChange={(e) => setForm({ ...form, currentPass: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">New Password</label>
                    <input type="password" className="input-base w-full" value={form.newPass} onChange={(e) => setForm({ ...form, newPass: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Confirm Password</label>
                    <input type="password" className="input-base w-full" value={form.confirmPass} onChange={(e) => setForm({ ...form, confirmPass: e.target.value })} />
                  </div>
                </div>
              </div>
              <button className="btn-primary" onClick={saveAccount} disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          )}

          {/* Appearance tab */}
          {tab === "appearance" && (
            <div className="card-base p-6 space-y-5 animate-fade-in">
              <h3 className="section-title">Appearance</h3>
              <div>
                <label className="form-label mb-3">Theme</label>
                <div className="grid grid-cols-3 gap-3">
                  {[{ label: "Dark", bg: "#060D1A", active: true }, { label: "Light", bg: "#F4F6F9" }, { label: "System", bg: "linear-gradient(135deg,#060D1A 50%,#F4F6F9 50%)" }].map((t) => (
                    <div key={t.label} className={cn("border-2 rounded-lg p-3 cursor-pointer", t.active ? "border-accent" : "border-border hover:border-border-2")}>
                      <div className="h-12 rounded mb-2" style={{ background: t.bg }} />
                      <p className={cn("text-xs font-semibold text-center", t.active ? "text-accent" : "text-txt-2")}>{t.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="form-label">Density</label>
                <select className="input-base"><option>Comfortable</option><option>Compact</option><option>Dense</option></select>
              </div>
              <div>
                <label className="form-label">Code Font</label>
                <select className="input-base"><option>JetBrains Mono</option><option>Fira Code</option><option>Cascadia Code</option></select>
              </div>
              <button className="btn-primary" onClick={() => toast.success("Preferences saved!")}>Save Preferences</button>
            </div>
          )}

          {/* Notifications tab */}
          {tab === "notifications" && (
            <div className="card-base p-6 animate-fade-in">
              <h3 className="section-title mb-4">Notifications</h3>
              {[
                "Critical findings detected", "Scan completed", "Scan failed",
                "New team member joined", "Weekly security digest", "Scheduled report generated",
              ].map((label) => (
                <div key={label} className="flex items-center py-3 border-b border-border last:border-0">
                  <span className="flex-1 text-sm text-txt">{label}</span>
                  <div className="flex gap-6 items-center">
                    <label className="flex items-center gap-2 text-xs text-txt-2 cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#00D4DC]" /> Email
                    </label>
                    <label className="flex items-center gap-2 text-xs text-txt-2 cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#00D4DC]" /> In-App
                    </label>
                  </div>
                </div>
              ))}
              <button className="btn-primary mt-4" onClick={() => toast.success("Preferences saved!")}>Save Preferences</button>
            </div>
          )}

          {/* API Keys tab */}
          {tab === "api-keys" && (
            <div className="card-base p-6 animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h3 className="section-title">API Keys</h3>
                <button className="btn-primary text-xs py-1.5" onClick={() => setShowNewKey(true)}><Plus size={13} /> Create Key</button>
              </div>

              {revealedKey && (
                <div className="mb-4 p-3 bg-green-500/8 border border-green-500/20 rounded-lg">
                  <p className="text-xs font-bold text-green-400 mb-1">⚠ Save this key now — it won't be shown again</p>
                  <div className="flex items-center gap-2">
                    <code className="font-mono text-xs text-accent flex-1 break-all">{revealedKey}</code>
                    <button onClick={() => { navigator.clipboard.writeText(revealedKey); toast.success("Copied!"); }}>
                      <Copy size={13} className="text-txt-2 hover:text-accent" />
                    </button>
                  </div>
                </div>
              )}

              {showNewKey && (
                <div className="mb-4 p-3 bg-bg-2 border border-border-2 rounded-lg flex gap-2">
                  <input className="input-base flex-1 text-xs" placeholder="Key name (e.g. CI/CD Pipeline)" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} />
                  <button className="btn-primary text-xs py-1.5" onClick={addApiKey}>Create</button>
                  <button className="btn-secondary text-xs py-1.5" onClick={() => setShowNewKey(false)}>Cancel</button>
                </div>
              )}

              <div className="space-y-3">
                {apiKeys.map((k) => (
                  <div key={k.id} className="p-3.5 bg-bg-2 border border-border rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-sm">{k.name}</span>
                      <button className="btn-danger py-1 px-2 text-xs" onClick={() => { setApiKeys((a) => a.filter((x) => x.id !== k.id)); toast.success("Key revoked"); }}>
                        <Trash2 size={12} /> Revoke
                      </button>
                    </div>
                    <code className="font-mono text-xs text-accent bg-bg-3 px-2.5 py-1.5 rounded block mb-2">{k.prefix}</code>
                    <div className="flex gap-4 text-[11px] text-txt-3">
                      <span>Created: {k.created}</span>
                      <span>Last used: {k.lastUsed}</span>
                      <span>Permissions: {k.perms}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sessions tab */}
          {tab === "sessions" && (
            <div className="card-base p-6 animate-fade-in">
              <h3 className="section-title mb-4">Active Sessions</h3>
              {[
                { device: "💻", browser: "Chrome 122 / macOS", ip: "103.245.78.12", location: "Mumbai, IN", active: true, time: "Current session" },
                { device: "💻", browser: "Firefox 123 / Ubuntu", ip: "117.200.45.88", location: "Pune, IN", active: false, time: "Yesterday 4:22 PM" },
                { device: "📱", browser: "Safari / iOS 17", ip: "103.245.78.12", location: "Mumbai, IN", active: false, time: "2 days ago" },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3.5 py-3 border-b border-border last:border-0">
                  <span className="text-2xl">{s.device}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{s.browser}</p>
                    <p className="text-xs text-txt-3 mt-0.5">{s.ip} · {s.location} · {s.time}</p>
                  </div>
                  {s.active
                    ? <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">● Active</span>
                    : <button className="btn-danger py-1 px-3 text-xs" onClick={() => toast.success("Session revoked")}>Revoke</button>}
                </div>
              ))}
              <button className="btn-danger mt-4" onClick={() => toast.success("All other sessions revoked")}>Revoke All Other Sessions</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
