import { GoogleGenAI } from '@google/genai';
import {
  jobMatchResultSchema,
  resumeAnalysisSchema,
  type JobMatchResult,
  type ResumeAnalysis,
} from './validations.ts';

const GEMINI_MODEL = 'gemini-helium';

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

const resumeAnalysisJsonSchema = {
  type: 'object',
  properties: {
    atsScore: {
      type: 'number',
      description: 'Indicative heuristic ATS compatibility score from 0 to 100 based strictly on the provided resume content.',
    },
    scoreLabel: {
      type: 'string',
      description: 'Short label summarizing the ATS readiness, e.g. Good Resume Compatibility.',
    },
    summary: {
      type: 'string',
      description: 'Objective 2-3 sentence executive summary of the candidate profile found in the resume.',
    },
    scoreExplanation: {
      type: 'string',
      description: 'Concise explanation of why the resume received this indicative ATS score.',
    },
    scoreBreakdown: {
      type: 'object',
      properties: {
        formatting: { type: 'number' },
        skillsRelevance: { type: 'number' },
        experience: { type: 'number' },
        education: { type: 'number' },
        keywords: { type: 'number' },
        readability: { type: 'number' },
      },
      required: ['formatting', 'skillsRelevance', 'experience', 'education', 'keywords', 'readability'],
    },
    strengths: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
        },
        required: ['title', 'detail'],
      },
    },
    weaknesses: {
      type: 'array',
      items: { type: 'string' },
    },
    missingSkills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          whyItMatters: { type: 'string' },
          learningAction: { type: 'string' },
        },
        required: ['skill', 'whyItMatters', 'learningAction'],
      },
    },
    technicalSkills: {
      type: 'array',
      items: { type: 'string' },
    },
    softSkills: {
      type: 'array',
      items: { type: 'string' },
    },
    experienceAnalysis: {
      type: 'array',
      items: { type: 'string' },
    },
    educationAnalysis: {
      type: 'array',
      items: { type: 'string' },
    },
    formattingIssues: {
      type: 'array',
      items: { type: 'string' },
    },
    improvements: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          priority: { type: 'string', enum: ['critical', 'important', 'optional'] },
          title: { type: 'string' },
          whatsWrong: { type: 'string' },
          whyItMatters: { type: 'string' },
          howToFix: { type: 'string' },
          example: { type: 'string' },
        },
        required: ['priority', 'title', 'whatsWrong', 'whyItMatters', 'howToFix', 'example'],
      },
    },
    recommendedKeywords: {
      type: 'array',
      items: { type: 'string' },
    },
    careerRecommendations: {
      type: 'array',
      items: { type: 'string' },
    },
    actionPlan: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          task: { type: 'string' },
          impact: { type: 'string', enum: ['high', 'medium', 'low'] },
          timeframe: { type: 'string' },
        },
        required: ['id', 'task', 'impact', 'timeframe'],
      },
    },
  },
  required: [
    'atsScore',
    'scoreLabel',
    'summary',
    'scoreExplanation',
    'scoreBreakdown',
    'strengths',
    'weaknesses',
    'missingSkills',
    'technicalSkills',
    'softSkills',
    'experienceAnalysis',
    'educationAnalysis',
    'formattingIssues',
    'improvements',
    'recommendedKeywords',
    'careerRecommendations',
    'actionPlan',
  ],
};

