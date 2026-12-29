import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { analyses, feedback, jobMatches, resumes, users } from './schema.ts';
import type { FeedbackCategory, JobMatchResult, ResumeAnalysis } from '../lib/validations.ts';

function wrapDbError(label: string, error: unknown): never {
  console.error(`${label}:`, error);
  throw new Error('Database operation failed. Please try again later.', { cause: error });
}

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const cleanEmail = email.trim() || 'user@example.com';
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing[0]) {
      if (existing[0].email !== cleanEmail) {
        const updated = await db
          .update(users)
          .set({ email: cleanEmail, updatedAt: new Date() })
          .where(eq(users.id, existing[0].id))
          .returning();
        return updated[0];
      }
      return existing[0];
    }
    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: cleanEmail,
        fullName: (displayName ?? '').trim().slice(0, 120),
        targetRole: '',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: cleanEmail, updatedAt: new Date() },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    wrapDbError('Database user upsert failed', error);
  }
}

export async function updateUserProfile(uid: string, fullName: string, targetRole: string) {
  try {
    const updated = await db
      .update(users)
      .set({
        fullName: fullName.trim().slice(0, 120),
        targetRole: targetRole.trim().slice(0, 120),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    wrapDbError('Failed to update profile', error);
  }
}

export async function createResumeRecord(params: {
  userId: number;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  extractedText: string;
}) {
  try {
    const [row] = await db
      .insert(resumes)
      .values({
        userId: params.userId,
        fileName: params.fileName,
        fileType: params.fileType,
        fileSizeBytes: params.fileSizeBytes,
        extractedText: params.extractedText,
      })
      .returning({
        id: resumes.id,
        fileName: resumes.fileName,
        fileType: resumes.fileType,
        fileSizeBytes: resumes.fileSizeBytes,
        latestAtsScore: resumes.latestAtsScore,
        createdAt: resumes.createdAt,
      });
    return row;
  } catch (error) {
    wrapDbError('Failed to create resume record', error);
  }
}

export async function createAnalysisRecord(params: {
  resumeId: number;
  userId: number;
  analysis: ResumeAnalysis;
}) {
  try {
    const roundedScore = Math.max(0, Math.min(100, Math.round(params.analysis.atsScore)));
    const [analysisRow] = await db
      .insert(analyses)
      .values({
        resumeId: params.resumeId,
        userId: params.userId,
        atsScore: roundedScore,
        analysisJson: {
          ...params.analysis,
          atsScore: roundedScore,
        },
        completedActionIds: [],
      })
      .returning();

    await db
      .update(resumes)
      .set({ latestAtsScore: roundedScore })
      .where(and(eq(resumes.id, params.resumeId), eq(resumes.userId, params.userId)));

    return analysisRow;
  } catch (error) {
    wrapDbError('Failed to save analysis record', error);
  }
}

export async function listResumesForUser(userId: number) {
  try {
    return await db
      .select({
        id: resumes.id,
        fileName: resumes.fileName,
        fileType: resumes.fileType,
        fileSizeBytes: resumes.fileSizeBytes,
        latestAtsScore: resumes.latestAtsScore,
        createdAt: resumes.createdAt,
      })
      .from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(desc(resumes.createdAt));
  } catch (error) {
    wrapDbError('Failed to list resumes', error);
  }
}

export async function getResumeByIdForUser(resumeId: number, userId: number) {
  try {
    const rows = await db
      .select()
      .from(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('Failed to fetch resume', error);
  }
}

export async function deleteResumeForUser(resumeId: number, userId: number) {
  try {
    const deleted = await db
      .delete(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
      .returning({ id: resumes.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('Failed to delete resume', error);
  }
}

export async function listAnalysesForUser(userId: number) {
  try {
    return await db
      .select({
        id: analyses.id,
        resumeId: analyses.resumeId,
        fileName: resumes.fileName,
        fileType: resumes.fileType,
        atsScore: analyses.atsScore,
        analysisJson: analyses.analysisJson,
        completedActionIds: analyses.completedActionIds,
        createdAt: analyses.createdAt,
      })
      .from(analyses)
      .innerJoin(resumes, eq(analyses.resumeId, resumes.id))
      .where(eq(analyses.userId, userId))
      .orderBy(desc(analyses.createdAt));
  } catch (error) {
    wrapDbError('Failed to list analyses', error);
  }
}

export async function getAnalysisByIdForUser(analysisId: number, userId: number) {
  try {
    const rows = await db
      .select({
        id: analyses.id,
        resumeId: analyses.resumeId,
        fileName: resumes.fileName,
        fileType: resumes.fileType,
        atsScore: analyses.atsScore,
        analysisJson: analyses.analysisJson,
        completedActionIds: analyses.completedActionIds,
        createdAt: analyses.createdAt,
      })
      .from(analyses)
      .innerJoin(resumes, eq(analyses.resumeId, resumes.id))
      .where(and(eq(analyses.id, analysisId), eq(analyses.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('Failed to fetch analysis', error);
  }
}

export async function updateAnalysisActionsForUser(
  analysisId: number,
  userId: number,
  completedActionIds: string[],
) {
  try {
    const updated = await db
      .update(analyses)
      .set({ completedActionIds })
      .where(and(eq(analyses.id, analysisId), eq(analyses.userId, userId)))
      .returning({
        id: analyses.id,
        completedActionIds: analyses.completedActionIds,
      });
    return updated[0] ?? null;
  } catch (error) {
    wrapDbError('Failed to update action plan progress', error);
  }
}

export async function createJobMatchRecord(params: {
  resumeId: number;
  userId: number;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  matchResult: JobMatchResult;
}) {
  try {
    const roundedScore = Math.max(0, Math.min(100, Math.round(params.matchResult.matchScore)));
    const [row] = await db
      .insert(jobMatches)
      .values({
        resumeId: params.resumeId,
        userId: params.userId,
        jobTitle: params.jobTitle.trim().slice(0, 160),
        companyName: params.companyName.trim().slice(0, 160),
        jobDescription: params.jobDescription,
        matchScore: roundedScore,
        matchResult: {
          ...params.matchResult,
          matchScore: roundedScore,
        },
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('Failed to save job match', error);
  }
}

export async function listJobMatchesForUser(userId: number) {
  try {
    return await db
      .select({
        id: jobMatches.id,
        resumeId: jobMatches.resumeId,
        fileName: resumes.fileName,
        jobTitle: jobMatches.jobTitle,
        companyName: jobMatches.companyName,
        matchScore: jobMatches.matchScore,
        matchResult: jobMatches.matchResult,
        createdAt: jobMatches.createdAt,
      })
      .from(jobMatches)
      .innerJoin(resumes, eq(jobMatches.resumeId, resumes.id))
      .where(eq(jobMatches.userId, userId))
      .orderBy(desc(jobMatches.createdAt));
  } catch (error) {
    wrapDbError('Failed to list job matches', error);
  }
}

export async function deleteJobMatchForUser(matchId: number, userId: number) {
  try {
    const deleted = await db
      .delete(jobMatches)
      .where(and(eq(jobMatches.id, matchId), eq(jobMatches.userId, userId)))
      .returning({ id: jobMatches.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('Failed to delete job match', error);
  }
}

export async function createFeedbackRecord(params: {
  visitorName: string;
  rating: number;
  category: FeedbackCategory;
  message: string;
}) {
  try {
    const [row] = await db
      .insert(feedback)
      .values({
        visitorName: params.visitorName.trim().slice(0, 60),
        rating: Math.max(1, Math.min(5, Math.round(params.rating))),
        category: params.category,
        message: params.message.trim().slice(0, 600),
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('Failed to save feedback', error);
  }
}

export async function listFeedbackRecords(limitCount = 24) {
  try {
    return await db
      .select({
        id: feedback.id,
        visitorName: feedback.visitorName,
        rating: feedback.rating,
        category: feedback.category,
        message: feedback.message,
        createdAt: feedback.createdAt,
      })
      .from(feedback)
      .orderBy(desc(feedback.createdAt))
      .limit(limitCount);
  } catch (error) {
    wrapDbError('Failed to list feedback', error);
  }
}
