import React, { useState, useEffect, useRef } from 'react';
import { Search, Activity, TrendingUp, BookOpen, Crown, MessageSquare, Cpu, CornerDownLeft, Shield } from 'lucide-react';
import { clsx } from 'clsx';

interface CommandPaletteProps {
  activeModule: string;
  setActiveModule: (m: string) => void;
}

export function CommandPalette({ activeModule, setActiveModule }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const modules = [
    { id: 'dashboard', label: 'QUANTUM CHIMERA ENGINE (Dashboard)', icon: Activity, description: 'Analyze real-time stream entropy harmonics and state vectors.' },
    { id: 'quantum_sim', label: 'QISKIT QUANTUM CIRCUIT SIMULATOR', icon: Cpu, description: 'Compose quantum circuits, execute DAG graphs, and view state vectors.' },
    { id: 'eth_predict', label: 'ETH QUANTUM PREDICTION ENGINE', icon: TrendingUp, description: '10,000 Monte Carlo wavefunction paths and Binance real-time stream.' },
    { id: 'chat', label: 'NEURAL LINK INTERFACE (Chat)', icon: MessageSquare, description: 'Communicate with AixAria // CHIMERA using advanced reasoning.' },
    { id: 'tutorial', label: 'PROJECT TUTORIAL & MASTER SPECIFICATION', icon: BookOpen, description: 'Complete architecture guide, BRST quantum formulas, and tutorials.' },
    { id: 'subscription', label: 'EXPERT PRO SUBSCRIPTION & VALUATION', icon: Crown, description: 'Activate Pro tiers, view platform valuation metrics, and generate API keys.' },
  ];

  // Listen for Ctrl+K (or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Set focus on input when open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Handle keyboard navigation within the open list
  const filteredModules = modules.filter(m =>
    m.label.toLowerCase().includes(query.toLowerCase()) ||
    m.id.toLowerCase().includes(query.toLowerCase()) ||
    m.description.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredModules.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredModules.length) % filteredModules.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredModules[selectedIndex]) {
        selectModule(filteredModules[selectedIndex].id);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  const selectModule = (moduleId: string) => {
    setActiveModule(moduleId);
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-start justify-center pt-[15vh] px-4 font-mono select-none">
      <div 
        ref={modalRef}
        className="w-full max-w-xl bg-[#090510] border border-purple-500/30 rounded-xl shadow-[0_0_50px_rgba(139,92,246,0.3)] flex flex-col overflow-hidden animate-fade-in"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Box */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-purple-900/30 bg-black/50">
          <Search className="w-4 h-4 text-purple-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a module command to initialize..."
            className="flex-1 bg-transparent border-none text-white text-xs outline-none font-mono placeholder-purple-800"
          />
          <span className="text-[8px] text-purple-400/50 bg-purple-950/40 px-2 py-0.5 border border-purple-900/40 rounded">
            ESC TO CANCEL
          </span>
        </div>

        {/* Results list */}
        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filteredModules.length === 0 ? (
            <div className="py-8 text-center text-[10px] text-purple-500 flex flex-col items-center justify-center gap-2">
              <Shield className="w-5 h-5 text-purple-700 animate-pulse" />
              NO MATCHING CHIMERA MODULES FOUND
            </div>
          ) : (
            filteredModules.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => selectModule(item.id)}
                  className={clsx(
                    "w-full text-left px-3 py-3 rounded-lg text-xs flex items-start gap-3 transition-all border border-transparent",
                    isSelected 
                      ? "bg-purple-600/15 text-white border-purple-500/40 shadow-[0_0_15px_rgba(139,92,246,0.15)]" 
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  )}
                >
                  <item.icon className={clsx("w-5 h-5 mt-0.5 shrink-0", isSelected ? "text-purple-400" : "text-gray-600")} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className={clsx("font-bold tracking-wider", isSelected ? "text-white" : "text-purple-300")}>
                        {item.label}
                      </span>
                      {isSelected && (
                        <span className="text-[7px] text-purple-300/80 font-bold bg-purple-950/60 border border-purple-800/40 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          SELECT <CornerDownLeft className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] text-gray-500 mt-0.5 truncate leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer controls */}
        <div className="px-4 py-2 bg-black/40 border-t border-purple-900/30 flex justify-between items-center text-[8px] text-purple-400/60">
          <span>AixAria // COMMAND DECK CONTROL</span>
          <div className="flex gap-3">
            <span>↑↓ NAVIGATION</span>
            <span>⏎ SELECTION</span>
          </div>
        </div>
      </div>
    </div>
  );
}
