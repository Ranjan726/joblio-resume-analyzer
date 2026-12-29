import { z } from 'zod';

export const scoreBreakdownSchema = z.object({
  formatting: z.number().min(0).max(100),
  skillsRelevance: z.number().min(0).max(100),
  experience: z.number().min(0).max(100),
  education: z.number().min(0).max(100),
  keywords: z.number().min(0).max(100),
  readability: z.number().min(0).max(100),
});

export const missingSkillItemSchema = z.object({
  skill: z.string().min(1),
  whyItMatters: z.string().min(1),
  learningAction: z.string().min(1),
});

export const improvementItemSchema = z.object({
  priority: z.enum(['critical', 'important', 'optional']),
  title: z.string().min(1),
  whatsWrong: z.string().min(1),
  whyItMatters: z.string().min(1),
  howToFix: z.string().min(1),
  example: z.string().optional().default(''),
});

export const actionPlanItemSchema = z.object({
  id: z.string().min(1),
  task: z.string().min(1),
  impact: z.enum(['high', 'medium', 'low']),
  timeframe: z.string().min(1),
});

export const resumeAnalysisSchema = z.object({
  atsScore: z.number().min(0).max(100),
  scoreLabel: z.string().min(1),
  summary: z.string().min(1),
  scoreExplanation: z.string().min(1),
  scoreBreakdown: scoreBreakdownSchema,
  strengths: z.array(
    z.object({
      title: z.string().min(1),
      detail: z.string().min(1),
    }),
  ),
  weaknesses: z.array(z.string().min(1)),
  missingSkills: z.array(missingSkillItemSchema),
  technicalSkills: z.array(z.string().min(1)),
  softSkills: z.array(z.string().min(1)),
  experienceAnalysis: z.array(z.string().min(1)),
  educationAnalysis: z.array(z.string().min(1)),
  formattingIssues: z.array(z.string().min(1)),
  improvements: z.array(improvementItemSchema),
  recommendedKeywords: z.array(z.string().min(1)),
  careerRecommendations: z.array(z.string().min(1)),
  actionPlan: z.array(actionPlanItemSchema),
});

export const jobMatchResultSchema = z.object({
  matchScore: z.number().min(0).max(100),
  verdict: z.string().min(1),
  summary: z.string().min(1),
  categoryBreakdown: z.object({
    skillsMatch: z.number().min(0).max(100),
    experienceMatch: z.number().min(0).max(100),
    keywordMatch: z.number().min(0).max(100),
    educationMatch: z.number().min(0).max(100),
  }),
  matchingSkills: z.array(z.string().min(1)),
  missingSkills: z.array(
    z.object({
      skill: z.string().min(1),
      importance: z.enum(['essential', 'preferred']),
      suggestion: z.string().min(1),
    }),
  ),
  missingKeywords: z.array(z.string().min(1)),
  experienceGaps: z.array(z.string().min(1)),
  recommendations: z.array(
    z.object({
      title: z.string().min(1),
      action: z.string().min(1),
      priority: z.enum(['high', 'medium', 'low']),
    }),
  ),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(1, 'Name is required').max(120),
  targetRole: z.string().trim().max(120).optional().default(''),
});

export const updateActionPlanSchema = z.object({
  completedActionIds: z.array(z.string().min(1).max(100)).max(50),
});

export const jobMatchRequestSchema = z.object({
  resumeId: z.number().int().positive(),
  jobTitle: z.string().trim().max(160).optional().default(''),
  companyName: z.string().trim().max(160).optional().default(''),
  jobDescription: z
    .string()
    .trim()
    .min(50, 'Please paste at least 50 characters of the job description.')
    .max(25000, 'Job description is too long (maximum 25,000 characters).'),
});

export const feedbackCategorySchema = z.enum(['overall', 'design', 'features', 'speed']);

export const createFeedbackSchema = z.object({
  visitorName: z.string().trim().max(60).optional().default(''),
  rating: z.number().int().min(1, 'Please select a star rating.').max(5),
  category: feedbackCategorySchema.optional().default('overall'),
  message: z
    .string()
    .trim()
    .min(5, 'Please share a quick thought (at least 5 characters).')
    .max(600, 'Feedback must be 600 characters or fewer.'),
});

export type ScoreBreakdown = z.infer<typeof scoreBreakdownSchema>;
export type MissingSkillItem = z.infer<typeof missingSkillItemSchema>;
export type ImprovementItem = z.infer<typeof improvementItemSchema>;
export type ActionPlanItem = z.infer<typeof actionPlanItemSchema>;
export type ResumeAnalysis = z.infer<typeof resumeAnalysisSchema>;
export type JobMatchResult = z.infer<typeof jobMatchResultSchema>;
export type FeedbackCategory = z.infer<typeof feedbackCategorySchema>;
