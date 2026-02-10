
export interface NavItem {
  label: string;
  href: string;
}

export interface FeatureTab {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  points: string[];
}

export type InputMode = 'idea' | 'code';
export type Language = 'KR' | 'US';
export type AnalysisStage = 'idle' | 'analyzing' | 'searching' | 'checking' | 'debating' | 'complete';

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  agent: 'SYSTEM' | 'SEARCH' | 'LEGAL' | 'JUDGE';
}

export interface ChatMessage {
  id: string;
  role: 'challenger' | 'defender';
  text: string;
  citations?: string[];
}

export interface SimulationResult {
  score: number; // 0-100
  verdict: string;
  references: Array<{ title: string; url: string }>;
  workaround?: string;
}