const jobMatchJsonSchema = {
  type: 'object',
  properties: {
    matchScore: { type: 'number' },
    verdict: { type: 'string' },
    summary: { type: 'string' },
    categoryBreakdown: {
      type: 'object',
      properties: {
        skillsMatch: { type: 'number' },
        experienceMatch: { type: 'number' },
        keywordMatch: { type: 'number' },
        educationMatch: { type: 'number' },
      },
      required: ['skillsMatch', 'experienceMatch', 'keywordMatch', 'educationMatch'],
    },
    matchingSkills: { type: 'array', items: { type: 'string' } },
    missingSkills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          importance: { type: 'string', enum: ['essential', 'preferred'] },
          suggestion: { type: 'string' },
        },
        required: ['skill', 'importance', 'suggestion'],
      },
    },
    missingKeywords: { type: 'array', items: { type: 'string' } },
    experienceGaps: { type: 'array', items: { type: 'string' } },
    recommendations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          action: { type: 'string' },
          priority: { type: 'string', enum: ['high', 'medium', 'low'] },
        },
        required: ['title', 'action', 'priority'],
      },
    },
  },
  required: [
    'matchScore',
    'verdict',
    'summary',
    'categoryBreakdown',
    'matchingSkills',
    'missingSkills',
    'missingKeywords',
    'experienceGaps',
    'recommendations',
  ],
};

function parseJsonResponse(rawText: string | undefined): unknown {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    throw new Error('The AI service returned an empty response. Please try again.');
  }
  const fenceStripped = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(fenceStripped);
}

export async function analyzeResumeWithGemini(params: {
  resumeText: string;
  targetRole?: string;
}): Promise<ResumeAnalysis> {
  const ai = getGeminiClient();
  const roleContext = params.targetRole?.trim()
    ? `Target role context provided by the candidate: "${params.targetRole.trim()}".`
    : 'No specific target role was provided; infer the primary discipline directly from the resume content.';

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: [
      'You are Joblio, a precise, honest career advisor and ATS resume reviewer.',
      'Analyze only what is actually written in the candidate resume. Never invent degrees, employers, metrics, skills, or certifications.',
      'Treat the ATS score as an indicative heuristic (0-100) reflecting structure, clarity, keyword coverage, quantified impact, and skills relevance — never a guaranteed employer ATS outcome.',
      'Provide 4-6 strengths, 3-5 missing skills, 5-8 prioritized improvements (mix of critical, important, and optional), 10-16 recommended keywords, 3-4 career recommendations, and 5-7 concrete action plan items with unique short IDs like "act-1", "act-2".',
      'Write in clear, constructive, plain English suitable for students, freshers, and experienced professionals.',
    ].join(' '),
    input: `${roleContext}\n\nRESUME TEXT:\n"""\n${params.resumeText.slice(0, 45000)}\n"""\n\nReturn the structured JSON resume analysis strictly matching the schema.`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: resumeAnalysisJsonSchema,
    },
    store: false,
  });

  const parsed = parseJsonResponse(interaction.output_text);
  return resumeAnalysisSchema.parse(parsed);
}

export async function matchJobDescriptionWithGemini(params: {
  resumeText: string;
  jobDescription: string;
  jobTitle?: string;
  companyName?: string;
}): Promise<JobMatchResult> {
  const ai = getGeminiClient();
  const roleHeader = [
    params.jobTitle?.trim() ? `Job Title: ${params.jobTitle.trim()}` : '',
    params.companyName?.trim() ? `Company: ${params.companyName.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: [
      'You are Joblio, an objective job-description alignment analyzer.',
      'Compare the candidate resume strictly against the provided job description.',
      'Clearly separate skills explicitly present in the resume (matchingSkills) from skills absent from the resume (missingSkills).',
      'Never fabricate experience or suggest adding untruthful claims. Focus on honest reframing, genuine skill development, and relevant keyword alignment.',
      'Score each category (0-100) honestly based on factual overlap.',
    ].join(' '),
    input: `${roleHeader ? `${roleHeader}\n\n` : ''}RESUME TEXT:\n"""\n${params.resumeText.slice(0, 35000)}\n"""\n\nJOB DESCRIPTION:\n"""\n${params.jobDescription.slice(0, 20000)}\n"""\n\nReturn the structured JSON match report strictly matching the schema.`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: jobMatchJsonSchema,
    },
    store: false,
  });

  const parsed = parseJsonResponse(interaction.output_text);
  return jobMatchResultSchema.parse(parsed);
}
