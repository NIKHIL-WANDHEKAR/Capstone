"use client";
import { Bell, Search, LogOut, User, Settings, ChevronDown } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Topbar() {
  const { data: session } = useSession();
  const [dropOpen, setDropOpen] = useState(false);

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "?";

  return (
    <header className="h-[54px] bg-bg-1 border-b border-border flex items-center px-5 gap-3 flex-shrink-0">
      {/* Search */}
      <div className="relative flex-1 max-w-[300px]">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-3" />
        <input
          className="input-base w-full pl-9 py-1.5 text-[13px]"
          placeholder="Search findings, scans, repos…"
        />
      </div>

      <div className="flex-1" />

      {/* Notifications */}
      <button className="relative w-8 h-8 bg-bg-2 border border-border rounded-md flex items-center justify-center hover:border-accent/40 transition-colors">
        <Bell size={15} className="text-txt-2" />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-400 rounded-full" />
      </button>

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => setDropOpen((o) => !o)}
          className="flex items-center gap-2 hover:bg-bg-2 rounded-md px-2 py-1 transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-2 to-accent flex items-center justify-center text-[11px] font-bold text-bg-0">
            {initials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-[12.5px] font-semibold text-txt leading-none">{session?.user?.name ?? "User"}</p>
            <p className="text-[10.5px] text-txt-2 mt-0.5">{(session?.user as { role?: string })?.role ?? "user"}</p>
          </div>
          <ChevronDown size={12} className="text-txt-3" />
        </button>

        {dropOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setDropOpen(false)} />
            <div className="absolute right-0 top-full mt-1.5 w-48 bg-bg-1 border border-border-2 rounded-lg shadow-2xl z-50 py-1 animate-fade-in">
              <Link href="/settings" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-txt-2 hover:bg-bg-2 hover:text-txt transition-colors" onClick={() => setDropOpen(false)}>
                <User size={14} /> Profile
              </Link>
              <Link href="/settings" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-txt-2 hover:bg-bg-2 hover:text-txt transition-colors" onClick={() => setDropOpen(false)}>
                <Settings size={14} /> Settings
              </Link>
              <div className="border-t border-border my-1" />
              <button
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors w-full"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
