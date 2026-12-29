import type { JobMatchResult, ResumeAnalysis } from '../lib/validations.ts';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  targetRole: string;
  createdAt: string;
}

export interface ResumeRecord {
  id: number;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  latestAtsScore: number | null;
  createdAt: string;
}

export interface AnalysisRecord {
  id: number;
  resumeId: number;
  fileName: string;
  fileType: string;
  atsScore: number;
  analysisJson: ResumeAnalysis;
  completedActionIds: string[];
  createdAt: string;
}

export interface JobMatchRecord {
  id: number;
  resumeId: number;
  fileName: string;
  jobTitle: string;
  companyName: string;
  matchScore: number;
  matchResult: JobMatchResult;
  createdAt: string;
}

export interface DashboardStats {
  total: number;
  average: number;
  best: number;
  resumeCount: number;
  matchCount: number;
}

export type AppRoute =
  | 'landing'
  | 'login'
  | 'signup'
  | 'sample'
  | 'dashboard';

export type DashboardSection =
  | 'overview'
  | 'analyze'
  | 'resumes'
  | 'job-match'
  | 'history'
  | 'settings'
  | 'report';

export interface FeedbackRecord {
  id: number;
  visitorName: string;
  rating: number;
  category: 'overall' | 'design' | 'features' | 'speed';
  message: string;
  createdAt: string;
}

export interface FeedbackSummary {
  total: number;
  average: number;
}
