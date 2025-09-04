import { z } from 'zod';

// User schemas
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  created_at: z.date(),
  updated_at: z.date(),
});

export const PreferencesSchema = z.object({
  tone: z.enum(['supportive', 'clinical', 'mystical', 'scientific']).default('supportive'),
  archetype: z.string().optional(),
  notifications: z.object({
    daily_reminders: z.boolean().default(true),
    insights: z.boolean().default(true),
    assessments: z.boolean().default(false),
  }).default({}),
});

// Journal schemas
export const JournalEntrySchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  tags: z.array(z.string()).default([]),
  mode: z.enum(['pre', 'during', 'post']).nullable().default(null),
  session_id: z.string().uuid().nullable().default(null),
  created_at: z.date(),
  updated_at: z.date(),
});

export const CreateJournalEntrySchema = JournalEntrySchema.omit({
  id: true,
  user_id: true,
  created_at: true,
  updated_at: true,
});

export const UpdateJournalEntrySchema = CreateJournalEntrySchema.partial();

// Session schemas
export const SessionSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  phase: z.enum(['pre', 'during', 'post']),
  intention: z.string().min(1).max(500),
  started_at: z.date(),
  ended_at: z.date().nullable().default(null),
  context: z.record(z.any()).default({}),
});

export const CreateSessionSchema = SessionSchema.omit({
  id: true,
  user_id: true,
  started_at: true,
  ended_at: true,
});

// Daily check-in schemas
export const DailyCheckinSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  mood: z.number().int().min(1).max(5),
  intention: z.string().min(1).max(500),
  notes: z.string().optional(),
  created_at: z.date(),
});

export const CreateDailyCheckinSchema = DailyCheckinSchema.omit({
  id: true,
  user_id: true,
  created_at: true,
});

// Insight schemas
export const InsightSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  source: z.enum(['gpt', 'hermes', 'combined']),
  input_entry_id: z.string().uuid().nullable().default(null),
  text: z.string().min(1),
  metadata: z.record(z.any()).default({}),
  created_at: z.date(),
});

export const CreateInsightSchema = InsightSchema.omit({
  id: true,
  user_id: true,
  created_at: true,
});

// Assessment schemas
export const AssessmentSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  kind: z.string(),
  version: z.string(),
  answers: z.record(z.any()),
  scores: z.record(z.any()),
  created_at: z.date(),
});

export const CreateAssessmentSchema = AssessmentSchema.omit({
  id: true,
  user_id: true,
  created_at: true,
});

// Memory schemas (for vector search)
export const MemorySchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  entry_id: z.string().uuid(),
  embedding: z.array(z.number()),
  meta: z.record(z.any()).default({}),
});

// API response schemas
export const PaginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  total: z.number().int().min(0),
  pages: z.number().int().min(0),
});

export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  pagination: PaginationSchema.optional(),
});

// Export types
export type User = z.infer<typeof UserSchema>;
export type Preferences = z.infer<typeof PreferencesSchema>;
export type JournalEntry = z.infer<typeof JournalEntrySchema>;
export type CreateJournalEntry = z.infer<typeof CreateJournalEntrySchema>;
export type UpdateJournalEntry = z.infer<typeof UpdateJournalEntrySchema>;
export type Session = z.infer<typeof SessionSchema>;
export type CreateSession = z.infer<typeof CreateSessionSchema>;
export type DailyCheckin = z.infer<typeof DailyCheckinSchema>;
export type CreateDailyCheckin = z.infer<typeof CreateDailyCheckinSchema>;
export type Insight = z.infer<typeof InsightSchema>;
export type CreateInsight = z.infer<typeof CreateInsightSchema>;
export type Assessment = z.infer<typeof AssessmentSchema>;
export type CreateAssessment = z.infer<typeof CreateAssessmentSchema>;
export type Memory = z.infer<typeof MemorySchema>;
export type Pagination = z.infer<typeof PaginationSchema>;
export type ApiResponse<T = any> = z.infer<typeof ApiResponseSchema> & { data?: T };
