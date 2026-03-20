"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { SpaceProvider } from "@/hooks/use-space-store";
import { ChatWidget } from "@/components/chat/chat-widget";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/login");
    }
  }, [session, status, router]);

  if (status === "loading" || !session) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-0">
        <div className="text-txt-2">Loading...</div>
      </div>
    );
  }

  return (
    <SpaceProvider>
      <div className="flex h-screen overflow-hidden bg-bg-0">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Topbar />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
        <ChatWidget />
      </div>
    </SpaceProvider>
  );
}
