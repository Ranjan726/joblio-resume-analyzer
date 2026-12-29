import 'dotenv/config';
import path from 'path';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { ZodError } from 'zod';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createAnalysisRecord,
  createFeedbackRecord,
  createJobMatchRecord,
  createResumeRecord,
  deleteJobMatchForUser,
  deleteResumeForUser,
  getAnalysisByIdForUser,
  getOrCreateUser,
  getResumeByIdForUser,
  listAnalysesForUser,
  listFeedbackRecords,
  listJobMatchesForUser,
  listResumesForUser,
  updateAnalysisActionsForUser,
  updateUserProfile,
} from './src/db/queries.ts';
import { extractResumeText } from './src/lib/parsers.ts';
import { analyzeResumeWithGemini, matchJobDescriptionWithGemini } from './src/lib/gemini.ts';
import {
  MAX_RESUME_BYTES,
  computeDashboardStats,
  computeFeedbackSummary,
  validateResumeFile,
} from './src/lib/resumeUtils.ts';
import {
  createFeedbackSchema,
  jobMatchRequestSchema,
  updateActionPlanSchema,
  updateProfileSchema,
} from './src/lib/validations.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1,
  },
});

function parsePositiveId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function formatErrorStatus(error: unknown): { status: number; message: string } {
  if (error instanceof ZodError) {
    return {
      status: 400,
      message: error.issues[0]?.message || 'Invalid input data.',
    };
  }
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return { status: 400, message: 'File exceeds the 5 MB size limit.' };
    }
    return { status: 400, message: 'File upload failed. Please check the file and retry.' };
  }
  const msg = error instanceof Error ? error.message : 'An unexpected error occurred.';
  if (msg.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'The AI analysis service is temporarily unavailable. Check server configuration.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Analysis quota reached. Please wait a moment and try again.',
    };
  }
  if (
    msg.includes('Unsupported file format') ||
    msg.includes('could not extract enough readable text') ||
    msg.includes('Please select') ||
    msg.includes('empty') ||
    msg.includes('size limit')
  ) {
    return { status: 400, message: msg };
  }
  return { status: 500, message: msg };
}

async function resolveDbUser(req: AuthRequest) {
  const uid = req.user!.uid;
  const email = req.user!.email ?? '';
  const name = typeof req.user!.name === 'string' ? req.user!.name : '';
  return getOrCreateUser(uid, email, name);
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get('/api/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveDbUser(req);
    res.json({ profile });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = updateProfileSchema.parse(req.body);
    await resolveDbUser(req);
    const updated = await updateUserProfile(req.user!.uid, parsed.fullName, parsed.targetRole);
    res.json({ profile: updated });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/dashboard', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveDbUser(req);
    const [resumeList, analysisList, matchList] = await Promise.all([
      listResumesForUser(profile.id),
      listAnalysesForUser(profile.id),
      listJobMatchesForUser(profile.id),
    ]);
    const stats = computeDashboardStats(analysisList.map((a) => a.atsScore));
    res.json({
      profile,
      stats: {
        ...stats,
        resumeCount: resumeList.length,
        matchCount: matchList.length,
      },
      resumes: resumeList,
      analyses: analysisList,
      jobMatches: matchList,
    });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/resumes', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveDbUser(req);
    const rows = await listResumesForUser(profile.id);
    res.json({ resumes: rows });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post(
  '/api/resumes/analyze',
  requireAuth,
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err) {
        const formatted = formatErrorStatus(err);
        res.status(formatted.status).json({ error: formatted.message });
        return;
      }
      next();
    });
  },
  async (req: AuthRequest, res: Response) => {
    try {
      const profile = await resolveDbUser(req);
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please upload a PDF, DOCX, or TXT resume file.' });
        return;
      }

      const originalName = path.basename(file.originalname || 'resume.pdf').slice(0, 180);
      const validation = validateResumeFile(originalName, file.size);
      if (!validation.valid || !validation.extension) {
        res.status(400).json({ error: validation.error || 'Invalid file upload.' });
        return;
      }

      const targetRole =
        typeof req.body?.targetRole === 'string' ? req.body.targetRole.trim().slice(0, 120) : '';

      const extractedText = await extractResumeText(file.buffer, originalName);
      const aiResult = await analyzeResumeWithGemini({
        resumeText: extractedText,
        targetRole: targetRole || profile.targetRole || undefined,
      });

      const resume = await createResumeRecord({
        userId: profile.id,
        fileName: originalName,
        fileType: validation.extension,
        fileSizeBytes: file.size,
        extractedText,
      });

      const analysis = await createAnalysisRecord({
        resumeId: resume.id,
        userId: profile.id,
        analysis: aiResult,
      });

      res.status(201).json({
        resume: {
          ...resume,
          latestAtsScore: analysis.atsScore,
        },
        analysis: {
          id: analysis.id,
          resumeId: analysis.resumeId,
          fileName: resume.fileName,
          fileType: resume.fileType,
          atsScore: analysis.atsScore,
          analysisJson: analysis.analysisJson,
          completedActionIds: analysis.completedActionIds,
          createdAt: analysis.createdAt,
        },
      });
    } catch (error) {
      console.error('Resume analysis failed:', error);
      const formatted = formatErrorStatus(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  },
);

