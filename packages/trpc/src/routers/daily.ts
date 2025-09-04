import { router, protectedProcedure } from '../index';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { CreateDailyCheckinSchema } from '@sibyl/validation';

export const dailyRouter = router({
  // Get daily check-in prompt
  prompt: protectedProcedure.query(async ({ ctx }) => {
    try {
      // TODO: Implement dynamic prompt generation based on user history and preferences
      const prompts = [
        "How are you feeling today?",
        "What's your intention for today?",
        "What are you grateful for?",
        "What challenges are you facing?",
        "How can you be kind to yourself today?",
        "What would you like to focus on?",
        "How did you sleep?",
        "What's bringing you joy lately?",
        "What do you need more of in your life?",
        "How are you taking care of yourself?",
      ];

      // Get user's recent check-ins to avoid repetition
      const recentCheckins = await ctx.db.getDailyCheckins(ctx.user.id, 7, 0);
      const recentPrompts = recentCheckins.map(checkin => checkin.intention);
      
      // Filter out recently used prompts
      const availablePrompts = prompts.filter(prompt => 
        !recentPrompts.some(recent => recent.includes(prompt.substring(0, 20)))
      );

      // Return a random prompt from available ones, or fallback to all prompts
      const selectedPrompt = availablePrompts.length > 0 
        ? availablePrompts[Math.floor(Math.random() * availablePrompts.length)]
        : prompts[Math.floor(Math.random() * prompts.length)];

      return {
        prompt: selectedPrompt,
        mood_scale: {
          min: 1,
          max: 5,
          labels: {
            1: "Very Low",
            2: "Low", 
            3: "Neutral",
            4: "Good",
            5: "Excellent"
          }
        }
      };
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to generate daily prompt',
      });
    }
  }),

  // Submit daily check-in
  submit: protectedProcedure
    .input(CreateDailyCheckinSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if user already submitted a check-in today
        const today = new Date().toISOString().split('T')[0];
        const { data: existingCheckin } = await ctx.db.client
          .from('daily_checkins')
          .select('id')
          .eq('user_id', ctx.user.id)
          .gte('created_at', `${today}T00:00:00.000Z`)
          .lt('created_at', `${today}T23:59:59.999Z`)
          .single();

        if (existingCheckin) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'You have already submitted a check-in today',
          });
        }

        const checkin = await ctx.db.createDailyCheckin({
          ...input,
          user_id: ctx.user.id,
          notes: input.notes || null,
        });

        return checkin;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to submit daily check-in',
        });
      }
    }),

  // Get check-in history
  history: protectedProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(100).default(30),
      offset: z.number().int().min(0).default(0),
      cursor: z.string().optional(), // For pagination
    }))
    .query(async ({ ctx, input }) => {
      try {
        const checkins = await ctx.db.getDailyCheckins(ctx.user.id, input.limit, input.offset);
        
        // Calculate mood trends
        const moodTrends = checkins.map(checkin => ({
          date: checkin.created_at.split('T')[0],
          mood: checkin.mood,
        }));

        // Calculate average mood for the period
        const averageMood = checkins.length > 0 
          ? checkins.reduce((sum, checkin) => sum + checkin.mood, 0) / checkins.length
          : 0;

        return {
          checkins,
          moodTrends,
          averageMood: Math.round(averageMood * 10) / 10,
          total: checkins.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch check-in history',
        });
      }
    }),

  // Get today's check-in
  today: protectedProcedure.query(async ({ ctx }) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data: checkin } = await ctx.db.client
        .from('daily_checkins')
        .select('*')
        .eq('user_id', ctx.user.id)
        .gte('created_at', `${today}T00:00:00.000Z`)
        .lt('created_at', `${today}T23:59:59.999Z`)
        .single();

      return checkin || null;
    } catch (error) {
      // If no check-in found, return null (not an error)
      return null;
    }
  }),

  // Get mood insights
  insights: protectedProcedure
    .input(z.object({
      days: z.number().int().min(7).max(365).default(30),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - input.days);
        
        const { data: checkins } = await ctx.db.client
          .from('daily_checkins')
          .select('*')
          .eq('user_id', ctx.user.id)
          .gte('created_at', startDate.toISOString())
          .order('created_at', { ascending: true });

        if (!checkins || checkins.length === 0) {
          return {
            averageMood: 0,
            trend: 'stable',
            insights: [],
            recommendations: [],
          };
        }

        // Calculate average mood
        const averageMood = checkins.reduce((sum, checkin) => sum + checkin.mood, 0) / checkins.length;

        // Calculate trend
        const firstHalf = checkins.slice(0, Math.floor(checkins.length / 2));
        const secondHalf = checkins.slice(Math.floor(checkins.length / 2));
        
        const firstHalfAvg = firstHalf.reduce((sum, checkin) => sum + checkin.mood, 0) / firstHalf.length;
        const secondHalfAvg = secondHalf.reduce((sum, checkin) => sum + checkin.mood, 0) / secondHalf.length;
        
        let trend: 'improving' | 'declining' | 'stable' = 'stable';
        if (secondHalfAvg > firstHalfAvg + 0.2) trend = 'improving';
        else if (secondHalfAvg < firstHalfAvg - 0.2) trend = 'declining';

        // Generate insights
        const insights = [];
        const recommendations = [];

        if (averageMood < 2.5) {
          insights.push("Your mood has been consistently low recently");
          recommendations.push("Consider reaching out to a mental health professional");
          recommendations.push("Try incorporating more self-care activities");
        } else if (averageMood > 4) {
          insights.push("You've been feeling great lately!");
          recommendations.push("Keep up the positive practices that are working");
        }

        if (trend === 'declining') {
          insights.push("Your mood has been trending downward");
          recommendations.push("Consider what might be contributing to this trend");
          recommendations.push("Try journaling about your feelings");
        } else if (trend === 'improving') {
          insights.push("Your mood has been improving over time");
          recommendations.push("Continue the practices that are helping");
        }

        return {
          averageMood: Math.round(averageMood * 10) / 10,
          trend,
          insights,
          recommendations,
          totalCheckins: checkins.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate mood insights',
        });
      }
    }),
});
