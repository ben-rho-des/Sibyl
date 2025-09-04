import { createClient } from '@supabase/supabase-js';

// Client-side Supabase client (lazy initialization)
let _supabase: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
  if (typeof window === 'undefined') {
    // Server-side: return a mock client or throw error
    throw new Error('Supabase client can only be used on the client side. Use server-side utilities for SSR.');
  }
  
  if (!_supabase) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    if (!url || !key) {
      throw new Error('Missing Supabase environment variables. Please check your .env.local file.');
    }
    
    _supabase = createClient(url, key);
  }
  
  return _supabase;
}

// For backward compatibility - lazy getter that only works on client side
export const supabase = new Proxy({} as ReturnType<typeof createClient>, {
  get(target, prop) {
    const client = getSupabaseClient();
    return client[prop as keyof typeof client];
  }
});

// Feature flags
export const featureFlags = {
  ENABLE_INSIGHTS: process.env.ENABLE_INSIGHTS === 'true',
  ENABLE_ASSESSMENTS: process.env.ENABLE_ASSESSMENTS === 'true',
  ENABLE_MEMORY_SEARCH: process.env.ENABLE_MEMORY_SEARCH === 'true',
} as const;

// Error types
export class SibylError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'SibylError';
  }
}

export class ValidationError extends SibylError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400);
  }
}

export class AuthenticationError extends SibylError {
  constructor(message: string = 'Authentication required') {
    super(message, 'AUTHENTICATION_ERROR', 401);
  }
}

export class AuthorizationError extends SibylError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 'AUTHORIZATION_ERROR', 403);
  }
}

export class NotFoundError extends SibylError {
  constructor(message: string = 'Resource not found') {
    super(message, 'NOT_FOUND_ERROR', 404);
  }
}

// Utility functions
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function formatDateTime(date: Date): string {
  return date.toISOString();
}

export function generateId(): string {
  return crypto.randomUUID();
}

// Re-export server utilities (only available in server environments)
export * from './server';
