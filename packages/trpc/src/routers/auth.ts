import { router, protectedProcedure, publicProcedure } from '../index';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { PreferencesSchema } from '@sibyl/validation';

export const authRouter = router({
  // Get current user
  me: protectedProcedure.query(async ({ ctx }) => {
    return {
      id: ctx.user.id,
      email: ctx.user.email,
      created_at: ctx.user.created_at,
    };
  }),

  // Update user preferences
  updatePreferences: protectedProcedure
    .input(PreferencesSchema.partial())
    .mutation(async ({ ctx, input }) => {
      try {
        const preferences = await ctx.db.updateUserPreferences(ctx.user.id, input);
        return preferences;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update preferences',
        });
      }
    }),

  // Get user preferences
  getPreferences: protectedProcedure.query(async ({ ctx }) => {
    try {
      const preferences = await ctx.db.getUserPreferences(ctx.user.id);
      return preferences || {
        user_id: ctx.user.id,
        tone: 'supportive',
        archetype: null,
        notifications: {
          daily_reminders: true,
          insights: true,
          assessments: false,
        },
      };
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get preferences',
      });
    }
  }),
});
