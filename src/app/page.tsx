"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import LandingPage from "./landing-page";

export default function RootPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (session) {
      router.push("/dashboard");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-0">
        <div className="text-txt-2">Loading...</div>
      </div>
    );
  }

  if (session) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-0">
        <div className="text-txt-2">Redirecting...</div>
      </div>
    );
  }

  return <LandingPage />;
}
