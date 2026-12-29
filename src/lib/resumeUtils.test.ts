import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateActionProgress,
  compareAnalyses,
  computeDashboardStats,
  computeFeedbackSummary,
  formatFileSize,
  getScoreRating,
  neutralizeCsvCell,
  sortImprovementsByPriority,
  validateResumeFile,
} from './resumeUtils.ts';
import type { ResumeAnalysis } from './validations.ts';

test('validateResumeFile accepts valid PDF, DOCX, and TXT within size cap', () => {
  assert.deepEqual(validateResumeFile('resume.pdf', 120_000), { valid: true, extension: 'pdf' });
  assert.deepEqual(validateResumeFile('CV_2026.DOCX', 450_000), { valid: true, extension: 'docx' });
  assert.deepEqual(validateResumeFile('plain.txt', 2_000), { valid: true, extension: 'txt' });
});

test('validateResumeFile rejects unsupported extensions, empty files, and oversized files', () => {
  assert.equal(validateResumeFile('photo.png', 50_000).valid, false);
  assert.equal(validateResumeFile('resume.pdf', 0).valid, false);
  assert.equal(validateResumeFile('resume.pdf', 6 * 1024 * 1024).valid, false);
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(1.5 * 1024 * 1024), '1.50 MB');
});

test('getScoreRating maps score bands accurately and clamps extremes', () => {
  assert.equal(getScoreRating(120).tone, 'strong');
  assert.equal(getScoreRating(75).tone, 'good');
  assert.equal(getScoreRating(55).tone, 'fair');
  assert.equal(getScoreRating(-10).tone, 'needs-work');
});

test('computeDashboardStats returns zeroed stats for empty list and accurate averages otherwise', () => {
  assert.deepEqual(computeDashboardStats([]), { total: 0, average: 0, best: 0 });
  assert.deepEqual(computeDashboardStats([70, 84, 92]), { total: 3, average: 82, best: 92 });
});

test('calculateActionProgress handles empty and clamped completion counts', () => {
  assert.equal(calculateActionProgress(0, []), 0);
  assert.equal(calculateActionProgress(4, ['a', 'b']), 50);
  assert.equal(calculateActionProgress(2, ['a', 'b', 'c']), 100);
});

test('compareAnalyses computes per-category deltas correctly', () => {
  const base: ResumeAnalysis = {
    atsScore: 70,
    scoreLabel: 'Good',
    summary: 'Summary A',
    scoreExplanation: 'Explanation A',
    scoreBreakdown: {
      formatting: 75,
      skillsRelevance: 70,
      experience: 65,
      education: 80,
      keywords: 60,
      readability: 78,
    },
    strengths: [],
    weaknesses: [],
    missingSkills: [],
    technicalSkills: [],
    softSkills: [],
    experienceAnalysis: [],
    educationAnalysis: [],
    formattingIssues: [],
    improvements: [],
    recommendedKeywords: [],
    careerRecommendations: [],
    actionPlan: [],
  };

  const improved: ResumeAnalysis = {
    ...base,
    atsScore: 86,
    scoreBreakdown: {
      formatting: 88,
      skillsRelevance: 82,
      experience: 79,
      education: 80,
      keywords: 84,
      readability: 90,
    },
  };

  const deltas = compareAnalyses(base, improved);
  const overall = deltas.find((d) => d.key === 'atsScore');
  const edu = deltas.find((d) => d.key === 'education');
  assert.equal(overall?.delta, 16);
  assert.equal(edu?.delta, 0);
});

test('neutralizeCsvCell prefixes formula-injection characters safely', () => {
  assert.equal(neutralizeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(neutralizeCsvCell('hello "world"'), `"hello ""world"""`);
});

test('sortImprovementsByPriority orders critical before important before optional', () => {
  const sorted = sortImprovementsByPriority([
    { priority: 'optional' as const, title: 'C' },
    { priority: 'critical' as const, title: 'A' },
    { priority: 'important' as const, title: 'B' },
  ]);
  assert.deepEqual(
    sorted.map((item) => item.title),
    ['A', 'B', 'C'],
  );
});

test('computeFeedbackSummary computes average rounded to one decimal and ignores invalid ratings', () => {
  assert.deepEqual(computeFeedbackSummary([]), { total: 0, average: 0 });
  assert.deepEqual(computeFeedbackSummary([5, 4, 5]), { total: 3, average: 4.7 });
  assert.deepEqual(computeFeedbackSummary([0, 6, 4]), { total: 1, average: 4 });
});
