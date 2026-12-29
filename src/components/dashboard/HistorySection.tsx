import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { AnalysisRecord, JobMatchRecord } from '../../types/index.ts';
import { formatShortDate, neutralizeCsvCell } from '../../lib/resumeUtils.ts';

interface HistorySectionProps {
  analyses: AnalysisRecord[];
  jobMatches: JobMatchRecord[];
  searchQuery: string;
  onViewReport: (analysis: AnalysisRecord) => void;
  onOpenJobMatch: () => void;
}

type HistoryFilter = 'all' | 'analysis' | 'match';

export function HistorySection({
  analyses,
  jobMatches,
  searchQuery,
  onViewReport,
  onOpenJobMatch,
}: HistorySectionProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const rows = useMemo(() => {
    const items = [
      ...analyses.map((a) => ({
        key: `a-${a.id}`,
        type: 'analysis' as const,
        title: a.fileName,
        subtitle: a.analysisJson.scoreLabel,
        score: a.atsScore,
        scoreUnit: '/100',
        date: a.createdAt,
        analysis: a,
      })),
      ...jobMatches.map((m) => ({
        key: `m-${m.id}`,
        type: 'match' as const,
        title: `${m.jobTitle || 'Role match'}${m.companyName ? ` · ${m.companyName}` : ''}`,
        subtitle: `Compared with ${m.fileName}`,
        score: m.matchScore,
        scoreUnit: '%',
        date: m.createdAt,
        analysis: null,
      })),
    ];

    return items
      .filter((item) => (filter === 'all' ? true : item.type === filter))
      .filter((item) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.trim().toLowerCase();
        return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [analyses, jobMatches, filter, searchQuery]);

  const handleExportCsv = () => {
    const header = ['Type', 'Title', 'Details', 'Score', 'Date'];
    const lines = [
      header.map(neutralizeCsvCell).join(','),
      ...rows.map((r) =>
        [
          r.type === 'analysis' ? 'Resume Audit' : 'Job Match',
          r.title,
          r.subtitle,
          `${r.score}${r.scoreUnit}`,
          formatShortDate(r.date),
        ]
          .map(neutralizeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'joblio-history.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 animate-panel">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[#14122D]">
            Analysis history
          </h2>
          <p className="text-sm text-[#4E4C6A]">
            A complete chronological log of your resume audits and job description matches.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={rows.length === 0}
          className="btn-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#14122D] bg-white rounded-full hover:bg-[#C9C5FA] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Filter history by type"
        className="flex items-center gap-1 p-1 bg-white rounded-full w-fit"
      >
        {(
          [
            { id: 'all', label: `All (${analyses.length + jobMatches.length})` },
            { id: 'analysis', label: `Resume audits (${analyses.length})` },
            { id: 'match', label: `Job matches (${jobMatches.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[#4834F5] text-white'
                : 'text-[#4E4C6A] hover:text-[#14122D]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className="rounded-[28px] bg-white overflow-hidden">
        {rows.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-[#6E6C8A]">
            No history records match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E5F5] text-xs font-bold text-[#6E6C8A]">
                  <th className="py-3.5 px-7">Type</th>
                  <th className="py-3.5 px-4">Item</th>
                  <th className="py-3.5 px-4 text-right">Score</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-7 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E5F5] text-sm">
                {rows.map((row) => (
                  <tr key={row.key} className="hover:bg-[#EEF0FC]/50 transition-colors">
                    <td className="py-4 px-7 text-xs font-bold text-[#4E4C6A] whitespace-nowrap">
                      {row.type === 'analysis' ? 'Resume Audit' : 'Job Match'}
                    </td>
                    <td className="py-4 px-4 min-w-[200px]">
                      <p className="font-bold text-[#14122D] truncate max-w-[320px]">
                        {row.title}
                      </p>
                      <p className="text-xs text-[#6E6C8A] truncate max-w-[320px]">
                        {row.subtitle}
                      </p>
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-bold text-[#4834F5] tabular-nums whitespace-nowrap">
                      {row.score}
                      <span className="text-[#6E6C8A] font-normal">{row.scoreUnit}</span>
                    </td>
                    <td className="py-4 px-4 text-[#4E4C6A] tabular-nums whitespace-nowrap">
                      {formatShortDate(row.date)}
                    </td>
                    <td className="py-4 px-7 text-right whitespace-nowrap">
                      {row.analysis ? (
                        <button
                          type="button"
                          onClick={() => onViewReport(row.analysis!)}
                          className="text-xs font-bold text-[#4834F5] hover:underline"
                        >
                          View report
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onOpenJobMatch}
                          className="text-xs font-bold text-[#4834F5] hover:underline"
                        >
                          Open matcher
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
