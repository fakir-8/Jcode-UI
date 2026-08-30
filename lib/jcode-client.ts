import { TelemetryEvent, DaemonStatus, DiffPatch, SubAgentWorker } from './types';

export type EventCallback = (event: TelemetryEvent) => void;
export type StatusCallback = (status: DaemonStatus) => void;

export class JcodeClient {
  private ws: WebSocket | null = null;
  private url: string;
  private autoReconnect: boolean;
  private reconnectIntervalMs: number;
  private isConnecting: boolean = false;
  private eventListeners: Set<EventCallback> = new Set();
  private statusListeners: Set<StatusCallback> = new Set();
  private demoTimer: ReturnType<typeof setInterval> | null = null;
  private isDemoMode: boolean = false;

  private currentStatus: DaemonStatus = {
    state: 'connecting',
    port: 8080,
    memoryUsageMb: 42.5,
    uptimeSeconds: 0,
    version: '0.9.4-rust-alpha',
    activeModel: 'deepseek-coder-v2',
  };

  constructor(url: string = 'ws://localhost:8080', autoReconnect: boolean = true, reconnectIntervalMs: number = 3000) {
    this.url = url;
    this.autoReconnect = autoReconnect;
    this.reconnectIntervalMs = reconnectIntervalMs;
  }

