import React, { useState, useEffect } from 'react';
import { X, Search, Keyboard, Command } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveModule?: (module: string) => void;
}

export function KeyboardShortcutsModal({ isOpen, onClose, setActiveModule }: KeyboardShortcutsModalProps) {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Alt + 1', description: 'Switch to Engine Dashboard', module: 'dashboard', category: 'Navigation' },
    { key: 'Alt + 2', description: 'Switch to Qiskit Simulator', module: 'quantum_sim', category: 'Navigation' },
    { key: 'Alt + 3', description: 'Switch to ETH Predictor', module: 'eth_predict', category: 'Navigation' },
    { key: 'Alt + 4', description: 'Switch to Neural Chat', module: 'chat', category: 'Navigation' },
    { key: 'Alt + 5', description: 'Switch to Tutorial & Spec', module: 'tutorial', category: 'Navigation' },
    { key: 'Alt + 6', description: 'Switch to Expert Pro', module: 'subscription', category: 'Navigation' },
    { key: 'Space', description: 'Run / Pause Quantum Circuit Simulation', category: 'Simulation' },
    { key: 'Ctrl + S / Cmd + S', description: 'Capture & Save Quantum Circuit State', category: 'Simulation' },
    { key: 'Shift + E', description: 'Export 60s Entropy Metrics CSV', category: 'Data & Export' },
    { key: 'Ctrl + K / Cmd + K', description: 'Open Quick Command Palette', category: 'Interface' },
    { key: '?', description: 'Toggle Keyboard Shortcuts Modal', category: 'Interface' },
    { key: 'Esc', description: 'Close Modals or Overlays', category: 'Interface' },
  ];

  const filteredShortcuts = shortcuts.filter(s =>
    s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b061a] border border-purple-500/50 rounded-2xl w-full max-w-xl p-5 shadow-[0_0_50px_rgba(168,85,247,0.3)] relative flex flex-col gap-4 text-mono">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-900/50 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-purple-950 border border-purple-700/60 rounded-xl">
              <Keyboard className="w-5 h-5 text-purple-400 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-widest flex items-center gap-2">
                KEYBOARD SHORTCUTS DECK
              </h2>
              <p className="text-[10px] text-purple-300/80">GLOBAL HOTKEYS FOR QUICK CHIMERA ENGINE NAVIGATION</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search hotkeys (e.g. Navigation, Space, Export)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/60 border border-purple-900/60 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400"
            autoFocus
          />
        </div>

        {/* Shortcuts List */}
        <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1">
          {filteredShortcuts.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-xs italic">
              No matching shortcuts found.
            </div>
          ) : (
            filteredShortcuts.map((sc, index) => (
              <div
                key={index}
                onClick={() => {
                  if (sc.module && setActiveModule) {
                    setActiveModule(sc.module);
                    onClose();
                  }
                }}
                className={`flex items-center justify-between p-2.5 bg-black/40 hover:bg-purple-950/40 border border-purple-900/30 hover:border-purple-500/50 rounded-xl transition-all ${
                  sc.module ? 'cursor-pointer group' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[9px] px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/60 font-semibold">
                    {sc.category}
                  </span>
                  <span className="text-xs text-gray-200 group-hover:text-white transition-colors">
                    {sc.description}
                  </span>
                </div>
                <kbd className="px-2.5 py-1 bg-purple-900/60 border border-purple-600/60 rounded-lg text-purple-200 text-[10px] font-bold shadow-inner flex items-center gap-1">
                  {sc.key.includes('Cmd') && <Command className="w-3 h-3 text-purple-400" />}
                  {sc.key}
                </kbd>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-[9px] text-gray-400 border-t border-purple-900/40 pt-3">
          <span>Press <kbd className="text-purple-300 font-bold">?</kbd> anywhere to toggle this panel</span>
          <span className="text-purple-400 font-bold">AixAria Chimera v2.4</span>
        </div>

      </div>
    </div>
  );
}
