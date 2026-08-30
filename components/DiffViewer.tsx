'use client';

import React, { useState, useMemo } from 'react';
import { DiffPatch } from '@/lib/types';
import * as Diff2Html from 'diff2html';
import 'diff2html/bundles/css/diff2html.min.css';
import {
  FileCode,
  Check,
  X,
  Columns,
  AlignJustify,
  GitCommit,
} from 'lucide-react';

interface DiffViewerProps {
  patch: DiffPatch | null;
  onApplyPatch?: (patch: DiffPatch) => void;
  onRejectPatch?: (patch: DiffPatch) => void;
  onClose?: () => void;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  patch,
  onApplyPatch,
  onRejectPatch,
  onClose,
}) => {
  const [outputFormat, setOutputFormat] = useState<'side-by-side' | 'line-by-line'>('line-by-line');

  const diffHtml = useMemo(() => {
    if (!patch) return '';

    let patchString = patch.rawDiff;
    if (!patchString || !patchString.trim()) {
      patchString = `--- a/${patch.filepath}\n+++ b/${patch.filepath}\n@@ -1,3 +1,3 @@\n${patch.oldContent}\n${patch.newContent}`;
    }

    try {
      return Diff2Html.html(patchString, {
        drawFileList: false,
        matching: 'lines',
        outputFormat: outputFormat,
      });
    } catch {
      return `<div class="p-4 text-rose-400 font-mono">Unable to parse raw diff patch</div>`;
    }
  }, [patch, outputFormat]);

  if (!patch) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-500 font-mono text-xs text-center">
        <FileCode className="w-12 h-12 mb-3 text-slate-700" />
        <p>No active git diff patch selected.</p>
        <p className="text-[10px] text-slate-600 mt-1">
          Select a patch from chat or sub-agent output to review code changes.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 font-mono text-xs overflow-hidden">
      {/* Diff Header Bar */}
      <div className="h-12 px-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 shrink-0">
        <div className="flex items-center space-x-2 truncate">
          <GitCommit className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-semibold text-slate-200 truncate">{patch.filepath}</span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700 shrink-0">
            {patch.status}
          </span>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {/* Format Switcher */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            <button
              onClick={() => setOutputFormat('side-by-side')}
              className={`flex items-center space-x-1 px-2 py-1 rounded text-[10px] transition-colors ${
                outputFormat === 'side-by-side' ? 'bg-slate-800 text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Split View"
            >
              <Columns className="w-3 h-3" />
              <span className="hidden sm:inline">Split</span>
            </button>
            <button
              onClick={() => setOutputFormat('line-by-line')}
              className={`flex items-center space-x-1 px-2 py-1 rounded text-[10px] transition-colors ${
                outputFormat === 'line-by-line' ? 'bg-slate-800 text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Inline View"
            >
              <AlignJustify className="w-3 h-3" />
              <span className="hidden sm:inline">Inline</span>
            </button>
          </div>

          {/* Action Buttons */}
          {patch.status === 'pending' && (
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => onApplyPatch && onApplyPatch(patch)}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs transition-colors shadow-sm"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Apply</span>
              </button>
              <button
                onClick={() => onRejectPatch && onRejectPatch(patch)}
                className="flex items-center space-x-1 px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Rendered Diff2Html Container */}
      <div className="flex-1 overflow-auto p-3">
        <div
          className="d2h-custom-container"
          dangerouslySetInnerHTML={{ __html: diffHtml }}
        />
      </div>
    </div>
  );
};

export default DiffViewer;
