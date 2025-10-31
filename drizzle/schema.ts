import { int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Conversations table - stores chat sessions
 */
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  conversationId: varchar("conversationId", { length: 64 }).notNull().unique(),
  title: text("title").notNull(),
  seedId: varchar("seedId", { length: 16 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Messages table - stores individual chat messages
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  messageId: varchar("messageId", { length: 64 }).notNull().unique(),
  conversationId: varchar("conversationId", { length: 64 }).notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  archetypeDetected: varchar("archetypeDetected", { length: 64 }),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Narrative syntheses table - stores generated narrative summaries every 10 conversations
 */
export const narrativeSyntheses = mysqlTable("narrativeSyntheses", {
  id: int("id").autoincrement().primaryKey(),
  synthesisId: varchar("synthesisId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  conversationRangeStart: int("conversationRangeStart").notNull(),
  conversationRangeEnd: int("conversationRangeEnd").notNull(),
  themes: json("themes").$type<string[]>().notNull(),
  dominantArchetypes: json("dominantArchetypes").$type<string[]>().notNull(),
  synthesisText: text("synthesisText").notNull(),
  userStory: text("userStory").notNull(),
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
});

export type NarrativeSynthesis = typeof narrativeSyntheses.$inferSelect;
export type InsertNarrativeSynthesis = typeof narrativeSyntheses.$inferInsert;

/**
 * Archetype profiles table - tracks user's archetype distribution
 */
export const archetypeProfiles = mysqlTable("archetypeProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  archetypeCounts: json("archetypeCounts").$type<Record<string, number>>().notNull(),
  dominantArchetype: varchar("dominantArchetype", { length: 64 }),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
});

export type ArchetypeProfile = typeof archetypeProfiles.$inferSelect;
export type InsertArchetypeProfile = typeof archetypeProfiles.$inferInsert;
