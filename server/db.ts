import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  conversations,
  messages,
  narrativeSyntheses,
  archetypeProfiles,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type NarrativeSynthesis,
  type InsertNarrativeSynthesis,
  type ArchetypeProfile,
  type InsertArchetypeProfile
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// === CONVERSATION HELPERS ===

export async function createConversation(conv: InsertConversation): Promise<Conversation> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(conversations).values(conv);
  const result = await db.select().from(conversations)
    .where(eq(conversations.conversationId, conv.conversationId))
    .limit(1);
  
  return result[0];
}

export async function getConversationsByUserId(userId: number): Promise<Conversation[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt));
}

export async function getConversationById(conversationId: string): Promise<Conversation | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(conversations)
    .where(eq(conversations.conversationId, conversationId))
    .limit(1);
  
  return result[0];
}

export async function updateConversation(conversationId: string, updates: Partial<InsertConversation>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(conversations)
    .set(updates)
    .where(eq(conversations.conversationId, conversationId));
}

export async function deleteConversation(conversationId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Prima elimina tutti i messaggi associati
  await db.delete(messages)
    .where(eq(messages.conversationId, conversationId));

  // Poi elimina la conversazione
  await db.delete(conversations)
    .where(eq(conversations.conversationId, conversationId));
}

export async function getConversationCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const result = await db.select().from(conversations)
    .where(eq(conversations.userId, userId));
  
  return result.length;
}

// === MESSAGE HELPERS ===

export async function createMessage(msg: InsertMessage): Promise<Message> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(messages).values(msg);
  const result = await db.select().from(messages)
    .where(eq(messages.messageId, msg.messageId))
    .limit(1);
  
  return result[0];
}

export async function getMessagesByConversationId(conversationId: string): Promise<Message[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(messages.timestamp);
}

// === NARRATIVE SYNTHESIS HELPERS ===

export async function createNarrativeSynthesis(synthesis: InsertNarrativeSynthesis): Promise<NarrativeSynthesis> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(narrativeSyntheses).values(synthesis);
  const result = await db.select().from(narrativeSyntheses)
    .where(eq(narrativeSyntheses.synthesisId, synthesis.synthesisId))
    .limit(1);
  
  return result[0];
}

export async function getSynthesesByUserId(userId: number): Promise<NarrativeSynthesis[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(narrativeSyntheses)
    .where(eq(narrativeSyntheses.userId, userId))
    .orderBy(desc(narrativeSyntheses.generatedAt));
}

// === ARCHETYPE PROFILE HELPERS ===

export async function getArchetypeProfile(userId: number): Promise<ArchetypeProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(archetypeProfiles)
    .where(eq(archetypeProfiles.userId, userId))
    .limit(1);
  
  return result[0];
}

export async function upsertArchetypeProfile(profile: InsertArchetypeProfile): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(archetypeProfiles)
    .values(profile)
    .onDuplicateKeyUpdate({
      set: {
        archetypeCounts: profile.archetypeCounts,
        dominantArchetype: profile.dominantArchetype,
        lastUpdated: new Date()
      }
    });
}
