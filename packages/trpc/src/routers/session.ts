import { router, protectedProcedure } from '../index';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { CreateSessionSchema } from '@sibyl/validation';

export const sessionRouter = router({
  // Start a new session
  start: protectedProcedure
    .input(CreateSessionSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if user already has an active session
        const currentSession = await ctx.db.getCurrentSession(ctx.user.id);
        if (currentSession) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'You already have an active session. Please end it before starting a new one.',
          });
        }

        const session = await ctx.db.createSession({
          ...input,
          user_id: ctx.user.id,
        });

        return session;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to start session',
        });
      }
    }),

  // Get current active session
  current: protectedProcedure.query(async ({ ctx }) => {
    try {
      const session = await ctx.db.getCurrentSession(ctx.user.id);
      return session;
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get current session',
      });
    }
  }),

  // End current session
  end: protectedProcedure
    .input(z.object({
      id: z.string().uuid().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        let sessionId = input.id;
        
        // If no ID provided, get current session
        if (!sessionId) {
          const currentSession = await ctx.db.getCurrentSession(ctx.user.id);
          if (!currentSession) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'No active session found',
            });
          }
          sessionId = currentSession.id;
        }

        const session = await ctx.db.endSession(sessionId!, ctx.user.id);
        return session;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to end session',
        });
      }
    }),

  // Get session history
  history: protectedProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(50).default(20),
      offset: z.number().int().min(0).default(0),
      phase: z.enum(['pre', 'during', 'post']).optional(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const sessions = await ctx.db.getSessions(ctx.user.id, input.limit, input.offset);
        
        // Filter by phase if specified
        const filteredSessions = input.phase 
          ? sessions.filter(session => session.phase === input.phase)
          : sessions;
        
        return filteredSessions;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch session history',
        });
      }
    }),

  // Get session by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.db.client
          .from('sessions')
          .select('*')
          .eq('id', input.id)
          .eq('user_id', ctx.user.id)
          .single();

        if (error) throw error;
        if (!data) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Session not found',
          });
        }

        return data;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch session',
        });
      }
    }),

  // Get guided prompts for a phase
  prompts: protectedProcedure
    .input(z.object({
      phase: z.enum(['pre', 'during', 'post']),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Implement dynamic prompt generation based on user preferences and history
        const prompts = {
          pre: [
            "What is your intention for this journey?",
            "What are you hoping to explore or understand?",
            "How are you feeling physically and emotionally right now?",
            "What support do you have in place for integration?",
            "What would you like to remember about this experience?",
          ],
          during: [
            "What are you experiencing right now?",
            "What emotions are present?",
            "What images or thoughts are coming up?",
            "How is your body feeling?",
            "What feels important to remember?",
          ],
          post: [
            "How are you feeling now that the experience is over?",
            "What insights or realizations came up?",
            "What feels most important to integrate?",
            "How do you want to apply what you learned?",
            "What support do you need for integration?",
          ],
        };

        return prompts[input.phase];
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch prompts',
        });
      }
    }),

  // Calm/grounding exercises
  calm: protectedProcedure
    .input(z.object({
      type: z.enum(['breathing', 'body_scan', 'visualization', 'mantra']).optional(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Implement dynamic calm exercises based on user preferences
        const exercises = {
          breathing: {
            title: "4-7-8 Breathing",
            description: "Inhale for 4 counts, hold for 7, exhale for 8",
            steps: [
              "Sit comfortably with your back straight",
              "Place the tip of your tongue against the roof of your mouth",
              "Exhale completely through your mouth",
              "Close your mouth and inhale through your nose for 4 counts",
              "Hold your breath for 7 counts",
              "Exhale through your mouth for 8 counts",
              "Repeat 3-4 times",
            ],
          },
          body_scan: {
            title: "Body Scan Meditation",
            description: "Progressive relaxation through body awareness",
            steps: [
              "Lie down comfortably",
              "Start with your toes, notice any tension",
              "Slowly move up through your body",
              "Release tension as you go",
              "End at the top of your head",
            ],
          },
          visualization: {
            title: "Safe Place Visualization",
            description: "Create a mental sanctuary",
            steps: [
              "Close your eyes and breathe deeply",
              "Imagine a place where you feel completely safe",
              "Notice the details: colors, sounds, smells",
              "Feel the peace and security",
              "Stay here as long as you need",
            ],
          },
          mantra: {
            title: "Peaceful Mantra",
            description: "Repeat calming words",
            steps: [
              "Choose a calming phrase like 'I am safe' or 'All is well'",
              "Repeat it silently with each breath",
              "Let the words anchor you in the present",
              "Continue for 5-10 minutes",
            ],
          },
        };

        return input.type ? exercises[input.type] : exercises;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch calm exercises',
        });
      }
    }),
});
