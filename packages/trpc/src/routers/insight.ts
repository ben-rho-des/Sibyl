import { router, protectedProcedure } from '../index';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { CreateInsightSchema } from '@sibyl/validation';

export const insightRouter = router({
  // Generate GPT insight
  gpt: protectedProcedure
    .input(z.object({
      text: z.string().min(1).max(10000),
      entryId: z.string().uuid().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Implement GPT API call
        // For now, return a placeholder response
        const insight = await ctx.db.createInsight({
          user_id: ctx.user.id,
          source: 'gpt',
          input_entry_id: input.entryId || null,
          text: `GPT Insight for: "${input.text.substring(0, 100)}..."`,
          metadata: {
            model: 'gpt-4',
            tokens_used: 150,
            temperature: 0.7,
          },
        });
        
        return insight;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate GPT insight',
        });
      }
    }),

  // Generate Hermes insight
  hermes: protectedProcedure
    .input(z.object({
      text: z.string().min(1).max(10000),
      entryId: z.string().uuid().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Implement Hermes API call
        // For now, return a placeholder response
        const insight = await ctx.db.createInsight({
          user_id: ctx.user.id,
          source: 'hermes',
          input_entry_id: input.entryId || null,
          text: `Hermes Insight for: "${input.text.substring(0, 100)}..."`,
          metadata: {
            model: 'claude-3-sonnet',
            tokens_used: 200,
            temperature: 0.8,
          },
        });
        
        return insight;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate Hermes insight',
        });
      }
    }),

  // Generate combined insight (GPT + Hermes)
  full: protectedProcedure
    .input(z.object({
      text: z.string().min(1).max(10000),
      entryId: z.string().uuid().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Implement combined insight generation
        // For now, return a placeholder response
        const insight = await ctx.db.createInsight({
          user_id: ctx.user.id,
          source: 'combined',
          input_entry_id: input.entryId || null,
          text: `Combined Insight for: "${input.text.substring(0, 100)}..."`,
          metadata: {
            models: ['gpt-4', 'claude-3-sonnet'],
            tokens_used: 350,
            synthesis_method: 'weighted_average',
          },
        });
        
        return insight;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate combined insight',
        });
      }
    }),

  // Get user's insights
  list: protectedProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(50).default(20),
      offset: z.number().int().min(0).default(0),
      source: z.enum(['gpt', 'hermes', 'combined']).optional(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const insights = await ctx.db.getInsights(ctx.user.id, input.limit, input.offset);
        
        // Filter by source if specified
        const filteredInsights = input.source 
          ? insights.filter(insight => insight.source === input.source)
          : insights;
        
        return filteredInsights;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch insights',
        });
      }
    }),

  // Get insight by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.db.client
          .from('insights')
          .select('*')
          .eq('id', input.id)
          .eq('user_id', ctx.user.id)
          .single();

        if (error) throw error;
        if (!data) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Insight not found',
          });
        }

        return data;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch insight',
        });
      }
    }),
});
