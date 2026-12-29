import type { ResumeAnalysis, ScoreBreakdown } from './validations.ts';

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_RESUME_EXTENSIONS = ['pdf', 'docx', 'txt'] as const;
export type AllowedResumeExtension = (typeof ALLOWED_RESUME_EXTENSIONS)[number];

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  extension?: AllowedResumeExtension;
}

export function getFileExtension(fileName: string): string {
  const parts = fileName.trim().toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

export function validateResumeFile(fileName: string, sizeBytes: number): FileValidationResult {
  const cleanName = fileName.trim();
  if (!cleanName) {
    return { valid: false, error: 'Please select a resume file.' };
  }
  const ext = getFileExtension(cleanName);
  if (!(ALLOWED_RESUME_EXTENSIONS as readonly string[]).includes(ext)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a PDF, DOCX, or TXT file.',
    };
  }
  if (sizeBytes <= 0) {
    return { valid: false, error: 'The selected file is empty.' };
  }
  if (sizeBytes > MAX_RESUME_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 5 MB size limit. Please upload a smaller file.',
    };
  }
  return { valid: true, extension: ext as AllowedResumeExtension };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function getScoreRating(score: number): {
  label: string;
  tone: 'strong' | 'good' | 'fair' | 'needs-work';
  strokeColor: string;
  textColor: string;
  barColor: string;
} {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  if (clamped >= 85) {
    return {
      label: 'Strong Resume Compatibility',
      tone: 'strong',
      strokeColor: '#4834F5',
      textColor: 'text-[#4834F5]',
      barColor: 'bg-[#4834F5]',
    };
  }
  if (clamped >= 70) {
    return {
      label: 'Good Resume Compatibility',
      tone: 'good',
      strokeColor: '#4834F5',
      textColor: 'text-[#4834F5]',
      barColor: 'bg-[#4834F5]',
    };
  }
  if (clamped >= 50) {
    return {
      label: 'Moderate Compatibility — Needs Tuning',
      tone: 'fair',
      strokeColor: '#D97706',
      textColor: 'text-amber-700',
      barColor: 'bg-amber-500',
    };
  }
  return {
    label: 'Needs Substantial Improvement',
    tone: 'needs-work',
    strokeColor: '#DC2626',
    textColor: 'text-red-700',
    barColor: 'bg-red-500',
  };
}

export interface ComparisonDelta {
  key: keyof ScoreBreakdown | 'atsScore';
  label: string;
  firstScore: number;
  secondScore: number;
  delta: number;
}

export function compareAnalyses(first: ResumeAnalysis, second: ResumeAnalysis): ComparisonDelta[] {
  const rows: Array<{ key: keyof ScoreBreakdown | 'atsScore'; label: string; a: number; b: number }> = [
    { key: 'atsScore', label: 'Overall ATS Score', a: first.atsScore, b: second.atsScore },
    { key: 'formatting', label: 'Formatting', a: first.scoreBreakdown.formatting, b: second.scoreBreakdown.formatting },
    { key: 'skillsRelevance', label: 'Skills Relevance', a: first.scoreBreakdown.skillsRelevance, b: second.scoreBreakdown.skillsRelevance },
    { key: 'experience', label: 'Experience', a: first.scoreBreakdown.experience, b: second.scoreBreakdown.experience },
    { key: 'education', label: 'Education', a: first.scoreBreakdown.education, b: second.scoreBreakdown.education },
    { key: 'keywords', label: 'Keywords', a: first.scoreBreakdown.keywords, b: second.scoreBreakdown.keywords },
    { key: 'readability', label: 'Readability', a: first.scoreBreakdown.readability, b: second.scoreBreakdown.readability },
  ];
  return rows.map((row) => ({
    key: row.key,
    label: row.label,
    firstScore: Math.round(row.a),
    secondScore: Math.round(row.b),
    delta: Math.round(row.b - row.a),
  }));
}

export function computeDashboardStats(scores: number[]): {
  total: number;
  average: number;
  best: number;
} {
  if (scores.length === 0) {
    return { total: 0, average: 0, best: 0 };
  }
  const sum = scores.reduce((acc, s) => acc + s, 0);
  const best = Math.max(...scores);
  return {
    total: scores.length,
    average: Math.round(sum / scores.length),
    best: Math.round(best),
  };
}

export function calculateActionProgress(totalActions: number, completedIds: string[]): number {
  if (totalActions <= 0) return 0;
  const clamped = Math.min(totalActions, Math.max(0, completedIds.length));
  return Math.round((clamped / totalActions) * 100);
}

export function formatShortDate(iso: string | Date): string {
  const d = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function neutralizeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function sortImprovementsByPriority<T extends { priority: 'critical' | 'important' | 'optional' }>(
  items: T[],
): T[] {
  const order: Record<'critical' | 'important' | 'optional', number> = {
    critical: 0,
    important: 1,
    optional: 2,
  };
  return [...items].sort((a, b) => order[a.priority] - order[b.priority]);
}

export function computeFeedbackSummary(ratings: number[]): {
  total: number;
  average: number;
} {
  if (ratings.length === 0) {
    return { total: 0, average: 0 };
  }
  const valid = ratings.filter((r) => Number.isFinite(r) && r >= 1 && r <= 5);
  if (valid.length === 0) {
    return { total: 0, average: 0 };
  }
  const sum = valid.reduce((acc, r) => acc + r, 0);
  return {
    total: valid.length,
    average: Math.round((sum / valid.length) * 10) / 10,
  };
}
