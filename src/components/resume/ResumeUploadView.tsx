import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import {
  AlertCircle,
  FileText,
  Loader2,
  Lock,
  Replace,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { formatFileSize, validateResumeFile } from '../../lib/resumeUtils.ts';
import type { AnalysisRecord, ResumeRecord } from '../../types/index.ts';

interface ResumeUploadViewProps {
  defaultTargetRole?: string;
  onAnalyzed: (resume: ResumeRecord, analysis: AnalysisRecord) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

const ANALYSIS_STAGES = [
  'Uploading file securely...',
  'Extracting resume text & layout...',
  'Running structured AI ATS review...',
  'Validating report & saving history...',
];

export function ResumeUploadView({
  defaultTargetRole = '',
  onAnalyzed,
  onToast,
}: ResumeUploadViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState(defaultTargetRole);
  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);

  const acceptFile = (file: File | null | undefined) => {
    setFileError(null);
    if (!file) return;
    const validation = validateResumeFile(file.name, file.size);
    if (!validation.valid) {
      setFileError(validation.error ?? 'Invalid file selected.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    acceptFile(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    acceptFile(file);
    event.target.value = '';
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setFileError('Please choose a PDF, DOCX, or TXT resume file before analyzing.');
      return;
    }
    setFileError(null);
    setUploading(true);
    setStageIndex(0);

    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev < ANALYSIS_STAGES.length - 1 ? prev + 1 : prev));
    }, 2400);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (targetRole.trim()) {
        formData.append('targetRole', targetRole.trim());
      }

      const res = await authFetch('/api/resumes/analyze', {
        method: 'POST',
        body: formData,
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not analyze resume. Please try again.');
      }

      onToast('success', `Analysis complete for ${payload.resume.fileName}.`);
      setSelectedFile(null);
      onAnalyzed(payload.resume, payload.analysis);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Analysis failed. Please try again.';
      setFileError(message);
      onToast('error', message);
    } finally {
      window.clearInterval(timer);
      setUploading(false);
      setStageIndex(0);
    }
  };

  return (
    <div className="max-w-3xl space-y-5 animate-panel">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[#14122D]">Analyze a resume</h2>
        <p className="text-sm text-[#4E4C6A]">
          Upload your latest resume to receive a structured ATS compatibility score, skill gap breakdown, and prioritized improvement checklist.
        </p>
      </div>

      <div className="rounded-[28px] bg-white p-7 sm:p-8 space-y-6">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          onChange={handleFileChange}
          className="sr-only"
          id="resume-file-input"
        />

        {/* Drag and Drop Area */}
        {!selectedFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`rounded-[22px] border-2 border-dashed px-6 py-12 text-center transition-colors ${
              dragActive
                ? 'border-[#4834F5] bg-[#C9C5FA]/35'
                : 'border-[#C9C5FA] bg-[#EEF0FC]/60 hover:border-[#4834F5] hover:bg-[#EEF0FC]'
            }`}
          >
            <div className="mx-auto w-14 h-14 rounded-[18px] bg-white flex items-center justify-center mb-4">
              <UploadCloud className="w-6 h-6 text-[#4834F5]" />
            </div>
            <p className="text-base font-extrabold text-[#14122D]">
              Drag and drop your resume here
            </p>
            <p className="text-sm text-[#6E6C8A] mt-1">
              Supports PDF, DOCX, and TXT files up to 5 MB
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="btn-press inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors"
              >
                Choose file
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-[20px] bg-[#EEF0FC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-[14px] bg-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-[#4834F5]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#14122D] truncate">{selectedFile.name}</p>
                <p className="text-xs text-[#6E6C8A] mt-0.5 tabular-nums">
                  {formatFileSize(selectedFile.size)} · Ready to analyze
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#14122D] bg-white rounded-full hover:bg-[#C9C5FA] disabled:opacity-50"
              >
                <Replace className="w-3.5 h-3.5" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setSelectedFile(null);
                  setFileError(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-red-700 bg-white rounded-full hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        )}

        {/* Target Role (Optional) */}
        <div className="space-y-1.5">
          <label htmlFor="target-role-input" className="block text-xs font-bold text-[#4E4C6A]">
            Target role <span className="font-normal text-[#6E6C8A]">(optional)</span>
          </label>
          <input
            id="target-role-input"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            maxLength={120}
            disabled={uploading}
            placeholder="e.g. Frontend Software Engineer, Product Analyst, Data Scientist"
            className="w-full rounded-[14px] bg-[#EEF0FC] px-4 py-3 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30 disabled:opacity-60"
          />
          <p className="text-xs text-[#6E6C8A]">
            Helps tailor keyword and skill-gap suggestions to the roles you are targeting.
          </p>
        </div>

        {/* Validation / Server Error */}
        {fileError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[14px] bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
            <span>{fileError}</span>
          </div>
        )}

        {/* Progress Indicator while running */}
        {uploading && (
          <div className="rounded-[18px] bg-[#C9C5FA]/45 p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#14122D]">
              <Loader2 className="w-4 h-4 animate-spin text-[#4834F5] shrink-0" />
              <span>{ANALYSIS_STAGES[stageIndex]}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-[#4834F5] transition-all duration-700 ease-out"
                style={{ width: `${((stageIndex + 1) / ANALYSIS_STAGES.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E4E5F5]">
          <div className="flex items-center gap-2 text-xs text-[#6E6C8A]">
            <Lock className="w-3.5 h-3.5 shrink-0 text-[#4834F5]" />
            <span>Your resume is securely stored and only used to generate your analysis.</span>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!selectedFile || uploading}
            className="btn-press inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <span>Analyze resume</span>
            )}
          </button>
        </div>
      </div>

      {/* Dark anchor strip echoing "Your file" bento block */}
      <div className="rounded-[24px] bg-[#14122D] text-white px-7 py-6 space-y-1">
        <p className="text-sm font-extrabold">Your file</p>
        <p className="text-xs text-white/75">
          PDF, DOCX or TXT up to 5 MB. Indicative heuristic scoring — never fabricates experience.
        </p>
      </div>
    </div>
  );
}
