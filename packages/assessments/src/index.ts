// Assessment metadata and scoring algorithms
// Note: This package does not contain copyrighted assessment items
// Only metadata, scoring formulas, and implementation helpers

export * from './types';
export * from './scoring';
export * from './metadata';

// Assessment kinds supported
export const ASSESSMENT_KINDS = [
  'meq30',
  '5d-asc', 
  'k10',
  'panas',
  'who5',
  'rs14',
  'rs25',
  'big-five',
  'swbs',
  'sts',
  'socq',
  'crt',
  'toronto-mindfulness',
  'erq',
  'psychedelic-integration',
] as const;

export type AssessmentKind = typeof ASSESSMENT_KINDS[number];
