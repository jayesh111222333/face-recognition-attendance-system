import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp, 
  date,
  time,
  integer,
  real,
  boolean,
  json,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// Users table - stores student and admin information
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("student"), // 'admin' or 'student'
  department: varchar("department", { length: 255 }),
  year: varchar("year", { length: 10 }),
  rollNumber: varchar("roll_number", { length: 50 }),
  faceEmbedding: json("face_embedding").$type<number[][]>(), // Array of face embedding vectors
  faceRegistered: boolean("face_registered").notNull().default(false),
  imagePath: varchar("image_path", { length: 500 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Attendance table - stores daily attendance records
export const attendance = pgTable(
  "attendance",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    date: date("date").notNull(),
    time: varchar("time", { length: 20 }).notNull(),
    status: varchar("status", { length: 50 }).notNull().default("present"),
    confidence: real("confidence"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("unique_user_date").on(table.userId, table.date)]
);

// Audit logs table
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  action: varchar("action", { length: 255 }).notNull(),
  details: text("details"),
  ipAddress: varchar("ip_address", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Attendance = typeof attendance.$inferSelect;
export type NewAttendance = typeof attendance.$inferInsert;
export type AuditLog = typeof auditLogs.$inferSelect;
