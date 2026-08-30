'use client';

import React, { useState } from 'react';
import { FileTreeNode } from '@/lib/types';
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  ChevronRight,
  ChevronDown,
  Search,
  Eye,
  X,
  Code2,
} from 'lucide-react';

interface FileExplorerProps {
  files?: FileTreeNode[];
  onSelectFile?: (file: FileTreeNode) => void;
}

const DEFAULT_FILE_TREE: FileTreeNode[] = [
  {
    name: 'src',
    path: 'src',
    type: 'directory',
    children: [
      {
        name: 'agent',
        path: 'src/agent',
        type: 'directory',
        children: [
          {
            name: 'harness.rs',
            path: 'src/agent/harness.rs',
            type: 'file',
            content: `// Jcode High-Performance Rust Agent Harness
pub struct AgentHarness {
    pub daemon_port: u16,
    pub active_model: String,
}

impl AgentHarness {
    pub fn new(port: u16) -> Self {
        Self {
            daemon_port: port,
            active_model: String::from("deepseek-coder-v2"),
        }
    }
}`,
          },
          {
            name: 'swarm.rs',
            path: 'src/agent/swarm.rs',
            type: 'file',
            content: `// Swarm Worker Controller
pub struct SwarmWorker {
    pub id: String,
    pub task: String,
}
`,
          },
        ],
      },
      {
        name: 'mcp',
        path: 'src/mcp',
        type: 'directory',
        children: [
          {
            name: 'supabase.rs',
            path: 'src/mcp/supabase.rs',
            type: 'file',
            content: `// Supabase MCP SQL Runner`,
          },
          {
            name: 'playwright.rs',
            path: 'src/mcp/playwright.rs',
            type: 'file',
            content: `// Playwright Browser Verification Protocol`,
          },
        ],
      },
    ],
  },
  {
    name: 'jcode.toml',
    path: 'jcode.toml',
    type: 'file',
    content: `[daemon]
port = 8080
max_memory_mb = 512

[models]
default = "deepseek-coder-v2"
`,
  },
  {
    name: 'README.md',
    path: 'README.md',
    type: 'file',
    content: `# Jcode Workspace`,
  },
];

export const FileExplorer: React.FC<FileExplorerProps> = ({
  files = DEFAULT_FILE_TREE,
  onSelectFile,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [previewFile, setPreviewFile] = useState<FileTreeNode | null>(null);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 font-mono text-xs overflow-hidden">
      {/* File Explorer Header & Search */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/40 space-y-2">
        <div className="flex items-center justify-between text-slate-300 font-semibold">
          <div className="flex items-center space-x-2">
            <Code2 className="w-4 h-4 text-cyan-400" />
            <span>Workspace File Explorer</span>
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Filter files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* Main Container: File Tree & Code Preview Drawer */}
      <div className="flex-1 flex overflow-hidden">
        {/* Tree List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {files.map((node) => (
            <TreeNodeItem
              key={node.path}
              node={node}
              searchTerm={searchTerm}
              onSelect={(file) => {
                setPreviewFile(file);
                if (onSelectFile) onSelectFile(file);
              }}
            />
          ))}
        </div>

        {/* Code Preview Drawer Panel */}
        {previewFile && (
          <div className="w-1/2 border-l border-slate-800 bg-slate-950/90 flex flex-col h-full shadow-2xl">
            <div className="h-10 px-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 shrink-0">
              <div className="flex items-center space-x-2 truncate">
                <Eye className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="font-semibold text-slate-200 truncate">{previewFile.path}</span>
              </div>
              <button
                onClick={() => setPreviewFile(null)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-3 text-slate-300">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap selection:bg-cyan-500/30">
                {previewFile.content || '// Empty file or binary content'}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TreeNodeItem: React.FC<{
  node: FileTreeNode;
  searchTerm: string;
  onSelect: (node: FileTreeNode) => void;
}> = ({ node, searchTerm, onSelect }) => {
  const [isOpen, setIsOpen] = useState(true);

  const matchesSearch = node.name.toLowerCase().includes(searchTerm.toLowerCase());

  if (searchTerm && node.type === 'file' && !matchesSearch) {
    return null;
  }

  return (
    <div className="space-y-0.5">
      <div
        onClick={() => {
          if (node.type === 'directory') {
            setIsOpen(!isOpen);
          } else {
            onSelect(node);
          }
        }}
        className="flex items-center space-x-2 px-2 py-1 rounded hover:bg-slate-800/60 cursor-pointer text-slate-300 hover:text-slate-100 transition-colors group"
      >
        {node.type === 'directory' ? (
          <>
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            )}
            {isOpen ? (
              <FolderOpen className="w-4 h-4 text-cyan-400 shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-cyan-500 shrink-0" />
            )}
          </>
        ) : (
          <>
            <div className="w-3.5 shrink-0" />
            {node.name.endsWith('.rs') || node.name.endsWith('.ts') ? (
              <FileCode className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <FileText className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </>
        )}
        <span className="truncate">{node.name}</span>
      </div>

      {node.type === 'directory' && isOpen && node.children && (
        <div className="ml-3 pl-2 border-l border-slate-800 space-y-0.5">
          {node.children.map((child) => (
            <TreeNodeItem
              key={child.path}
              node={child}
              searchTerm={searchTerm}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileExplorer;