  public connect(): void {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isConnecting = true;
    this.updateStatus({ state: 'connecting' });

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.isConnecting = false;
        this.stopDemoMode();
        this.updateStatus({ state: 'online' });
        this.emitSystemEvent('Connected to Jcode Daemon engine');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'status') {
            this.updateStatus(data.status);
          } else {
            this.notifyEvent(data as TelemetryEvent);
          }
        } catch {
          this.emitSystemEvent('Received raw daemon message', event.data);
        }
      };

      this.ws.onerror = () => {
        if (!this.isDemoMode) {
          this.startDemoFallback();
        }
      };

      this.ws.onclose = () => {
        this.ws = null;
        this.isConnecting = false;
        if (this.autoReconnect && !this.isDemoMode) {
          this.startDemoFallback();
        }
      };
    } catch {
      this.startDemoFallback();
    }
  }

  public disconnect(): void {
    this.stopDemoMode();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.updateStatus({ state: 'offline' });
  }

  public sendPrompt(prompt: string, model?: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'user_prompt', content: prompt, model }));
    } else {
      // Simulate prompt handling in demo mode
      this.emitSystemEvent(`[Demo] Received user prompt: "${prompt.slice(0, 30)}..."`);
      this.triggerDemoSubagentFlow(prompt);
    }
  }

  public onEvent(callback: EventCallback): () => void {
    this.eventListeners.add(callback);
    return () => this.eventListeners.delete(callback);
  }

  public onStatus(callback: StatusCallback): () => void {
    this.statusListeners.add(callback);
    callback(this.currentStatus);
    return () => this.statusListeners.delete(callback);
  }

  public getStatus(): DaemonStatus {
    return { ...this.currentStatus };
  }

  private updateStatus(partial: Partial<DaemonStatus>): void {
    this.currentStatus = { ...this.currentStatus, ...partial };
    this.statusListeners.forEach((cb) => cb(this.currentStatus));
  }

  private notifyEvent(event: TelemetryEvent): void {
    this.eventListeners.forEach((cb) => cb(event));
  }

  private emitSystemEvent(title: string, message: string = ''): void {
    const event: TelemetryEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toLocaleTimeString(),
      type: 'system',
      title,
      message,
    };
    this.notifyEvent(event);
  }

  private startDemoFallback(): void {
    this.isDemoMode = true;
    this.updateStatus({ state: 'demo', memoryUsageMb: 28.4 });
    this.emitSystemEvent('Jcode Daemon offline. Initialized Demo Simulation Mode.');

    if (this.demoTimer) clearInterval(this.demoTimer);

    // Stream random mock telemetry events every 6 seconds
    this.demoTimer = setInterval(() => {
      this.tickDemoTelemetry();
    }, 6000);
  }

  private stopDemoMode(): void {
    this.isDemoMode = false;
    if (this.demoTimer) {
      clearInterval(this.demoTimer);
      this.demoTimer = null;
    }
  }

  private tickDemoTelemetry(): void {
    if (!this.isDemoMode) return;

    const mockWorkers: SubAgentWorker[] = [
      {
        id: 'wrk-1',
        name: 'Rust Analyzer Engine',
        task: 'Optimizing memory allocations in AST parser',
        status: 'running',
        progress: Math.floor(Math.random() * 80) + 20,
        startTime: new Date().toLocaleTimeString(),
        logs: ['cargo check --release', 'parsing 14 modules', 'zero allocations achieved'],
      },
      {
        id: 'wrk-2',
        name: 'Supabase MCP Connector',
        task: 'Executing migrations on auth_users schema',
        status: 'completed',
        progress: 100,
        startTime: new Date().toLocaleTimeString(),
        logs: ['EXPLAIN ANALYZE SELECT * FROM users', 'Index scan hits cache: 1.2ms'],
      },
    ];

    const chosenWorker = mockWorkers[Math.floor(Math.random() * mockWorkers.length)];

    const telemetryEvents: TelemetryEvent[] = [
      {
        id: `evt-sub-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'subagent',
        title: `Swarm Worker: ${chosenWorker.name}`,
        message: chosenWorker.task,
        worker: chosenWorker,
      },
      {
        id: `evt-sql-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'mcp_sql',
        title: 'Supabase MCP SQL Query',
        message: 'Executed schema inspection query',
        sql: {
          id: `sql-${Date.now()}`,
          query: 'SELECT table_name, row_count FROM information_schema.tables WHERE table_schema = \'public\';',
          executionTimeMs: Math.floor(Math.random() * 15) + 3,
          status: 'success',
          rowsAffected: 12,
          timestamp: new Date().toLocaleTimeString(),
        },
      },
      {
        id: `evt-pw-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'playwright',
        title: 'Playwright Browser Verification',
        message: 'Headless Chromium verification suite passed',
        playwright: {
          id: `pw-${Date.now()}`,
          testName: 'e2e/auth-flow.spec.ts',
          status: 'passed',
          durationMs: 432,
          timestamp: new Date().toLocaleTimeString(),
          logs: ['Navigating to http://localhost:3000', 'Form submitted successfully', 'Asserted dashboard visibility'],
        },
      },
    ];

    const randomEvent = telemetryEvents[Math.floor(Math.random() * telemetryEvents.length)];
    this.notifyEvent(randomEvent);
    this.updateStatus({
      memoryUsageMb: parseFloat((24 + Math.random() * 8).toFixed(1)),
      uptimeSeconds: this.currentStatus.uptimeSeconds + 6,
    });
  }

  private triggerDemoSubagentFlow(prompt: string): void {
    setTimeout(() => {
      const mockPatch: DiffPatch = {
        id: `patch-${Date.now()}`,
        filepath: 'src/agent/harness.rs',
        oldContent: 'fn process_prompt(prompt: &str) -> String {\n    format!("Echo: {}", prompt)\n}',
        newContent: 'fn process_prompt(prompt: &str) -> String {\n    // Ultra-fast streaming response handler\n    let tokens = tokenize(prompt);\n    eval_stream(tokens)\n}',
        rawDiff: `--- a/src/agent/harness.rs\n+++ b/src/agent/harness.rs\n@@ -1,3 +1,4 @@\n fn process_prompt(prompt: &str) -> String {\n-    format!("Echo: {}", prompt)\n+    // Ultra-fast streaming response handler\n+    let tokens = tokenize(prompt);\n+    eval_stream(tokens)\n }`,
        status: 'pending',
        timestamp: new Date().toLocaleTimeString(),
      };

      this.notifyEvent({
        id: `evt-patch-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'patch',
        title: 'Code Patch Generated',
        message: 'Jcode generated optimized Rust implementation patch',
        patch: mockPatch,
      });
    }, 1500);
  }
}
