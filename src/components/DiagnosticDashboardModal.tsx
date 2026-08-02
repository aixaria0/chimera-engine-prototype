import React, { useState, useEffect } from 'react';
import { errorTracker, DiagnosticErrorLog } from '../lib/errorTracker';
import { Terminal, Trash2, Copy, Check, X, AlertTriangle, ShieldAlert } from 'lucide-react';

interface DiagnosticDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DiagnosticDashboardModal({ isOpen, onClose }: DiagnosticDashboardModalProps) {
  const [logs, setLogs] = useState<DiagnosticErrorLog[]>([]);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = errorTracker.subscribe((updatedLogs) => {
      setLogs(updatedLogs);
    });
    return () => unsubscribe();
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    if (filterType === 'ALL') return true;
    return log.type === filterType;
  });

  const handleCopy = () => {
    const report = JSON.stringify(logs, null, 2);
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    errorTracker.clearLogs();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-mono">
      <div className="bg-[#090314] border-2 border-purple-500/80 rounded-2xl p-5 max-w-3xl w-full h-[520px] shadow-[0_0_50px_rgba(168,85,247,0.3)] flex flex-col gap-4 relative text-gray-200">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-purple-900/50 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-purple-400 animate-pulse" />
            <span className="text-xs font-bold text-white tracking-widest">
              LOCAL DIAGNOSTIC ERROR DASHBOARD
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 bg-purple-950 hover:bg-purple-800 border border-purple-500/50 rounded text-[10px] text-purple-200 font-bold flex items-center gap-1 transition-all"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-purple-400" />}
              {copied ? 'COPIED REPORT' : 'EXPORT REPORT'}
            </button>
            <button
              onClick={handleClear}
              className="px-2.5 py-1 bg-red-950/60 hover:bg-red-900 border border-red-800/60 rounded text-[10px] text-red-300 font-bold flex items-center gap-1 transition-all"
            >
              <Trash2 className="w-3 h-3 text-red-400" />
              CLEAR LOGS
            </button>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-white rounded bg-white/5 hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center justify-between gap-2 text-[10px]">
          <div className="flex gap-1.5">
            {['ALL', 'UNHANDLED_REJECTION', 'CONSOLE_ERROR', 'RUNTIME_ERROR', 'SIMULATION_FAILURE'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2 py-0.5 rounded border font-bold transition-all ${
                  filterType === t
                    ? 'bg-purple-600 border-purple-400 text-white'
                    : 'bg-black/50 border-purple-900/30 text-gray-400 hover:text-gray-200'
                }`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>
          <span className="text-gray-500 text-[9px]">
            TOTAL LOGS: <span className="text-purple-300 font-bold">{filteredLogs.length}</span>
          </span>
        </div>

        {/* Log Viewer */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar bg-black/60 border border-purple-900/40 rounded-xl p-3">
          {filteredLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 text-xs italic">
              <ShieldAlert className="w-8 h-8 mb-2 opacity-40 text-purple-400" />
              No diagnostic error logs captured. System integrity optimal.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className="bg-purple-950/20 border border-purple-900/40 p-2.5 rounded-lg flex flex-col gap-1 text-[10px]"
              >
                <div className="flex justify-between items-center text-[9px]">
                  <span className="px-1.5 py-0.5 rounded font-bold bg-red-950/80 text-red-300 border border-red-800/60">
                    {log.type}
                  </span>
                  <span className="text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="text-gray-200 font-bold break-all">{log.message}</div>
                {log.source && <div className="text-[9px] text-purple-400">Source: {log.source}</div>}
                {log.stack && (
                  <pre className="text-[8px] text-gray-500 overflow-x-auto bg-black/50 p-1.5 rounded mt-1 max-h-24">
                    {log.stack}
                  </pre>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
