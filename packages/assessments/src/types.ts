import { z } from 'zod';

// Base assessment types
export const AssessmentMetadataSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  version: z.string(),
  author: z.string(),
  license: z.string(),
  sourceUrl: z.string().url().optional(),
  estimatedTime: z.string(),
  instructions: z.string(),
  dimensions: z.array(z.string()),
});

export const QuestionSchema = z.object({
  id: z.string(),
  text: z.string(),
  type: z.enum(['likert', 'multiple_choice', 'text', 'number']),
  required: z.boolean().default(true),
  // For likert scales
  scale: z.object({
    min: z.number(),
    max: z.number(),
    labels: z.record(z.string()).optional(),
  }).optional(),
  // For multiple choice
  options: z.array(z.object({
    value: z.string(),
    label: z.string(),
  })).optional(),
  // For reverse scoring
  reverse: z.boolean().default(false),
  // Dimension this question belongs to
  dimension: z.string(),
});

export const AssessmentSchema = z.object({
  metadata: AssessmentMetadataSchema,
  questions: z.array(QuestionSchema),
});

export const AssessmentAnswersSchema = z.record(z.any());
export const AssessmentScoresSchema = z.record(z.any());

// Scoring result types
export const ScoringResultSchema = z.object({
  total: z.number(),
  dimensions: z.record(z.number()),
  percentiles: z.record(z.number()).optional(),
  interpretation: z.string().optional(),
  recommendations: z.array(z.string()).optional(),
});

// Export types
export type AssessmentMetadata = z.infer<typeof AssessmentMetadataSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Assessment = z.infer<typeof AssessmentSchema>;
export type AssessmentAnswers = z.infer<typeof AssessmentAnswersSchema>;
export type AssessmentScores = z.infer<typeof AssessmentScoresSchema>;
export type ScoringResult = z.infer<typeof ScoringResultSchema>;
