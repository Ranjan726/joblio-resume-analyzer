import { relations } from 'drizzle-orm';
import { integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import type { JobMatchResult, ResumeAnalysis } from '../lib/validations.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default(''),
  targetRole: text('target_role').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const resumes = pgTable('resumes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  fileName: text('file_name').notNull(),
  fileType: text('file_type').notNull(),
  fileSizeBytes: integer('file_size_bytes').notNull(),
  extractedText: text('extracted_text').notNull(),
  latestAtsScore: integer('latest_ats_score'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const analyses = pgTable('analyses', {
  id: serial('id').primaryKey(),
  resumeId: integer('resume_id')
    .references(() => resumes.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  atsScore: integer('ats_score').notNull(),
  analysisJson: jsonb('analysis_json').$type<ResumeAnalysis>().notNull(),
  completedActionIds: jsonb('completed_action_ids').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const jobMatches = pgTable('job_matches', {
  id: serial('id').primaryKey(),
  resumeId: integer('resume_id')
    .references(() => resumes.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  jobTitle: text('job_title').notNull().default(''),
  companyName: text('company_name').notNull().default(''),
  jobDescription: text('job_description').notNull(),
  matchScore: integer('match_score').notNull(),
  matchResult: jsonb('match_result').$type<JobMatchResult>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  resumes: many(resumes),
  analyses: many(analyses),
  jobMatches: many(jobMatches),
}));

export const resumesRelations = relations(resumes, ({ one, many }) => ({
  user: one(users, {
    fields: [resumes.userId],
    references: [users.id],
  }),
  analyses: many(analyses),
  jobMatches: many(jobMatches),
}));

export const analysesRelations = relations(analyses, ({ one }) => ({
  resume: one(resumes, {
    fields: [analyses.resumeId],
    references: [resumes.id],
  }),
  user: one(users, {
    fields: [analyses.userId],
    references: [users.id],
  }),
}));

export const jobMatchesRelations = relations(jobMatches, ({ one }) => ({
  resume: one(resumes, {
    fields: [jobMatches.resumeId],
    references: [resumes.id],
  }),
  user: one(users, {
    fields: [jobMatches.userId],
    references: [users.id],
  }),
}));

export const feedback = pgTable('feedback', {
  id: serial('id').primaryKey(),
  visitorName: text('visitor_name').notNull().default(''),
  rating: integer('rating').notNull(),
  category: text('category').notNull().default('overall'),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
