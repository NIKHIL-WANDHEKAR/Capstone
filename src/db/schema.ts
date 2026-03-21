import { sql } from "drizzle-orm";
import {
  text,
  integer,
  sqliteTable,
  primaryKey,
  real,
} from "drizzle-orm/sqlite-core";

// ─────────────────────────────────────────
// NextAuth required tables
// ─────────────────────────────────────────
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "timestamp_ms" }),
  image: text("image"),
  password: text("password"),
  role: text("role", { enum: ["superadmin", "user"] }).default("user"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

export const accounts = sqliteTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => ({ pk: primaryKey({ columns: [t.provider, t.providerAccountId] }) })
);

export const sessions = sqliteTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
});

export const verificationTokens = sqliteTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.identifier, t.token] }) })
);

// ─────────────────────────────────────────
// Spaces (Multi-Tenant)
// ─────────────────────────────────────────
export const spaces = sqliteTable("spaces", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type", {
    enum: ["Development", "Production", "Sandbox"],
  }).default("Development"),
  maxScansPerMonth: integer("max_scans_per_month").default(100),
  storageLimit: integer("storage_limit_gb").default(50),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
  createdBy: text("created_by").references(() => users.id),
});

export const spaceMembers = sqliteTable(
  "space_members",
  {
    spaceId: text("space_id")
      .notNull()
      .references(() => spaces.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", {
      enum: ["Admin", "Analyst", "Viewer", "Consumer"],
    }).default("Viewer"),
    joinedAt: integer("joined_at", { mode: "timestamp_ms" }).default(
      sql`(unixepoch() * 1000)`
    ),
  },
  (t) => ({ pk: primaryKey({ columns: [t.spaceId, t.userId] }) })
);

// ─────────────────────────────────────────
// Repositories
// ─────────────────────────────────────────
export const repositories = sqliteTable("repositories", {
  id: text("id").primaryKey(),
  spaceId: text("space_id")
    .notNull()
    .references(() => spaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  fullName: text("full_name").notNull(),
  provider: text("provider", {
    enum: ["github", "gitlab", "bitbucket", "azure", "manual"],
  }).default("github"),
  url: text("url"),
  cloneUrl: text("clone_url"),
  branch: text("branch").default("main"),
  language: text("language"),
  description: text("description"),
  isPrivate: integer("is_private", { mode: "boolean" }).default(false),
  stars: integer("stars").default(0),
  status: text("status", {
    enum: ["synced", "syncing", "failed", "pending"],
  }).default("pending"),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp_ms" }),
  webhookEnabled: integer("webhook_enabled", { mode: "boolean" }).default(
    false
  ),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
  createdBy: text("created_by").references(() => users.id),
});

// ─────────────────────────────────────────
// Scans
// ─────────────────────────────────────────
export const scans = sqliteTable("scans", {
  id: text("id").primaryKey(),
  spaceId: text("space_id")
    .notNull()
    .references(() => spaces.id, { onDelete: "cascade" }),
  repoId: text("repo_id").references(() => repositories.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  branch: text("branch").default("main"),
  description: text("description"),
  status: text("status", {
    enum: ["queued", "running", "completed", "failed", "cancelled"],
  }).default("queued"),
  analyses: text("analyses", { mode: "json" }).$type<string[]>(),
  languages: text("languages", { mode: "json" }).$type<string[]>(),
  mlModel: text("ml_model").default("general"),
  schedule: text("schedule", {
    enum: ["once", "daily", "weekly", "on-commit"],
  }).default("once"),
  progress: integer("progress").default(0),
  currentStage: text("current_stage"),
  totalFindings: integer("total_findings").default(0),
  criticalCount: integer("critical_count").default(0),
  highCount: integer("high_count").default(0),
  mediumCount: integer("medium_count").default(0),
  lowCount: integer("low_count").default(0),
  duration: integer("duration_seconds"),
  startedAt: integer("started_at", { mode: "timestamp_ms" }),
  completedAt: integer("completed_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
  initiatedBy: text("initiated_by").references(() => users.id),
});

export const scanLogs = sqliteTable("scan_logs", {
  id: text("id").primaryKey(),
  scanId: text("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  level: text("level", {
    enum: ["info", "warn", "error", "success"],
  }).default("info"),
  message: text("message").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

// ─────────────────────────────────────────
// Findings
// ─────────────────────────────────────────
export const findings = sqliteTable("findings", {
  id: text("id").primaryKey(),
  scanId: text("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  spaceId: text("space_id")
    .notNull()
    .references(() => spaces.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  severity: text("severity", {
    enum: ["critical", "high", "medium", "low", "info"],
  }).default("medium"),
  status: text("status", {
    enum: ["open", "in_progress", "fixed", "false_positive"],
  }).default("open"),
  type: text("type").default("SAST"),
  cwe: text("cwe"),
  owasp: text("owasp"),
  filePath: text("file_path"),
  lineStart: integer("line_start"),
  lineEnd: integer("line_end"),
  codeSnippet: text("code_snippet"),
  remediation: text("remediation"),
  cvssScore: real("cvss_score"),
  assignedTo: text("assigned_to").references(() => users.id),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

export const findingComments = sqliteTable("finding_comments", {
  id: text("id").primaryKey(),
  findingId: text("finding_id")
    .notNull()
    .references(() => findings.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

// ─────────────────────────────────────────
// API Keys
// ─────────────────────────────────────────
export const apiKeys = sqliteTable("api_keys", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  keyHash: text("key_hash").notNull(),
  keyPrefix: text("key_prefix").notNull(),
  permissions: text("permissions", { mode: "json" }).$type<string[]>(),
  lastUsedAt: integer("last_used_at", { mode: "timestamp_ms" }),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

// ─────────────────────────────────────────
// Integrations
// ─────────────────────────────────────────
export const integrations = sqliteTable("integrations", {
  id: text("id").primaryKey(),
  spaceId: text("space_id")
    .notNull()
    .references(() => spaces.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  config: text("config", { mode: "json" }),
  status: text("status", { enum: ["active", "error", "inactive"] }).default(
    "active"
  ),
  lastSyncAt: integer("last_sync_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

// ─────────────────────────────────────────
// Reports
// ─────────────────────────────────────────
export const reports = sqliteTable("reports", {
  id: text("id").primaryKey(),
  spaceId: text("space_id")
    .notNull()
    .references(() => spaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  template: text("template").default("executive"),
  components: text("components", { mode: "json" }).$type<string[]>(),
  schedule: text("schedule"),
  recipients: text("recipients", { mode: "json" }).$type<string[]>(),
  createdBy: text("created_by").references(() => users.id),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

// ─────────────────────────────────────────
// Audit Logs
// ─────────────────────────────────────────
export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  spaceId: text("space_id").references(() => spaces.id, {
    onDelete: "set null",
  }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  resource: text("resource"),
  metadata: text("metadata", { mode: "json" }),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`
  ),
});

// Types
export type User = typeof users.$inferSelect;
export type Space = typeof spaces.$inferSelect;
export type SpaceMember = typeof spaceMembers.$inferSelect;
export type Repository = typeof repositories.$inferSelect;
export type Scan = typeof scans.$inferSelect;
export type Finding = typeof findings.$inferSelect;
export type FindingComment = typeof findingComments.$inferSelect;
export type ApiKey = typeof apiKeys.$inferSelect;
export type Integration = typeof integrations.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
