export type DaemonState = 'online' | 'offline' | 'connecting' | 'demo';

export interface DaemonStatus {
  state: DaemonState;
  port: number;
  memoryUsageMb: number;
  uptimeSeconds: number;
  version: string;
  activeModel: string;
}

export interface SubAgentWorker {
  id: string;
  name: string;
  task: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  progress: number; // 0 to 100
  startTime: string;
  logs: string[];
}

export interface SupabaseSQLExecution {
  id: string;
  query: string;
  executionTimeMs: number;
  status: 'success' | 'error';
  rowsAffected?: number;
  timestamp: string;
  error?: string;
}

export interface PlaywrightTestOutput {
  id: string;
  testName: string;
  status: 'passed' | 'failed' | 'running';
  durationMs: number;
  timestamp: string;
  screenshotUrl?: string;
  logs: string[];
}

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  type: 'subagent' | 'mcp_sql' | 'playwright' | 'system' | 'patch';
  title: string;
  message: string;
  worker?: SubAgentWorker;
  sql?: SupabaseSQLExecution;
  playwright?: PlaywrightTestOutput;
  patch?: DiffPatch;
}

export interface DiffPatch {
  id: string;
  filepath: string;
  oldContent: string;
  newContent: string;
  rawDiff: string;
  status: 'pending' | 'applied' | 'rejected';
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'thought';
  content: string;
  timestamp: string;
  patches?: DiffPatch[];
  subagentWorkerId?: string;
}

export interface Session {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  activeModel: string;
}

export interface SupabaseMCPConfig {
  enabled: boolean;
  url: string;
  anonKey: string;
  serviceRoleKey: string;
  maxQueryTimeoutMs: number;
}

export interface PlaywrightMCPConfig {
  enabled: boolean;
  headless: boolean;
  browser: 'chromium' | 'firefox' | 'webkit';
  viewportWidth: number;
  viewportHeight: number;
  screenshotOnFailure: boolean;
}

export interface MCPConfig {
  supabase: SupabaseMCPConfig;
  playwright: PlaywrightMCPConfig;
}

export interface LLMConfig {
  activeProvider: 'deepseek' | 'claude' | 'gemini' | 'ollama';
  activeModel: string;
  deepseekApiKey?: string;
  claudeApiKey?: string;
  geminiApiKey?: string;
  ollamaEndpoint?: string;
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileTreeNode[];
  content?: string;
  size?: number;
}
