export type ProjectCategory = 'all' | 'ai-data' | 'web' | '3d';

export type VisualMotif = 'signal' | 'lattice' | 'prism' | 'waves' | 'terminal' | 'orbit';

export interface PortfolioProject {
  id: string;
  title: string;
  repoName?: string;
  category: Exclude<ProjectCategory, 'all'>;
  year: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  stars: number;
  forks: number;
  language: string;
  motif: VisualMotif;
  accentHex: string;
  featured?: boolean;
  isLiveFromGitHub?: boolean;
}

export const PROFILE = {
  name: 'Utkarsh Tiwari',
  handle: 'theutkarshnode',
  roleLine: 'Full-Stack · AI Systems · Creative Web',
  headline: 'Utkarsh Tiwari.',
  bio: 'Building intelligent data workflows, real-time web systems, and expressive 3D interfaces engineered for clarity and speed.',
  aboutParagraphs: [
    'I build software where backend intelligence meets refined visual craft — from agentic Python pipelines streaming live analytics to tactile, interactive web experiences running smoothly at 60 FPS.',
    'Operating as theutkarshnode on GitHub, I focus on clean architecture, practical AI integrations, real-time WebSockets, and expressive frontend motion that makes complex tools feel effortless.',
  ],
  location: 'India',
  portraitUrl: '/assets/aistudio/file_00000000b3cc820ba9ec9649b04669de_4dfcef07.png',
  githubUrl: 'https://github.com/theutkarshnode',
  linkedinUrl: 'https://www.linkedin.com/in/utkarsh-tiwari000',
  githubUsername: 'theutkarshnode',
} as const;

export const CAPABILITIES = [
  {
    index: '01.',
    title: 'AI & Agentic Workflows',
    summary:
      'Designing LangGraph orchestration loops, sandboxed code execution, and streaming LLM analytics pipelines with grounded verification.',
    tools: 'Python · FastAPI · LangGraph · OpenRouter',
  },
  {
    index: '02.',
    title: 'Real-Time Full-Stack Web',
    summary:
      'Engineering responsive TypeScript applications with WebSocket event streaming, REST APIs, and crisp state synchronization.',
    tools: 'React · TypeScript · Node.js · WebSockets',
  },
  {
    index: '03.',
    title: 'Interactive 3D & Motion',
    summary:
      'Crafting WebGL spatial scenes, physically-based materials, smooth camera choreography, and dark editorial interfaces.',
    tools: 'Three.js · WebGL · Framer Motion · Tailwind CSS',
  },
];

export const STACK_GROUPS = [
  {
    domain: 'Languages',
    items: 'TypeScript · JavaScript · Python · SQL · HTML/CSS',
  },
  {
    domain: 'Frontend & 3D',
    items: 'React · Vite · Tailwind CSS · Three.js · Framer Motion',
  },
  {
    domain: 'Backend & Realtime',
    items: 'FastAPI · Node.js · Express · WebSockets · REST APIs',
  },
  {
    domain: 'AI & Data Systems',
    items: 'LangGraph · OpenRouter · Pandas · Sandboxed Python Execution',
  },
  {
    domain: 'Tooling & Workflow',
    items: 'Git · GitHub · Linux · Docker · Vercel / Cloud Run',
  },
];

// Verified repository + showcased portfolio builds (merged automatically with live GitHub API data)
export const CURATED_PROJECTS: PortfolioProject[] = [
  {
    id: 'datapulse-ai',
    title: 'DataPulse AI',
    repoName: 'datapulse-ai',
    category: 'ai-data',
    year: '2026',
    tagline: 'Agentic CSV analytics engine with sandboxed Python & live WebSocket streaming.',
    description:
      'An end-to-end AI data analysis platform powered by FastAPI, LangGraph, OpenRouter, and WebSockets. Upload any CSV dataset, run automated exploratory Python execution inside a sandboxed environment, and stream verified charts, statistical insights, and concise summaries straight to the browser.',
    highlights: [
      'Real-time WebSocket progress streaming from ingestion to final synthesis',
      'LangGraph stateful workflow orchestrating LLM reasoning and code verification',
      'Sandboxed Python execution producing reproducible charts and statistical summaries',
    ],
    stack: ['Python', 'FastAPI', 'LangGraph', 'OpenRouter', 'WebSockets'],
    githubUrl: 'https://github.com/theutkarshnode/datapulse-ai',
    stars: 0,
    forks: 0,
    language: 'Python',
    motif: 'signal',
    accentHex: '#3B82F6',
    featured: true,
  },
  {
    id: 'studyflow-dashboard',
    title: 'StudyFlow',
    category: 'web',
    year: '2026',
    tagline: 'Premium student productivity workspace with drag-and-drop Kanban & Pomodoro studio.',
    description:
      'A sleek, local-first productivity dashboard combining a unified command center, dual-mode Kanban & sortable priority task manager, timestamp-accurate Pomodoro focus timer, interactive exam calendar, and Recharts analytics with light/dark themes and celebratory micro-interactions.',
    highlights: [
      'Dual drag-and-drop workflows (Kanban columns and sortable priority list)',
      'Timestamp-delta Pomodoro engine with synthesized completion chimes',
      'Interactive analytics charts, 12-week heatmap, and automatic local persistence',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Recharts'],
    githubUrl: 'https://github.com/theutkarshnode',
    stars: 0,
    forks: 0,
    language: 'TypeScript',
    motif: 'lattice',
    accentHex: '#8B5CF6',
  },
  {
    id: 'obsidian-node-3d',
    title: 'Obsidian Node 3D',
    category: '3d',
    year: '2026',
    tagline: 'Real-time WebGL architectural sculpture & orbital project explorer.',
    description:
      'The interactive Three.js engine powering this portfolio: composite gyroscopic titanium gimbals, physically-based refractive glass core, instanced satellite node array, RoomEnvironment studio reflections, and smooth mouse-damped orbital project slabs.',
    highlights: [
      'Procedural PBR metallic & glass materials with RoomEnvironment IBL reflections',
      'Zero-GC animation loop with exponential damping and software-WebGL safety guards',
      'Raycasted 3D monolith cards generated dynamically via high-DPI CanvasTextures',
    ],
    stack: ['Three.js', 'WebGL', 'GLSL', 'TypeScript', 'React'],
    githubUrl: 'https://github.com/theutkarshnode',
    stars: 0,
    forks: 0,
    language: 'TypeScript',
    motif: 'orbit',
    accentHex: '#60A5FA',
  },
];

const MOTIF_CYCLE: VisualMotif[] = ['waves', 'terminal', 'prism', 'lattice', 'signal', 'orbit'];
const ACCENT_CYCLE = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#F43F5E', '#60A5FA'];

export function inferCategory(name: string, desc: string, lang: string): Exclude<ProjectCategory, 'all'> {
  const hay = `${name} ${desc} ${lang}`.toLowerCase();
  if (/three|webgl|shader|3d|canvas|opengl|blender|glsl/.test(hay)) return '3d';
  if (/ai|llm|ml|langgraph|langchain|data|python|fastapi|agent|rag|gpt|model|pulse/.test(hay)) return 'ai-data';
  return 'web';
}

export function formatRepoTitle(repoName: string): string {
  return repoName
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function pickMotifAndAccent(index: number): { motif: VisualMotif; accentHex: string } {
  return {
    motif: MOTIF_CYCLE[index % MOTIF_CYCLE.length],
    accentHex: ACCENT_CYCLE[index % ACCENT_CYCLE.length],
  };
}
