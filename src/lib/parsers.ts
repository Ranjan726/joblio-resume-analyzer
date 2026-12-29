import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import { getFileExtension } from './resumeUtils.ts';

export async function extractResumeText(buffer: Buffer, fileName: string): Promise<string> {
  const ext = getFileExtension(fileName);

  if (ext === 'pdf') {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return normalizeExtractedText(result.text ?? '');
    } finally {
      await parser.destroy().catch(() => undefined);
    }
  }

  if (ext === 'docx') {
    const result = await mammoth.extractRawText({ buffer });
    return normalizeExtractedText(result.value ?? '');
  }

  if (ext === 'txt') {
    return normalizeExtractedText(buffer.toString('utf8'));
  }

  throw new Error('Unsupported file format. Please upload a PDF, DOCX, or TXT file.');
}

function normalizeExtractedText(raw: string): string {
  const cleaned = raw
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (cleaned.length < 40) {
    throw new Error(
      'We could not extract enough readable text from this file. Make sure it is not a scanned image-only PDF.',
    );
  }

  return cleaned.slice(0, 60000);
}
