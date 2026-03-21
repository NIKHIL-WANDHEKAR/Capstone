import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { repositories, spaceMembers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";

// GitHub API validation
async function validateGitHubRepo(repoUrl: string) {
  try {
    // Extract owner/repo from GitHub URL
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/\?]+)/);
    if (!match) return { valid: false, error: "Invalid GitHub URL format" };

    const [, owner, repo] = match;
    
    // Check if repository exists and is accessible
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: {
        'User-Agent': 'CodeSentinel',
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    if (!response.ok) {
      return { valid: false, error: "Repository not found or not accessible" };
    }

    const repoData = await response.json();
    
    return {
      valid: true,
      data: {
        name: repoData.name,
        fullName: repoData.full_name,
        description: repoData.description,
        language: repoData.language,
        defaultBranch: repoData.default_branch,
        url: repoData.html_url,
        cloneUrl: repoData.clone_url,
        isPrivate: repoData.private,
        stars: repoData.stargazers_count,
        createdAt: repoData.created_at,
        updatedAt: repoData.updated_at,
      }
    };
  } catch (error) {
    return { valid: false, error: "Failed to validate repository" };
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });
  const repos = await db.select().from(repositories).limit(50);
  return NextResponse.json(repos);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { name, fullName, provider, url, branch, language } = await req.json();
  if (!fullName && !url) return new NextResponse("Repository name or URL required", { status: 400 });

  const [membership] = await db.select().from(spaceMembers).where(eq(spaceMembers.userId, session.user.id)).limit(1);
  if (!membership) return new NextResponse("No space found", { status: 400 });

  let repoData = {
    name: name || fullName?.split("/").pop() || fullName,
    fullName,
    provider: provider || "github",
    url,
    branch: branch || "main",
    language,
  };

  // Validate GitHub repository if provider is GitHub
  if (provider === "github" && url) {
    const validation = await validateGitHubRepo(url);
    if (!validation.valid) {
      return new NextResponse(validation.error, { status: 400 });
    }
    
    // Use validated data from GitHub API
    repoData = {
      ...repoData,
      name: validation.data.name,
      fullName: validation.data.fullName,
      url: validation.data.url,
      cloneUrl: validation.data.cloneUrl,
      language: validation.data.language || language,
      branch: validation.data.defaultBranch || branch,
      description: validation.data.description,
      isPrivate: validation.data.isPrivate,
      stars: validation.data.stars,
    };
  }

  const id = uuid();
  await db.insert(repositories).values({
    id,
    spaceId: membership.spaceId,
    name: repoData.name,
    fullName: repoData.fullName,
    provider: repoData.provider,
    url: repoData.url,
    cloneUrl: repoData.cloneUrl,
    branch: repoData.branch,
    language: repoData.language,
    description: repoData.description,
    isPrivate: repoData.isPrivate,
    stars: repoData.stars,
    status: "synced",
    lastSyncedAt: new Date(),
    createdBy: session.user.id,
  });

  return NextResponse.json({ 
    id,
    repo: repoData 
  });
}

export const runtime = "nodejs";
