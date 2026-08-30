'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, DiffPatch } from '@/lib/types';
import {
  Send,
  Bot,
  User,
  Sparkles,
  GitPullRequest,
  Terminal,
  Copy,
  Check,
  Code2,
  Cpu,
} from 'lucide-react';

interface ChatFeedProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onViewPatch?: (patch: DiffPatch) => void;
}

const QUICK_PROMPTS = [
  '⚡ Optimize Rust memory allocations in AST parser',
  '🗄️ Inspect Supabase SQL performance and missing indexes',
  '🎭 Run Playwright E2E verification test suite',
  '🐛 Refactor WebSocket broadcast queue with zero locks',
];

export const ChatFeed: React.FC<ChatFeedProps> = ({
  messages,
  onSendMessage,
  onViewPatch,
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950/60 overflow-hidden relative">
      {/* Top Banner Bar */}
      <div className="h-10 px-4 border-b border-slate-800/80 flex items-center justify-between text-xs text-slate-400 bg-slate-900/30">
        <div className="flex items-center space-x-2">
          <Code2 className="w-4 h-4 text-cyan-400" />
          <span className="font-mono font-medium text-slate-300">Jcode Autonomous Swarm Feed</span>
        </div>
        <div className="flex items-center space-x-2 text-[11px] font-mono">
          <span className="text-emerald-400">● Streaming active</span>
        </div>
      </div>

      {/* Chat Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isThought = msg.role === 'thought';

          return (
            <div
              key={msg.id}
              className={`flex space-x-3 max-w-4xl ${isUser ? 'ml-auto flex-row-reverse space-x-reverse' : ''}`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border shadow-sm ${
                  isUser
                    ? 'bg-cyan-600 text-slate-950 border-cyan-400'
                    : isThought
                    ? 'bg-purple-950/80 text-purple-300 border-purple-500/40'
                    : 'bg-slate-900 text-cyan-400 border-slate-700'
                }`}
              >
                {isUser ? (
                  <User className="w-4 h-4 stroke-[2.5]" />
                ) : isThought ? (
                  <Cpu className="w-4 h-4 animate-pulse" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>

              {/* Message Content Container */}
              <div
                className={`flex-1 rounded-xl p-3.5 text-sm border shadow-md space-y-2 relative group ${
                  isUser
                    ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-100'
                    : isThought
                    ? 'bg-purple-950/20 border-purple-500/30 text-purple-200 font-mono text-xs'
                    : 'bg-slate-900/80 border-slate-800 text-slate-200'
                }`}
              >
                {/* Header info */}
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pb-1 border-b border-slate-800/50">
                  <span className="font-semibold text-slate-300">
                    {isUser ? 'You' : isThought ? 'Subagent Swarm Thought' : 'Jcode Agent Harness'}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span>{msg.timestamp}</span>
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-slate-200 transition-opacity"
                      title="Copy Message"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Body Content */}
                <div className="whitespace-pre-wrap leading-relaxed font-sans text-xs md:text-sm">
                  {msg.content}
                </div>

                {/* Generated Diff Patch Badges */}
                {msg.patches && msg.patches.length > 0 && (
                  <div className="pt-2 mt-2 border-t border-slate-800 flex flex-wrap gap-2">
                    {msg.patches.map((patch) => (
                      <button
                        key={patch.id}
                        onClick={() => onViewPatch && onViewPatch(patch)}
                        className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-mono hover:bg-emerald-500/20 transition-colors"
                      >
                        <GitPullRequest className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Patch: {patch.filepath}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompt Templates */}
      <div className="px-4 py-2 bg-slate-900/40 border-t border-slate-800/60 overflow-x-auto flex space-x-2 shrink-0">
        <div className="flex items-center text-[11px] text-slate-500 font-mono shrink-0 mr-1">
          <Sparkles className="w-3.5 h-3.5 mr-1 text-cyan-400" /> Quick Prompts:
        </div>
        {QUICK_PROMPTS.map((promptText, i) => (
          <button
            key={i}
            onClick={() => onSendMessage(promptText)}
            className="text-xs bg-slate-900/90 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-800 shrink-0 transition-colors whitespace-nowrap font-mono"
          >
            {promptText}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-900/90 border-t border-slate-800 shrink-0">
        <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-cyan-500/50 shadow-inner">
          <Terminal className="w-4 h-4 text-cyan-400 shrink-0" />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Prompt Jcode agent swarm or request code generation... (Shift+Enter for newline)"
            className="flex-1 bg-transparent text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none max-h-24 py-1"
            rows={1}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="p-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-bold transition-all shadow-md shadow-cyan-500/20"
          >
            <Send className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </form>
    </div>
  );
};
export default ChatFeed;
