import { router, protectedProcedure } from '../index';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { CreateAssessmentSchema } from '@sibyl/validation';

export const assessmentRouter = router({
  // Get available assessments
  list: protectedProcedure.query(async ({ ctx }) => {
    try {
      // TODO: Implement dynamic assessment listing from @sibyl/assessments package
      const assessments = [
        {
          id: 'meq30',
          name: 'Mystical Experience Questionnaire (MEQ-30)',
          description: 'Measures mystical experiences during psychedelic sessions',
          version: '1.0',
          estimatedTime: '10-15 minutes',
          dimensions: ['Mystical', 'Positive Mood', 'Transcendence', 'Ineffability'],
        },
        {
          id: '5d-asc',
          name: '5-Dimensional Altered States of Consciousness (5D-ASC)',
          description: 'Comprehensive measure of altered states of consciousness',
          version: '1.0',
          estimatedTime: '15-20 minutes',
          dimensions: ['Oceanic Boundlessness', 'Anxious Ego Dissolution', 'Visionary Restructuralization', 'Auditory Alterations', 'Reduction of Vigilance'],
        },
        {
          id: 'k10',
          name: 'Kessler Psychological Distress Scale (K-10)',
          description: 'Screening tool for psychological distress',
          version: '1.0',
          estimatedTime: '5-10 minutes',
          dimensions: ['Psychological Distress'],
        },
        {
          id: 'panas',
          name: 'Positive and Negative Affect Schedule (PANAS)',
          description: 'Measures positive and negative emotional states',
          version: '1.0',
          estimatedTime: '5-10 minutes',
          dimensions: ['Positive Affect', 'Negative Affect'],
        },
        {
          id: 'who5',
          name: 'WHO-5 Well-Being Index',
          description: 'Measures subjective well-being',
          version: '1.0',
          estimatedTime: '2-5 minutes',
          dimensions: ['Well-being'],
        },
        {
          id: 'rs14',
          name: 'Resilience Scale (RS-14)',
          description: 'Measures psychological resilience',
          version: '1.0',
          estimatedTime: '5-10 minutes',
          dimensions: ['Resilience'],
        },
        {
          id: 'big-five',
          name: 'Big Five Personality Inventory',
          description: 'Measures five major personality dimensions',
          version: '1.0',
          estimatedTime: '10-15 minutes',
          dimensions: ['Openness', 'Conscientiousness', 'Extraversion', 'Agreeableness', 'Neuroticism'],
        },
        {
          id: 'swbs',
          name: 'Spiritual Well-Being Scale',
          description: 'Measures spiritual well-being and meaning',
          version: '1.0',
          estimatedTime: '5-10 minutes',
          dimensions: ['Existential Well-being', 'Religious Well-being'],
        },
        {
          id: 'sts',
          name: 'Spiritual Transcendence Scale',
          description: 'Measures spiritual transcendence experiences',
          version: '1.0',
          estimatedTime: '5-10 minutes',
          dimensions: ['Prayer Fulfillment', 'Universality', 'Connectedness'],
        },
        {
          id: 'toronto-mindfulness',
          name: 'Toronto Mindfulness Scale',
          description: 'Measures mindfulness during experiences',
          version: '1.0',
          estimatedTime: '5-10 minutes',
          dimensions: ['Curiosity', 'Decentering'],
        },
        {
          id: 'erq',
          name: 'Emotion Regulation Questionnaire',
          description: 'Measures emotion regulation strategies',
          version: '1.0',
          estimatedTime: '5-10 minutes',
          dimensions: ['Cognitive Reappraisal', 'Expressive Suppression'],
        },
        {
          id: 'psychedelic-integration',
          name: 'Psychedelic Integration Scale',
          description: 'Measures integration of psychedelic experiences',
          version: '1.0',
          estimatedTime: '10-15 minutes',
          dimensions: ['Integration', 'Meaning Making', 'Behavioral Change', 'Spiritual Growth'],
        },
      ];

      return assessments;
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch available assessments',
      });
    }
  }),

  // Get assessment metadata and questions
  getMetadata: protectedProcedure
    .input(z.object({
      assessmentId: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Implement dynamic assessment metadata from @sibyl/assessments package
        // For now, return placeholder metadata
        const metadata = {
          id: input.assessmentId,
          name: 'Assessment',
          description: 'Assessment description',
          version: '1.0',
          estimatedTime: '10 minutes',
          instructions: 'Please answer each question honestly based on your experience.',
          questions: [
            {
              id: 'q1',
              text: 'Sample question 1',
              type: 'likert',
              scale: {
                min: 1,
                max: 5,
                labels: {
                  1: 'Strongly Disagree',
                  2: 'Disagree',
                  3: 'Neutral',
                  4: 'Agree',
                  5: 'Strongly Agree'
                }
              }
            },
            {
              id: 'q2',
              text: 'Sample question 2',
              type: 'multiple_choice',
              options: [
                { value: 'a', label: 'Option A' },
                { value: 'b', label: 'Option B' },
                { value: 'c', label: 'Option C' }
              ]
            }
          ],
          dimensions: ['Dimension 1', 'Dimension 2'],
        };

        return metadata;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch assessment metadata',
        });
      }
    }),

  // Submit assessment
  submit: protectedProcedure
    .input(CreateAssessmentSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Implement assessment scoring logic from @sibyl/assessments package
        // For now, return placeholder scores
        const scores = {
          total: 0,
          dimensions: {},
        };

        const assessment = await ctx.db.client
          .from('assessments')
          .insert({
            user_id: ctx.user.id,
            kind: input.kind,
            version: input.version,
            answers: input.answers,
            scores: scores,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (assessment.error) throw assessment.error;

        return assessment.data;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to submit assessment',
        });
      }
    }),

  // Get user's assessment history
  history: protectedProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(50).default(20),
      offset: z.number().int().min(0).default(0),
      kind: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        let query = ctx.db.client
          .from('assessments')
          .select('*')
          .eq('user_id', ctx.user.id)
          .order('created_at', { ascending: false })
          .range(input.offset, input.offset + input.limit - 1);

        if (input.kind) {
          query = query.eq('kind', input.kind);
        }

        const { data, error } = await query;

        if (error) throw error;

        return data || [];
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch assessment history',
        });
      }
    }),

  // Get assessment by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      try {
        const { data, error } = await ctx.db.client
          .from('assessments')
          .select('*')
          .eq('id', input.id)
          .eq('user_id', ctx.user.id)
          .single();

        if (error) throw error;
        if (!data) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Assessment not found',
          });
        }

        return data;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch assessment',
        });
      }
    }),

  // Get assessment insights and trends
  insights: protectedProcedure
    .input(z.object({
      kind: z.string(),
      days: z.number().int().min(30).max(365).default(90),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - input.days);
        
        const { data: assessments } = await ctx.db.client
          .from('assessments')
          .select('*')
          .eq('user_id', ctx.user.id)
          .eq('kind', input.kind)
          .gte('created_at', startDate.toISOString())
          .order('created_at', { ascending: true });

        if (!assessments || assessments.length === 0) {
          return {
            trend: 'stable',
            insights: [],
            recommendations: [],
            totalAssessments: 0,
          };
        }

        // TODO: Implement proper trend analysis based on assessment scores
        const insights = [
          `You've completed ${assessments.length} ${input.kind} assessments in the last ${input.days} days`,
        ];

        const recommendations = [
          'Continue regular assessment to track your progress',
          'Consider discussing results with a mental health professional',
        ];

        return {
          trend: 'stable',
          insights,
          recommendations,
          totalAssessments: assessments.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate assessment insights',
        });
      }
    }),
});
