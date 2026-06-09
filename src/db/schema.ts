import { pgTable, serial, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  url: text("url").unique().notNull(),
  source: varchar("source", { length: 50 }).notNull(), // 'x', 'changelog', 'press', 'blog'
  category: varchar("category", { length: 50 }), // 'AI', 'Core Platform', 'Marketing', 'API', 'Business'
  useCases: text("use_cases"), // Actionable scenarios
  summary: text("summary"),
  content: text("content"),
  publishedAt: timestamp("published_at"),
  sentToEmail: boolean("sent_to_email").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const trackedAccounts = pgTable("tracked_accounts", {
  id: serial("id").primaryKey(),
  handle: varchar("handle", { length: 100 }).unique().notNull(),
  name: varchar("name", { length: 100 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const deliveryLogs = pgTable("delivery_logs", {
  id: serial("id").primaryKey(),
  status: varchar("status", { length: 50 }).notNull(), // 'success', 'failed'
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  articlesCount: serial("articles_count"),
  error: text("error"),
});
