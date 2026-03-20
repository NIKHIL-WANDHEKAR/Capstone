"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Layers, Users, GitBranch, Plus, Activity,
  BarChart3, Network, Shield, FileText, Puzzle, Settings,
  Cpu, ChevronDown, Zap,
} from "lucide-react";
import { useSpaceStore } from "@/hooks/use-space-store";

const NAV = [
  { section: "Overview" },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { section: "Workspaces" },
  { href: "/spaces", label: "Spaces", icon: Layers },
  { href: "/members", label: "Members", icon: Users },
  { section: "Analysis" },
  { href: "/repos", label: "Repositories", icon: GitBranch },
  { href: "/scans/new", label: "New Scan", icon: Plus },
  { href: "/scans", label: "Scan History", icon: Activity },
  { section: "Results" },
  { href: "/results", label: "Results", icon: BarChart3 },
  { href: "/diagrams", label: "Diagrams", icon: Network },
  { href: "/findings", label: "Findings", icon: Shield },
  { section: "Platform" },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/integrations", label: "Integrations", icon: Puzzle },
  { href: "/admin", label: "Admin Console", icon: Cpu },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { currentSpace } = useSpaceStore();

  return (
    <aside className="w-[220px] flex-shrink-0 bg-bg-1 border-r border-border flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-border flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-md bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
          <Zap size={14} className="text-bg-0" />
        </div>
        <span className="font-display font-extrabold text-[15px] tracking-tight">
          CodeSentinel
        </span>
      </div>

      {/* Space selector */}
      <div className="px-3 py-2 border-b border-border">
        <Link
          href="/spaces"
          className="flex items-center gap-2 bg-bg-2 border border-border rounded-md px-3 py-2 text-sm hover:border-accent/40 transition-colors"
        >
          <Layers size={13} className="text-accent" />
          <span className="flex-1 font-semibold text-[12.5px] truncate">
            {currentSpace?.name ?? "Select Space"}
          </span>
          <ChevronDown size={11} className="text-txt-3" />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-2">
        {NAV.map((item, i) => {
          if ("section" in item) {
            return (
              <p key={i} className="text-[10px] font-bold text-txt-3 uppercase tracking-widest px-2 pt-4 pb-1">
                {item.section}
              </p>
            );
          }
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn("nav-item mb-0.5", active && "active")}
            >
              <Icon size={15} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
