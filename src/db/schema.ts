import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const screenshots = pgTable("screenshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  storagePath: text("storage_path").notNull(),
  publicUrl: text("public_url").notNull(),
  status: text("status", {
    enum: ["pending", "processing", "completed", "failed"],
  })
    .notNull()
    .default("pending"),
  title: text("title"),
  summary: text("summary"),
  tags: jsonb("tags").$type<string[]>().default([]).notNull(),
  ocrText: text("ocr_text"),
  aiProvider: text("ai_provider"),
  aiModel: text("ai_model"),
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
