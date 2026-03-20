import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeAgo(date: Date | number | string | null | undefined): string {
  if (!date) return "Never";
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDate(date: Date | number | string | null | undefined): string {
  if (!date) return "—";
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateTime(date: Date | number | string | null | undefined): string {
  if (!date) return "—";
  return format(new Date(date), "MMM d, yyyy HH:mm");
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "—";
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export const sevColor: Record<string, string> = {
  critical: "text-sev-critical bg-red-500/10 border-red-500/20",
  high: "text-sev-high bg-amber-500/10 border-amber-500/20",
  medium: "text-sev-medium bg-violet-500/10 border-violet-500/20",
  low: "text-sev-low bg-green-500/10 border-green-500/20",
  info: "text-txt-2 bg-white/5 border-white/10",
};

export const statusColor: Record<string, string> = {
  open: "text-sev-critical bg-red-500/10",
  in_progress: "text-sev-high bg-amber-500/10",
  fixed: "text-sev-low bg-green-500/10",
  false_positive: "text-txt-2 bg-white/5",
  completed: "text-sev-low bg-green-500/10",
  running: "text-accent bg-accent/10",
  failed: "text-sev-critical bg-red-500/10",
  queued: "text-sev-high bg-amber-500/10",
  cancelled: "text-txt-2 bg-white/5",
  synced: "text-sev-low bg-green-500/10",
  syncing: "text-accent bg-accent/10",
  pending: "text-sev-high bg-amber-500/10",
};

export function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, " ");
}

export function truncate(str: string, n: number) {
  return str.length > n ? str.slice(0, n) + "…" : str;
}

export function generateApiKey(): { key: string; prefix: string } {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const key = Array.from(
    { length: 48 },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join("");
  return { key: `cs_live_${key}`, prefix: `cs_live_...${key.slice(-4)}` };
}
