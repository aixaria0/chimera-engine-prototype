import React from 'react';
import { loginWithGoogle } from '../lib/firebase';
import { Orbit } from 'lucide-react';

export function Auth() {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#030005] text-purple-300 font-mono relative overflow-hidden void-bg">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,_#2d0a45_0%,_#000_80%)] opacity-50 pointer-events-none"></div>
      
      <div className="z-10 flex flex-col items-center gap-8 glass p-12 rounded-2xl border border-purple-500/20 shadow-[0_0_50px_rgba(139,92,246,0.15)]">
        <div className="flex items-center gap-4">
          <Orbit className="w-12 h-12 text-purple-500 pulse-q" />
          <h1 className="text-3xl font-bold tracking-[0.2em] text-white glitch-text" data-text="AixAria // CHIMERA">AixAria // CHIMERA</h1>
        </div>
        
        <div className="text-xs text-gray-400 tracking-widest text-center max-w-md">
          UNAUTHORIZED ACCESS DETECTED.<br/>
          AUTHENTICATION REQUIRED TO INITIALIZE NEURAL LINK.
        </div>

        <button 
          onClick={loginWithGoogle}
          className="mt-4 px-8 py-3 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/50 rounded text-white tracking-widest transition-all hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] touch-btn"
        >
          INITIALIZE HANDSHAKE (GOOGLE)
        </button>
      </div>
    </div>
  );
}
