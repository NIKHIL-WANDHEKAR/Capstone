import { auth } from "@/lib/auth";
import db from "@/db";
import { spaceMembers, users, spaces } from "@/db/schema";
import { eq } from "drizzle-orm";
import { MembersClient } from "./members-client";

export const metadata = { title: "Members" };

export default async function MembersPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const memberSpaces = await db
    .select({ spaceId: spaceMembers.spaceId, spaceName: spaces.name, role: spaceMembers.role })
    .from(spaceMembers)
    .innerJoin(spaces, eq(spaceMembers.spaceId, spaces.id))
    .where(eq(spaceMembers.userId, session.user.id))
    .limit(1);

  if (!memberSpaces.length) return <div className="text-txt-2 p-6">You are not a member of any space.</div>;

  const { spaceId, spaceName } = memberSpaces[0];

  const members = await db
    .select({ member: spaceMembers, user: users })
    .from(spaceMembers)
    .innerJoin(users, eq(spaceMembers.userId, users.id))
    .where(eq(spaceMembers.spaceId, spaceId));

  return (
    <MembersClient
      spaceId={spaceId}
      spaceName={spaceName}
      members={members.map((m) => ({
        userId: m.user.id,
        name: m.user.name ?? m.user.email,
        email: m.user.email,
        role: m.member.role ?? "Viewer",
        joinedAt: m.member.joinedAt,
      }))}
      currentUserId={session.user.id}
    />
  );
}
