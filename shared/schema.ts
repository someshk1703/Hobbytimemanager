import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Sections for organizing tasks (nested hierarchy)
export const sections = pgTable("sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  parentId: varchar("parent_id"),
  color: text("color").notNull().default("blue"),
  icon: text("icon"),
});

export const insertSectionSchema = createInsertSchema(sections).omit({
  id: true,
});

export type InsertSection = z.infer<typeof insertSectionSchema>;
export type Section = typeof sections.$inferSelect;

// Tasks with scheduling information
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  sectionId: varchar("section_id").notNull(),
  category: text("category").notNull(), // "work" or "hobby"
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  completed: integer("completed").notNull().default(0), // 0 or 1 (boolean)
  notified: integer("notified").notNull().default(0), // 0 or 1 (boolean)
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  notified: true,
}).extend({
  startTime: z.string().or(z.date()),
  endTime: z.string().or(z.date()),
});

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;
