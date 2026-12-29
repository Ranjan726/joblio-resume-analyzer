import type { AnalysisRecord, JobMatchRecord } from '../types/index.ts';

// Illustrative example ONLY — rendered exclusively in the public Landing Page preview
// and interactive Sample Report tour before sign-in. Never stored in or shown inside a
// signed-in user's personal database dashboard.
export const SAMPLE_ANALYSIS_RECORD: AnalysisRecord = {
  id: -1,
  resumeId: -1,
  fileName: 'Maya_Patel_Product_Engineer_Example.pdf',
  fileType: 'pdf',
  atsScore: 84,
  completedActionIds: ['act-1'],
  createdAt: '2026-12-18T10:30:00.000Z',
  analysisJson: {
    atsScore: 84,
    scoreLabel: 'Good Resume Compatibility',
    summary:
      'Strong full-stack product engineering profile highlighting 3+ years of TypeScript, React, and PostgreSQL delivery with clear product ownership. Adding quantified latency/adoption metrics and modern CI/observability terms will significantly strengthen ATS alignment.',
    scoreExplanation:
      'This indicative score reflects clear section hierarchy, readable typography, and strong core engineering keywords, tempered by a few missing cloud-observability skills and unquantified impact bullets in older roles.',
    scoreBreakdown: {
      formatting: 91,
      skillsRelevance: 86,
      experience: 79,
      education: 88,
      keywords: 78,
      readability: 89,
    },
    strengths: [
      {
        title: 'Clean single-column structure',
        detail: 'Consistent headings, standard date ranges, and clear bullet indentation parse reliably across automated systems.',
      },
      {
        title: 'Modern full-stack depth',
        detail: 'Demonstrates end-to-end delivery across React, TypeScript, Node.js APIs, and relational SQL schema design.',
      },
      {
        title: 'Concise action-oriented phrasing',
        detail: 'Most recent bullets open with strong verbs like "Architected", "Reduced", and "Launched".',
      },
      {
        title: 'Focused one-page length',
        detail: 'Maintains brisk pacing with relevant coursework and open-source contributions trimmed to high-signal items.',
      },
    ],
    weaknesses: [
      'Two earlier internship bullets describe duties rather than measurable outcomes.',
      'Observability and testing tools (OpenTelemetry, Playwright, Datadog) are absent from the skills matrix.',
      'Summary headline does not state the specific seniority level or target product domain.',
    ],
    missingSkills: [
      {
        skill: 'Automated E2E Testing (Playwright / Cypress)',
        whyItMatters: 'Senior and mid-level frontend/full-stack roles routinely filter for regression automation experience.',
        learningAction: 'Add a Playwright smoke suite to one portfolio project and summarize coverage gains truthfully.',
      },
      {
        skill: 'Observability & Monitoring',
        whyItMatters: 'Teams expect engineers shipping APIs to track p95 latency, error budgets, and structured logs.',
        learningAction: 'Document any existing logging, alerts, or Sentry dashboards you maintained in production.',
      },
      {
        skill: 'Accessibility (WCAG 2.1 AA)',
        whyItMatters: 'Frontend job descriptions frequently screen for ARIA and keyboard-navigation fluency.',
        learningAction: 'Audit a shipped component for keyboard focus and contrast, then reflect genuine improvements.',
      },
    ],
    technicalSkills: [
      'TypeScript',
      'React',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Tailwind CSS',
      'Git',
      'Docker',
      'Redis',
    ],
    softSkills: [
      'Cross-functional collaboration',
      'Technical documentation',
      'Sprint prioritization',
      'Peer code reviews',
    ],
    experienceAnalysis: [
      'Recent engineering role demonstrates clear progression from feature execution to API design ownership.',
      'Include team size or user scale context on major launches to help hiring managers calibrate scope.',
      'Keep bullets to 1–2 lines maximum for rapid recruiter scanning.',
    ],
    educationAnalysis: [
      'Degree title, institution, and graduation year follow standard ATS-friendly formatting.',
      'Consider removing introductory coursework now that you have professional engineering experience.',
    ],
    formattingIssues: [
      'Right-aligned date labels use a narrow tab stop that may wrap awkwardly when exported to plain text.',
      'Ensure hyperlinks (GitHub, portfolio) display clean readable URLs rather than embedded-only labels.',
    ],
    improvements: [
      {
        priority: 'critical',
        title: 'Quantify outcomes on your two earliest experience bullets',
        whatsWrong: 'Bullets currently list responsibilities ("Built dashboard views and fixed bugs") without measurable scale.',
        whyItMatters: 'Recruiters and hiring rubrics weigh concrete impact much higher than task lists.',
        howToFix: 'Pair the action with a truthful metric such as cycle time saved, load time reduced, or users served.',
        example: 'Before: "Improved dashboard loading." -> After: "Cut analytics page load time from 3.4s to 1.1s by introducing query caching."',
      },
      {
        priority: 'important',
        title: 'Tailor the opening summary to a concrete engineering focus',
        whatsWrong: 'Current summary reads generically as "Motivated developer seeking growth."',
        whyItMatters: 'Hiring managers spend under 10 seconds on the top third of a resume.',
        howToFix: 'State your years of experience, core stack, and the domain problems you solve best.',
        example: '"Full-stack TypeScript engineer with 3+ years building low-latency SaaS analytics tools in React and PostgreSQL."',
      },
      {
        priority: 'important',
        title: 'Group skills into scannable categories',
        whatsWrong: 'All tools and languages appear in a single flat comma-separated line.',
        whyItMatters: 'Categorizing Languages, Frontend, Backend, and Infrastructure helps both scanners and recruiters locate keywords instantly.',
        howToFix: 'Split into 3–4 short labeled lines with no rating bars.',
        example: 'Languages: TypeScript, SQL · Frontend: React, Tailwind CSS · Backend: Node.js, PostgreSQL, Redis',
      },
      {
        priority: 'optional',
        title: 'Trim legacy coursework bullets',
        whatsWrong: 'Undergraduate coursework occupies three vertical lines.',
        whyItMatters: 'Reclaiming that space gives room for a higher-impact technical project or architecture note.',
        howToFix: 'Keep only one concise line if the coursework directly matches your target role.',
        example: '',
      },
    ],
    recommendedKeywords: [
      'TypeScript',
      'React',
      'PostgreSQL',
      'REST APIs',
      'System Design',
      'CI/CD',
      'Docker',
      'Playwright',
      'Web Accessibility',
      'Observability',
      'Performance Optimization',
      'SQL Indexing',
    ],
    careerRecommendations: [
      'Target Product Engineer or Full-Stack SaaS roles where end-to-end UI + API ownership is rewarded.',
      'Build a concise case-study README showcasing one architecture trade-off and benchmark result.',
      'Maintain a master resume and tailor the top 3 bullets and keyword list per application.',
    ],
    actionPlan: [
      {
        id: 'act-1',
        task: 'Rewrite your top summary into a specific 2-line positioning statement.',
        impact: 'high',
        timeframe: '10 min',
      },
      {
        id: 'act-2',
        task: 'Add truthful metrics to your 2 oldest experience bullets.',
        impact: 'high',
        timeframe: '20 min',
      },
      {
        id: 'act-3',
        task: 'Split technical skills into Languages, Frontend, Backend, and Tooling lines.',
        impact: 'medium',
        timeframe: '10 min',
      },
      {
        id: 'act-4',
        task: 'Check plain-text copy/paste order to verify date alignment.',
        impact: 'medium',
        timeframe: '5 min',
      },
      {
        id: 'act-5',
        task: 'Tailor 4–6 job-specific keywords before exporting your next PDF.',
        impact: 'high',
        timeframe: '15 min',
      },
    ],
  },
};

