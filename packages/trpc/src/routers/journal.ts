import { router, protectedProcedure } from '../index';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { 
  CreateJournalEntrySchema, 
  UpdateJournalEntrySchema,
  PaginationSchema 
} from '@sibyl/validation';

export const journalRouter = router({
  // List journal entries with pagination
  listEntries: protectedProcedure
    .input(PaginationSchema.omit({ total: true, pages: true }))
    .query(async ({ ctx, input }) => {
      try {
        const { page, limit } = input;
        const offset = (page - 1) * limit;
        
        const entries = await ctx.db.getJournalEntries(ctx.user.id, limit, offset);
        
        // Get total count for pagination
        const { count } = await ctx.db.client
          .from('journal_entries')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', ctx.user.id);
        
        const total = count || 0;
        const pages = Math.ceil(total / limit);
        
        return {
          data: entries,
          pagination: {
            page,
            limit,
            total,
            pages,
          },
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch journal entries',
        });
      }
    }),

  // Get single journal entry
  getEntry: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      try {
        const entry = await ctx.db.getJournalEntry(input.id, ctx.user.id);
        if (!entry) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Journal entry not found',
          });
        }
        return entry;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch journal entry',
        });
      }
    }),

  // Create new journal entry
  createEntry: protectedProcedure
    .input(CreateJournalEntrySchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const entry = await ctx.db.createJournalEntry({
          ...input,
          user_id: ctx.user.id,
        });
        return entry;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create journal entry',
        });
      }
    }),

  // Update journal entry
  updateEntry: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      data: UpdateJournalEntrySchema,
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const entry = await ctx.db.updateJournalEntry(
          input.id,
          ctx.user.id,
          input.data
        );
        return entry;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update journal entry',
        });
      }
    }),

  // Delete journal entry
  deleteEntry: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await ctx.db.deleteJournalEntry(input.id, ctx.user.id);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete journal entry',
        });
      }
    }),

  // Search journal entries by tags or content
  searchEntries: protectedProcedure
    .input(z.object({
      query: z.string().min(1),
      tags: z.array(z.string()).optional(),
      mode: z.enum(['pre', 'during', 'post']).optional(),
      limit: z.number().int().min(1).max(50).default(20),
    }))
    .query(async ({ ctx, input }) => {
      try {
        let query = ctx.db.client
          .from('journal_entries')
          .select('*')
          .eq('user_id', ctx.user.id)
          .ilike('content', `%${input.query}%`)
          .limit(input.limit);

        if (input.tags && input.tags.length > 0) {
          query = query.overlaps('tags', input.tags);
        }

        if (input.mode) {
          query = query.eq('mode', input.mode);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to search journal entries',
        });
      }
    }),
});
