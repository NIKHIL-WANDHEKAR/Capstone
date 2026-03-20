import db from "@/db";
import { auth } from "@/lib/auth";
import { repositories } from "@/db/schema";
import { ReposClient } from "./repos-client";

export const metadata = { title: "Repositories" };

export default async function ReposPage() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const repos = await db.select().from(repositories).limit(30);
  return <ReposClient repos={repos} />;
}