export const SAMPLE_JOB_MATCH: JobMatchRecord = {
  id: -1,
  resumeId: -1,
  fileName: 'Maya_Patel_Product_Engineer_Example.pdf',
  jobTitle: 'Full-Stack Product Engineer',
  companyName: 'Linearity Cloud (Example Role)',
  matchScore: 78,
  createdAt: '2026-12-18T11:00:00.000Z',
  matchResult: {
    matchScore: 78,
    verdict: 'Strong Core Fit with Minor Tooling Gaps',
    summary:
      'Your TypeScript, React, Node.js, and PostgreSQL experience satisfies the core engineering requirements. Highlighting automated testing and production monitoring experience will bring your application into closer alignment.',
    categoryBreakdown: {
      skillsMatch: 84,
      experienceMatch: 76,
      keywordMatch: 72,
      educationMatch: 92,
    },
    matchingSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs', 'Tailwind CSS', 'Docker'],
    missingSkills: [
      {
        skill: 'Playwright',
        importance: 'essential',
        suggestion: 'Mention any E2E or integration test automation experience, or add a small test suite to a public project.',
      },
      {
        skill: 'OpenTelemetry',
        importance: 'preferred',
        suggestion: 'Highlight experience tracking API latency, error rates, or structured logging dashboards.',
      },
    ],
    missingKeywords: ['E2E Testing', 'WCAG AA', 'p95 Latency', 'Feature Flags', 'Query Profiling'],
    experienceGaps: [
      'Job posting asks for experience owning client-side performance budgets on data-dense views.',
      'No explicit mention of partnering directly with designers on design-system accessibility.',
    ],
    recommendations: [
      {
        title: 'Surface your query-caching and latency win higher on page one',
        action: 'Move your performance optimization bullet to the top of your latest role to echo the posting’s speed focus.',
        priority: 'high',
      },
      {
        title: 'Clarify collaboration with product designers',
        action: 'Briefly note component-system or accessibility reviews conducted alongside design partners.',
        priority: 'medium',
      },
    ],
  },
};
