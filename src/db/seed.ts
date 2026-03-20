import db from "./index";
import {
  users,
  spaces,
  spaceMembers,
  repositories,
  scans,
  findings,
  scanLogs,
  auditLogs,
  integrations,
} from "./schema";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

async function seed() {
  console.log("🌱 Seeding database...");

  // Users
  const hashedPassword = await bcrypt.hash("password123", 12);

  const adminUser = {
    id: uuid(),
    name: "Arjun Kumar",
    email: "admin@codesentinel.dev",
    password: hashedPassword,
    role: "superadmin" as const,
  };
  const analystUser = {
    id: uuid(),
    name: "Rohan Patel",
    email: "rohan@codesentinel.dev",
    password: hashedPassword,
    role: "user" as const,
  };
  const viewerUser = {
    id: uuid(),
    name: "Sneha Iyer",
    email: "sneha@codesentinel.dev",
    password: hashedPassword,
    role: "user" as const,
  };

  await db.insert(users).values([adminUser, analystUser, viewerUser]).onConflictDoNothing();

  // Spaces
  const space1Id = uuid();
  const space2Id = uuid();
  const space3Id = uuid();

  await db.insert(spaces).values([
    {
      id: space1Id,
      name: "FinTech Core",
      description: "Core banking APIs and payment processing services",
      type: "Production",
      maxScansPerMonth: 500,
      storageLimit: 100,
      createdBy: adminUser.id,
    },
    {
      id: space2Id,
      name: "Mobile Security",
      description: "iOS and Android application security analysis",
      type: "Development",
      maxScansPerMonth: 200,
      storageLimit: 50,
      createdBy: adminUser.id,
    },
    {
      id: space3Id,
      name: "API Gateway",
      description: "Public-facing REST and GraphQL APIs",
      type: "Production",
      maxScansPerMonth: 300,
      storageLimit: 75,
      createdBy: analystUser.id,
    },
  ]).onConflictDoNothing();

  // Space Members
  await db.insert(spaceMembers).values([
    { spaceId: space1Id, userId: adminUser.id, role: "Admin" },
    { spaceId: space1Id, userId: analystUser.id, role: "Analyst" },
    { spaceId: space1Id, userId: viewerUser.id, role: "Viewer" },
    { spaceId: space2Id, userId: adminUser.id, role: "Admin" },
    { spaceId: space2Id, userId: analystUser.id, role: "Analyst" },
    { spaceId: space3Id, userId: adminUser.id, role: "Admin" },
    { spaceId: space3Id, userId: viewerUser.id, role: "Viewer" },
  ]).onConflictDoNothing();

  // Repositories
  const repo1Id = uuid();
  const repo2Id = uuid();
  const repo3Id = uuid();

  await db.insert(repositories).values([
    {
      id: repo1Id,
      spaceId: space1Id,
      name: "fintech-core-api",
      fullName: "acme-corp/fintech-core-api",
      provider: "github",
      branch: "main",
      language: "Python",
      status: "synced",
      lastSyncedAt: new Date(Date.now() - 2 * 3600000),
      webhookEnabled: true,
      createdBy: adminUser.id,
    },
    {
      id: repo2Id,
      spaceId: space1Id,
      name: "payment-service",
      fullName: "acme-corp/payment-service",
      provider: "github",
      branch: "main",
      language: "Java",
      status: "syncing",
      createdBy: adminUser.id,
    },
    {
      id: repo3Id,
      spaceId: space2Id,
      name: "mobile-sdk",
      fullName: "acme-corp/mobile-sdk",
      provider: "github",
      branch: "develop",
      language: "Swift",
      status: "synced",
      lastSyncedAt: new Date(Date.now() - 86400000),
      createdBy: analystUser.id,
    },
  ]).onConflictDoNothing();

  // Scans
  const scan1Id = uuid();
  const scan2Id = uuid();

  await db.insert(scans).values([
    {
      id: scan1Id,
      spaceId: space1Id,
      repoId: repo1Id,
      name: "Production Full Scan",
      branch: "main",
      status: "completed",
      analyses: ["sast", "logic", "deps"],
      languages: ["Python"],
      mlModel: "general",
      schedule: "weekly",
      progress: 100,
      totalFindings: 47,
      criticalCount: 3,
      highCount: 12,
      mediumCount: 22,
      lowCount: 10,
      duration: 263,
      startedAt: new Date(Date.now() - 7200000),
      completedAt: new Date(Date.now() - 6900000),
      initiatedBy: adminUser.id,
    },
    {
      id: scan2Id,
      spaceId: space2Id,
      repoId: repo3Id,
      name: "Mobile Security Audit",
      branch: "develop",
      status: "completed",
      analyses: ["sast", "syntax"],
      languages: ["Swift"],
      mlModel: "general",
      schedule: "once",
      progress: 100,
      totalFindings: 24,
      criticalCount: 1,
      highCount: 6,
      mediumCount: 12,
      lowCount: 5,
      duration: 131,
      startedAt: new Date(Date.now() - 172800000),
      completedAt: new Date(Date.now() - 172600000),
      initiatedBy: analystUser.id,
    },
  ]).onConflictDoNothing();

  // Scan Logs
  const logsData = [
    { id: uuid(), scanId: scan1Id, level: "info" as const, message: "[14:32:01] ✓ Repository cloned: fintech-core-api@main (1247 files)" },
    { id: uuid(), scanId: scan1Id, level: "info" as const, message: "[14:32:14] ✓ AST parsing complete: 847 functions, 12 modules" },
    { id: uuid(), scanId: scan1Id, level: "success" as const, message: "[14:33:01] ✓ SAST pass complete: 52 potential findings queued" },
    { id: uuid(), scanId: scan1Id, level: "warn" as const, message: "[14:33:15] ⚠ Critical pattern matched: src/db/queries.py:142" },
    { id: uuid(), scanId: scan1Id, level: "warn" as const, message: "[14:33:18] ⚠ Hardcoded credential detected: src/auth/middleware.py:28" },
    { id: uuid(), scanId: scan1Id, level: "success" as const, message: "[14:37:24] ✓ Scan complete. 47 findings generated." },
  ];
  await db.insert(scanLogs).values(logsData).onConflictDoNothing();

  // Findings
  const findingsData = [
    {
      id: uuid(),
      scanId: scan1Id,
      spaceId: space1Id,
      title: "SQL Injection via unparameterized query",
      description:
        "User-supplied input is directly concatenated into an SQL query without parameterization. An attacker can manipulate the query to extract, modify, or delete arbitrary data.",
      severity: "critical" as const,
      status: "open" as const,
      type: "SAST",
      cwe: "CWE-89",
      owasp: "A03:2021",
      filePath: "src/db/queries.py",
      lineStart: 142,
      lineEnd: 144,
      codeSnippet: 'query = "SELECT * FROM transactions WHERE user_id = " + user_id\ncursor.execute(query)',
      remediation:
        "Replace string concatenation with parameterized queries: cursor.execute('SELECT * FROM transactions WHERE user_id = ?', (user_id,))",
      cvssScore: 9.1,
      assignedTo: analystUser.id,
    },
    {
      id: uuid(),
      scanId: scan1Id,
      spaceId: space1Id,
      title: "Hardcoded JWT secret key",
      description:
        "A JWT secret key is hardcoded directly in the source code. Anyone with repository access can forge authentication tokens.",
      severity: "critical" as const,
      status: "in_progress" as const,
      type: "SAST",
      cwe: "CWE-321",
      owasp: "A02:2021",
      filePath: "src/auth/middleware.py",
      lineStart: 28,
      lineEnd: 28,
      codeSnippet: 'JWT_SECRET = "super_secret_key_do_not_share"',
      remediation:
        "Move the JWT secret to an environment variable and load it with os.environ.get('JWT_SECRET'). Rotate the compromised key immediately.",
      cvssScore: 8.8,
      assignedTo: adminUser.id,
    },
    {
      id: uuid(),
      scanId: scan1Id,
      spaceId: space1Id,
      title: "Insecure deserialization in payment handler",
      description:
        "Untrusted data is deserialized using pickle without validation, enabling remote code execution.",
      severity: "high" as const,
      status: "open" as const,
      type: "Logic Flow",
      cwe: "CWE-502",
      owasp: "A08:2021",
      filePath: "src/payment/processor.py",
      lineStart: 87,
      lineEnd: 91,
      codeSnippet: "data = pickle.loads(request.body)",
      remediation:
        "Replace pickle with a safe serialization format like JSON. Never deserialize untrusted data with pickle.",
      cvssScore: 8.1,
    },
    {
      id: uuid(),
      scanId: scan1Id,
      spaceId: space1Id,
      title: "Missing rate limiting on authentication endpoint",
      description:
        "The /api/auth/login endpoint has no rate limiting, enabling brute-force attacks against user credentials.",
      severity: "high" as const,
      status: "open" as const,
      type: "SAST",
      cwe: "CWE-307",
      owasp: "A07:2021",
      filePath: "src/api/auth.py",
      lineStart: 204,
      lineEnd: 218,
      codeSnippet: "@app.route('/api/auth/login', methods=['POST'])\ndef login():\n    # No rate limiting applied",
      remediation:
        "Implement rate limiting using Flask-Limiter: @limiter.limit('5 per minute'). Add account lockout after N failed attempts.",
      cvssScore: 7.5,
      assignedTo: viewerUser.id,
    },
    {
      id: uuid(),
      scanId: scan1Id,
      spaceId: space1Id,
      title: "Cleartext transmission of sensitive data",
      description:
        "Sensitive payment data is transmitted over HTTP instead of HTTPS.",
      severity: "high" as const,
      status: "fixed" as const,
      type: "SAST",
      cwe: "CWE-319",
      owasp: "A02:2021",
      filePath: "src/utils/http_client.py",
      lineStart: 56,
      lineEnd: 60,
      codeSnippet: 'requests.post("http://payment-gateway.internal/charge", data=payload)',
      remediation: "Always use HTTPS for external requests. Update URL scheme to https://.",
      cvssScore: 7.4,
      assignedTo: analystUser.id,
    },
    {
      id: uuid(),
      scanId: scan1Id,
      spaceId: space1Id,
      title: "Overly broad CORS policy",
      description:
        "The API allows requests from any origin (*), which combined with credentials enables cross-site request forgery.",
      severity: "medium" as const,
      status: "open" as const,
      type: "Config",
      cwe: "CWE-942",
      filePath: "src/api/middleware.py",
      lineStart: 18,
      lineEnd: 18,
      codeSnippet: "CORS(app, origins='*', supports_credentials=True)",
      remediation:
        "Restrict CORS to specific trusted origins. Never combine wildcard origins with credentials.",
      cvssScore: 5.4,
    },
    {
      id: uuid(),
      scanId: scan1Id,
      spaceId: space1Id,
      title: "Deprecated cryptographic algorithm MD5",
      description:
        "MD5 is used for password hashing, which is cryptographically broken and vulnerable to collision attacks.",
      severity: "medium" as const,
      status: "open" as const,
      type: "SAST",
      cwe: "CWE-327",
      owasp: "A02:2021",
      filePath: "src/utils/crypto.py",
      lineStart: 34,
      lineEnd: 34,
      codeSnippet: "hashed = hashlib.md5(password.encode()).hexdigest()",
      remediation: "Replace MD5 with bcrypt, argon2, or scrypt for password hashing.",
      cvssScore: 5.3,
    },
  ];

  await db.insert(findings).values(findingsData).onConflictDoNothing();

  // Integrations
  await db.insert(integrations).values([
    {
      id: uuid(),
      spaceId: space1Id,
      provider: "github",
      config: { webhook: true, org: "acme-corp" },
      status: "active",
      lastSyncAt: new Date(Date.now() - 3600000),
    },
    {
      id: uuid(),
      spaceId: space1Id,
      provider: "jira",
      config: { project: "SEC", autoCreate: true },
      status: "active",
      lastSyncAt: new Date(Date.now() - 7200000),
    },
    {
      id: uuid(),
      spaceId: space1Id,
      provider: "slack",
      config: { channel: "#security-alerts", notify: ["critical", "high"] },
      status: "active",
      lastSyncAt: new Date(Date.now() - 1800000),
    },
  ]).onConflictDoNothing();

  // Audit Logs
  await db.insert(auditLogs).values([
    { id: uuid(), spaceId: space1Id, userId: adminUser.id, action: "scan.started", resource: "Production Full Scan", ipAddress: "10.0.1.5" },
    { id: uuid(), spaceId: space1Id, userId: analystUser.id, action: "finding.status_changed", resource: "SQL Injection → In Progress", ipAddress: "10.0.1.12" },
    { id: uuid(), spaceId: space1Id, userId: adminUser.id, action: "member.invited", resource: "sneha@codesentinel.dev (Viewer)", ipAddress: "10.0.1.5" },
    { id: uuid(), spaceId: space1Id, userId: adminUser.id, action: "integration.configured", resource: "GitHub Webhook", ipAddress: "10.0.1.5" },
  ]).onConflictDoNothing();

  console.log("✅ Seeding complete!");
  console.log("\n📋 Demo credentials:");
  console.log("  Admin:   admin@codesentinel.dev / password123");
  console.log("  Analyst: rohan@codesentinel.dev / password123");
  console.log("  Viewer:  sneha@codesentinel.dev / password123");
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