app.post('/api/resumes/:id/reanalyze', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const resumeId = parsePositiveId(String(req.params.id ?? ''));
    if (!resumeId) {
      res.status(400).json({ error: 'Invalid resume identifier.' });
      return;
    }

    const profile = await resolveDbUser(req);
    const resume = await getResumeByIdForUser(resumeId, profile.id);
    if (!resume) {
      res.status(404).json({ error: 'Resume not found.' });
      return;
    }

    const targetRole =
      typeof req.body?.targetRole === 'string'
        ? req.body.targetRole.trim().slice(0, 120)
        : profile.targetRole || undefined;

    const aiResult = await analyzeResumeWithGemini({
      resumeText: resume.extractedText,
      targetRole,
    });

    const analysis = await createAnalysisRecord({
      resumeId: resume.id,
      userId: profile.id,
      analysis: aiResult,
    });

    res.status(201).json({
      analysis: {
        id: analysis.id,
        resumeId: analysis.resumeId,
        fileName: resume.fileName,
        fileType: resume.fileType,
        atsScore: analysis.atsScore,
        analysisJson: analysis.analysisJson,
        completedActionIds: analysis.completedActionIds,
        createdAt: analysis.createdAt,
      },
    });
  } catch (error) {
    console.error('Re-analysis failed:', error);
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.delete('/api/resumes/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const resumeId = parsePositiveId(String(req.params.id ?? ''));
    if (!resumeId) {
      res.status(400).json({ error: 'Invalid resume identifier.' });
      return;
    }
    const profile = await resolveDbUser(req);
    const deleted = await deleteResumeForUser(resumeId, profile.id);
    if (!deleted) {
      res.status(404).json({ error: 'Resume not found.' });
      return;
    }
    res.json({ deleted: true, id: resumeId });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/analyses', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveDbUser(req);
    const rows = await listAnalysesForUser(profile.id);
    res.json({ analyses: rows });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/analyses/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const analysisId = parsePositiveId(String(req.params.id ?? ''));
    if (!analysisId) {
      res.status(400).json({ error: 'Invalid analysis identifier.' });
      return;
    }
    const profile = await resolveDbUser(req);
    const row = await getAnalysisByIdForUser(analysisId, profile.id);
    if (!row) {
      res.status(404).json({ error: 'Analysis report not found.' });
      return;
    }
    res.json({ analysis: row });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.patch('/api/analyses/:id/actions', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const analysisId = parsePositiveId(String(req.params.id ?? ''));
    if (!analysisId) {
      res.status(400).json({ error: 'Invalid analysis identifier.' });
      return;
    }
    const parsed = updateActionPlanSchema.parse(req.body);
    const profile = await resolveDbUser(req);
    const updated = await updateAnalysisActionsForUser(
      analysisId,
      profile.id,
      parsed.completedActionIds,
    );
    if (!updated) {
      res.status(404).json({ error: 'Analysis report not found.' });
      return;
    }
    res.json({ analysis: updated });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/job-match', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = jobMatchRequestSchema.parse(req.body);
    const profile = await resolveDbUser(req);
    const resume = await getResumeByIdForUser(parsed.resumeId, profile.id);
    if (!resume) {
      res.status(404).json({ error: 'Selected resume not found.' });
      return;
    }

    const matchResult = await matchJobDescriptionWithGemini({
      resumeText: resume.extractedText,
      jobDescription: parsed.jobDescription,
      jobTitle: parsed.jobTitle,
      companyName: parsed.companyName,
    });

    const saved = await createJobMatchRecord({
      resumeId: resume.id,
      userId: profile.id,
      jobTitle: parsed.jobTitle,
      companyName: parsed.companyName,
      jobDescription: parsed.jobDescription,
      matchResult,
    });

    res.status(201).json({
      jobMatch: {
        id: saved.id,
        resumeId: saved.resumeId,
        fileName: resume.fileName,
        jobTitle: saved.jobTitle,
        companyName: saved.companyName,
        matchScore: saved.matchScore,
        matchResult: saved.matchResult,
        createdAt: saved.createdAt,
      },
    });
  } catch (error) {
    console.error('Job description match failed:', error);
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/job-matches', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveDbUser(req);
    const rows = await listJobMatchesForUser(profile.id);
    res.json({ jobMatches: rows });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.delete('/api/job-matches/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const matchId = parsePositiveId(String(req.params.id ?? ''));
    if (!matchId) {
      res.status(400).json({ error: 'Invalid job match identifier.' });
      return;
    }
    const profile = await resolveDbUser(req);
    const deleted = await deleteJobMatchForUser(matchId, profile.id);
    if (!deleted) {
      res.status(404).json({ error: 'Job match report not found.' });
      return;
    }
    res.json({ deleted: true, id: matchId });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

const feedbackCooldown = new Map<string, number>();

app.get('/api/feedback', async (_req: Request, res: Response) => {
  try {
    const items = await listFeedbackRecords(24);
    const summary = computeFeedbackSummary(items.map((item) => item.rating));
    res.json({ items, summary });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/feedback', async (req: Request, res: Response) => {
  try {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const lastSent = feedbackCooldown.get(clientIp) ?? 0;
    const now = Date.now();
    if (now - lastSent < 10_000) {
      res.status(429).json({
        error: 'Please wait a few seconds before sending another feedback note.',
      });
      return;
    }

    const parsed = createFeedbackSchema.parse(req.body);
    const created = await createFeedbackRecord({
      visitorName: parsed.visitorName,
      rating: parsed.rating,
      category: parsed.category,
      message: parsed.message,
    });
    feedbackCooldown.set(clientIp, now);
    if (feedbackCooldown.size > 500) {
      const firstKey = feedbackCooldown.keys().next().value;
      if (firstKey) feedbackCooldown.delete(firstKey);
    }

    const items = await listFeedbackRecords(24);
    const summary = computeFeedbackSummary(items.map((item) => item.rating));
    res.status(201).json({ item: created, items, summary });
  } catch (error) {
    const formatted = formatErrorStatus(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Joblio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
