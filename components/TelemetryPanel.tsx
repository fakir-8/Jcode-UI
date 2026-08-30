'use client';

import React, { useState } from 'react';
import { TelemetryEvent, SubAgentWorker, SupabaseSQLExecution, PlaywrightTestOutput } from '@/lib/types';
import {
  Activity,
  Database,
  Globe,
  Cpu,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
  Terminal,
  Zap,
} from 'lucide-react';

interface TelemetryPanelProps {
  events: TelemetryEvent[];
  onClearEvents: () => void;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({ events, onClearEvents }) => {
  const [filter, setFilter] = useState<'all' | 'subagent' | 'mcp_sql' | 'playwright'>('all');

  const filteredEvents = events.filter((e) => filter === 'all' || e.type === filter);

  return (
    <div className="w-80 lg:w-96 glass-panel border-l border-slate-800 flex flex-col h-full shrink-0 z-10 font-mono text-xs">
      {/* Telemetry Header */}
      <div className="h-12 px-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2 font-semibold text-slate-200">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Swarm Telemetry</span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
            {filteredEvents.length}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onClearEvents}
            className="text-[10px] text-slate-400 hover:text-slate-200 hover:underline"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Filter Category Badges */}
      <div className="p-2 border-b border-slate-800/80 flex items-center space-x-1 overflow-x-auto bg-slate-900/30">
        <Filter className="w-3 h-3 text-slate-500 ml-1 shrink-0" />
        {(['all', 'subagent', 'mcp_sql', 'playwright'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-2 py-1 rounded text-[10px] capitalize transition-colors whitespace-nowrap ${
              filter === type
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            {type === 'mcp_sql' ? 'Supabase SQL' : type}
          </button>
        ))}
      </div>

      {/* Events Stream Feed */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2.5">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Terminal className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No telemetry events captured yet.</p>
          </div>
        ) : (
          filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-colors space-y-1.5"
            >
              {/* Event Header */}
              <div className="flex items-center justify-between text-[10px]">
                <div className="flex items-center space-x-1.5">
                  {evt.type === 'subagent' && <Cpu className="w-3.5 h-3.5 text-cyan-400" />}
                  {evt.type === 'mcp_sql' && <Database className="w-3.5 h-3.5 text-purple-400" />}
                  {evt.type === 'playwright' && <Globe className="w-3.5 h-3.5 text-emerald-400" />}
                  {evt.type === 'system' && <Zap className="w-3.5 h-3.5 text-amber-400" />}
                  <span className="font-semibold text-slate-300 capitalize">{evt.type}</span>
                </div>
                <span className="text-slate-500">{evt.timestamp}</span>
              </div>

              <div className="font-semibold text-slate-200 text-[11px] truncate">{evt.title}</div>
              <div className="text-slate-400 text-[10px] leading-tight break-words">{evt.message}</div>

              {/* Subagent Worker Telemetry Card */}
              {evt.worker && <WorkerTelemetryCard worker={evt.worker} />}

              {/* Supabase SQL Execution Card */}
              {evt.sql && <SQLTelemetryCard sql={evt.sql} />}

              {/* Playwright Verification Card */}
              {evt.playwright && <PlaywrightTelemetryCard playwright={evt.playwright} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* Sub-agent worker sub-component */
const WorkerTelemetryCard: React.FC<{ worker: SubAgentWorker }> = ({ worker }) => (
  <div className="mt-2 p-2 rounded bg-slate-950/80 border border-cyan-900/40 space-y-1">
    <div className="flex items-center justify-between text-[10px]">
      <span className="text-cyan-300 font-bold">{worker.name}</span>
      <span className="text-cyan-400">{worker.progress}%</span>
    </div>
    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
      <div
        className="bg-cyan-400 h-full transition-all duration-300"
        style={{ width: `${worker.progress}%` }}
      />
    </div>
    {worker.logs && worker.logs.length > 0 && (
      <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-800/80 space-y-0.5">
        {worker.logs.slice(-2).map((log, i) => (
          <div key={i} className="truncate text-slate-500">
            &gt; {log}
          </div>
        ))}
      </div>
    )}
  </div>
);

/* Supabase SQL Execution Card */
const SQLTelemetryCard: React.FC<{ sql: SupabaseSQLExecution }> = ({ sql }) => (
  <div className="mt-2 p-2 rounded bg-slate-950/80 border border-purple-900/40 space-y-1 text-[10px]">
    <div className="flex items-center justify-between">
      <span className="text-purple-300 font-semibold truncate max-w-[180px] font-mono">{sql.query}</span>
      <span className="text-purple-400 flex items-center space-x-0.5 shrink-0">
        <Clock className="w-3 h-3 mr-0.5" />
        {sql.executionTimeMs}ms
      </span>
    </div>
    <div className="text-slate-400 text-[9px] flex items-center justify-between">
      <span>Rows affected: {sql.rowsAffected ?? 0}</span>
      <span className="text-emerald-400 font-semibold">STATUS_OK</span>
    </div>
  </div>
);

/* Playwright Verification Card */
const PlaywrightTelemetryCard: React.FC<{ playwright: PlaywrightTestOutput }> = ({ playwright }) => (
  <div className="mt-2 p-2 rounded bg-slate-950/80 border border-emerald-900/40 space-y-1 text-[10px]">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-1 text-slate-200">
        {playwright.status === 'passed' ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <XCircle className="w-3.5 h-3.5 text-rose-400" />
        )}
        <span className="font-semibold text-emerald-300">{playwright.testName}</span>
      </div>
      <span className="text-slate-400">{playwright.durationMs}ms</span>
    </div>
    {playwright.logs && playwright.logs.length > 0 && (
      <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-800/80 space-y-0.5">
        {playwright.logs.map((log, i) => (
          <div key={i} className="truncate text-slate-400">
            ✓ {log}
          </div>
        ))}
      </div>
    )}
  </div>
);

export default TelemetryPanel;
