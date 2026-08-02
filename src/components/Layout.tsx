import React, { useState, useEffect } from 'react';
import { Orbit, Activity, TrendingUp, BookOpen, Crown, MessageSquare, Cpu, LogOut, Sparkles, HelpCircle, Terminal } from 'lucide-react';
import { logout } from '../lib/firebase';
import { clsx } from 'clsx';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { DiagnosticDashboardModal } from './DiagnosticDashboardModal';

interface LayoutProps {
  children: React.ReactNode;
  activeModule: string;
  setActiveModule: (m: string) => void;
}

export function Layout({ children, activeModule, setActiveModule }: LayoutProps) {
  const [neuralGlowEnabled, setNeuralGlowEnabled] = useState<boolean>(true);
  const [systemStatusToast, setSystemStatusToast] = useState<{ message: string; type: 'success' | 'warning' | 'info' }>({
    message: 'VQE THREAD POOL: 16 WORKERS SYNCHRONIZED',
    type: 'success'
  });

  useEffect(() => {
    const statuses: { message: string; type: 'success' | 'warning' | 'info' }[] = [
      { message: 'VQE THREAD POOL: 16 WORKERS SYNCHRONIZED', type: 'success' },
      { message: 'MEMORY BUFFER: OPTIMAL (12.4 MB FLUSHED)', type: 'info' },
      { message: 'GOSSIP MESH PING: 0.42ms (ZERO PACKET LOSS)', type: 'success' },
      { message: 'VQE LOAD SPIKE: 1,420 GFLOPS BALANCED', type: 'warning' },
      { message: 'BRST VACUUM DECAY: δS = 0.0014 (STABLE)', type: 'info' }
    ];

    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % statuses.length;
      setSystemStatusToast(statuses[idx]);
    }, 6000);

    return () => clearInterval(interval);
  }, []);
  const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false);
  const [showDiagnosticModal, setShowDiagnosticModal] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open modal on '?' (Shift + /) when not typing in an input/textarea
      const target = e.target as HTMLElement;
      if (e.key === '?' && target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setShowShortcutsModal(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { id: 'dashboard', icon: Activity, label: 'ENGINE', shortLabel: 'Engine' },
    { id: 'quantum_sim', icon: Cpu, label: 'QISKIT SIMULATOR', shortLabel: 'Qiskit' },
    { id: 'eth_predict', icon: TrendingUp, label: 'ETH PREDICTOR', shortLabel: 'ETH' },
    { id: 'chat', icon: MessageSquare, label: 'NEURAL CHAT', shortLabel: 'Chat' },
    { id: 'tutorial', icon: BookOpen, label: 'TUTORIAL & SPEC', shortLabel: 'Docs' },
    { id: 'subscription', icon: Crown, label: 'EXPERT PRO', shortLabel: 'Pro' },
  ];

  return (
    <div className="flex flex-col h-screen bg-[#030005] text-gray-300 font-mono overflow-hidden void-bg select-none relative">
      
      {/* GLOBAL NEURAL GLOW POST-PROCESSING BACKDROP OVERLAY */}
      {neuralGlowEnabled && (
        <div 
          className="fixed inset-0 pointer-events-none z-10 transition-all duration-700 mix-blend-screen"
          style={{
            background: 'radial-gradient(circle at 50% 40%, rgba(168, 85, 247, 0.14) 0%, rgba(56, 189, 248, 0.05) 50%, rgba(3, 0, 5, 0) 80%)',
            backdropFilter: 'contrast(106%) saturate(115%)'
          }}
        />
      )}

      {/* HEADER */}
      <header className="h-14 px-3 md:px-4 border-b border-purple-900/30 flex justify-between items-center z-20 bg-black/70 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2 md:gap-3">
          <Orbit className="w-5 h-5 text-purple-400 pulse-q shrink-0" />
          <h1 className="text-xs md:text-sm font-bold tracking-[0.15em] md:tracking-[0.2em] text-white glitch-text truncate max-w-[180px] sm:max-w-none" data-text="AixAria // CHIMERA ENGINE">
            AixAria // CHIMERA ENGINE
          </h1>
        </div>
        <div className="flex items-center gap-2 md:gap-3 text-[9px] font-mono text-purple-300">
          
          {/* NEURAL GLOW TOGGLE BUTTON */}
          <button
            onClick={() => setNeuralGlowEnabled(!neuralGlowEnabled)}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[8px] font-bold transition-all ${
              neuralGlowEnabled 
                ? 'bg-purple-950/80 border-purple-400/80 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.4)]' 
                : 'bg-black/60 border-gray-800 text-gray-500 hover:text-gray-300'
            }`}
            title="Toggle Global Neural Glow Post-Processing Backdrop Effect"
          >
            <Sparkles className={`w-3 h-3 ${neuralGlowEnabled ? 'text-cyan-300 animate-spin' : 'text-gray-500'}`} />
            <span>NEURAL GLOW {neuralGlowEnabled ? 'ON' : 'OFF'}</span>
          </button>

          {/* Non-Intrusive Header System Status Toast Badge */}
          <div className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[8px] font-bold transition-all ${
            systemStatusToast.type === 'warning'
              ? 'bg-amber-950/90 border-amber-500/80 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
              : systemStatusToast.type === 'info'
              ? 'bg-sky-950/90 border-sky-500/80 text-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.3)]'
              : 'bg-emerald-950/90 border-emerald-500/80 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping"></span>
            <span>SYSTEM: {systemStatusToast.message}</span>
          </div>

          <div className="hidden md:flex flex-col items-end">
            <span className="opacity-60">OPERATIONAL STATUS</span>
            <span className="text-white font-bold">OMEGA PRIORITY</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 bg-purple-950/60 border border-purple-800/40 rounded-md">
            <div id="live-indicator" className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-[8px] text-emerald-300 font-bold hidden xs:inline">ONLINE</span>
          </div>

          {/* Diagnostic Error Log Dashboard Button */}
          <button
            onClick={() => setShowDiagnosticModal(true)}
            className="p-2 hover:bg-purple-900/40 rounded-lg text-purple-300 hover:text-white border border-purple-800/50 hover:border-purple-500 transition-all flex items-center gap-1 shadow-sm"
            title="Local Diagnostic Error Dashboard"
          >
            <Terminal className="w-4 h-4 text-purple-400" />
          </button>

          {/* Persistent Keyboard Shortcuts Help Button */}
          <button
            onClick={() => setShowShortcutsModal(true)}
            className="p-2 hover:bg-purple-900/40 rounded-lg text-purple-300 hover:text-white border border-purple-800/50 hover:border-purple-500 transition-all flex items-center gap-1 shadow-sm"
            title="Keyboard Shortcuts Deck (?)"
          >
            <HelpCircle className="w-4 h-4 text-purple-400" />
          </button>

          <button 
            onClick={logout} 
            className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors flex items-center gap-1" 
            title="Disconnect"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Diagnostic Dashboard Modal */}
      <DiagnosticDashboardModal
        isOpen={showDiagnosticModal}
        onClose={() => setShowDiagnosticModal(false)}
      />

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
        setActiveModule={setActiveModule}
      />

      {/* BODY WITH DESKTOP SIDEBAR + MAIN CONTENT */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* DESKTOP SIDEBAR (md:flex) */}
        <nav className="hidden md:flex w-16 border-r border-purple-900/30 bg-black/50 backdrop-blur-md flex-col items-center py-4 gap-4 shrink-0 z-20">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={clsx(
                "p-3 rounded-xl transition-all relative group flex items-center justify-center",
                activeModule === item.id 
                  ? "bg-purple-500/20 text-purple-300 shadow-[0_0_15px_rgba(139,92,246,0.3)]" 
                  : "text-gray-500 hover:text-purple-400 hover:bg-white/5"
              )}
              title={item.label}
            >
              <item.icon className="w-5 h-5" />
              {activeModule === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-purple-500 rounded-r-full shadow-[0_0_10px_#8b5cf6]"></div>
              )}
              {/* Tooltip on hover */}
              <div className="absolute left-16 px-2.5 py-1 bg-purple-950/90 border border-purple-700/60 text-purple-200 text-[10px] font-bold rounded shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                {item.label}
              </div>
            </button>
          ))}
        </nav>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 relative flex flex-col p-2 md:p-3 gap-2 overflow-hidden pb-16 md:pb-3">
          {children}
        </main>

        {/* MOBILE BOTTOM NAVIGATION BAR (md:hidden) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-black/90 backdrop-blur-xl border-t border-purple-900/40 flex items-center justify-around px-1 z-40">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={clsx(
                  "flex flex-col items-center justify-center w-full h-full py-1 px-0.5 transition-all text-center",
                  isActive ? "text-purple-300 font-bold" : "text-gray-500 hover:text-gray-300"
                )}
              >
                <div className={clsx("p-1 rounded-lg transition-all", isActive && "bg-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.4)]")}>
                  <Icon className={clsx("w-4 h-4", isActive ? "text-purple-300" : "text-gray-400")} />
                </div>
                <span className="text-[8px] tracking-tight mt-0.5 truncate max-w-[52px]">{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
