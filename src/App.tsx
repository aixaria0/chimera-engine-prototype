/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Auth } from './components/Auth';
import { Layout } from './components/Layout';
import { Dashboard } from './modules/Dashboard';
import { QuantumSim } from './modules/QuantumSim';
import { EthPredictor } from './modules/EthPredictor';
import { Chat } from './modules/Chat';
import { Tutorial } from './modules/Tutorial';
import { Subscription } from './modules/Subscription';
import { CommandPalette } from './components/CommandPalette';
import { AuthWarning } from './components/AuthWarning';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeModule, setActiveModule] = useState('dashboard');

  // Auth warning & simulation states
  const [tokenTimeLeft, setTokenTimeLeft] = useState<number | null>(null);
  const [isSimulated, setIsSimulated] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);

  useEffect(() => {
    const handleThinking = (e: any) => {
      setIsAIThinking(e.detail?.thinking || false);
    };
    window.addEventListener('ai-thinking', handleThinking as EventListener);
    return () => window.removeEventListener('ai-thinking', handleThinking as EventListener);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Monitor Real Firebase Auth Token Expiration
  useEffect(() => {
    if (!user) {
      setTokenTimeLeft(null);
      setShowWarning(false);
      return;
    }

    let intervalId: any;

    const checkTokenExp = async () => {
      if (isSimulated) return; // Skip updating from Firebase if simulated count is running

      try {
        const tokenResult = await user.getIdTokenResult();
        const expTime = new Date(tokenResult.expirationTime).getTime();
        const timeLeftMs = expTime - Date.now();
        const timeLeftSecs = Math.max(0, Math.floor(timeLeftMs / 1000));
        
        setTokenTimeLeft(timeLeftSecs);
        // Warning triggers when under 5 minutes (300 seconds)
        if (timeLeftSecs < 300) {
          setShowWarning(true);
        } else {
          setShowWarning(false);
        }
      } catch (err) {
        console.error("Failed to check token expiration", err);
      }
    };

    checkTokenExp();
    // Check every 10 seconds to save operations/overhead
    intervalId = setInterval(checkTokenExp, 10000);

    return () => clearInterval(intervalId);
  }, [user, isSimulated]);

  // Handle active simulation countdown timer
  useEffect(() => {
    if (!isSimulated || tokenTimeLeft === null) return;

    const timer = setInterval(() => {
      setTokenTimeLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSimulated, tokenTimeLeft]);

  // Sync simulated or real countdown with showWarning state
  useEffect(() => {
    if (tokenTimeLeft !== null && tokenTimeLeft < 300) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  }, [tokenTimeLeft]);

  // Force token refresh (re-authenticates and extends session by 1 hour)
  const handleReauthenticate = async () => {
    if (!user) return;
    try {
      // Force refresh the Firebase ID token
      await user.getIdToken(true);
      setIsSimulated(false);
      
      // Fetch new extended expiration details
      const tokenResult = await user.getIdTokenResult();
      const expTime = new Date(tokenResult.expirationTime).getTime();
      const timeLeftMs = expTime - Date.now();
      
      setTokenTimeLeft(Math.max(0, Math.floor(timeLeftMs / 1000)));
      setShowWarning(false);
    } catch (err) {
      console.error("Failed to re-authenticate session", err);
    }
  };

  // Trigger simulated decay (45 seconds left) for testing
  const handleTriggerSimulation = () => {
    setIsSimulated(true);
    setTokenTimeLeft(45); // Set to 45 seconds (triggers warn automatically since < 300s)
  };

  // Background silent token refresh (Keep Alive Heartbeat)
  const handleKeepAlive = async () => {
    if (!user) return;
    try {
      await user.getIdToken(true);
      setIsSimulated(false);
      const tokenResult = await user.getIdTokenResult();
      const expTime = new Date(tokenResult.expirationTime).getTime();
      const timeLeftMs = expTime - Date.now();
      setTokenTimeLeft(Math.max(0, Math.floor(timeLeftMs / 1000)));
      setShowWarning(false);
    } catch (err) {
      console.error("Keep alive heartbeat failed", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#030005] text-purple-500 font-mono text-xs tracking-widest">
        INITIALIZING AixAria NEURAL LINK...
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard tokenTimeLeft={tokenTimeLeft} />;
      case 'quantum_sim': return <QuantumSim />;
      case 'eth_predict': return <EthPredictor />;
      case 'chat': return <Chat />;
      case 'tutorial': return <Tutorial />;
      case 'subscription': return <Subscription />;
      default: return <Dashboard tokenTimeLeft={tokenTimeLeft} />;
    }
  };

  // Calculate Ghost Decay (Quantum Decoherence) CSS filter based on token expiration TTL
  const getDecoherenceStyle = () => {
    if (tokenTimeLeft === null || tokenTimeLeft >= 300) return {};
    
    // Scale 0% to 85% desaturation as time left drops from 300s to 0s
    const factor = Math.max(0, Math.min(1, (300 - tokenTimeLeft) / 300));
    const desat = Math.floor(factor * 85);
    const contrast = Math.floor(100 + factor * 25);
    const hueShift = Math.floor(factor * 40);

    return {
      filter: `grayscale(${desat}%) contrast(${contrast}%) hue-rotate(${hueShift}deg)`,
      transition: 'filter 1s ease-out'
    };
  };

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-screen overflow-hidden relative" style={getDecoherenceStyle()}>
        {/* Global Scan-Line Animation Overlay during AI Thinking */}
        {isAIThinking && (
          <div className="absolute inset-0 pointer-events-none scan-line anim-scan z-50"></div>
        )}

        {/* Auth status and token warning controls */}
        <AuthWarning 
          tokenTimeLeft={tokenTimeLeft}
          showWarning={showWarning}
          isSimulated={isSimulated}
          onReauthenticate={handleReauthenticate}
          onKeepAlive={handleKeepAlive}
          onTriggerSimulation={handleTriggerSimulation}
        />
        
        {/* Main application container */}
        <Layout activeModule={activeModule} setActiveModule={setActiveModule}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 10, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="h-full w-full flex flex-col"
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </Layout>

        {/* Command deck keyboard switcher */}
        <CommandPalette activeModule={activeModule} setActiveModule={setActiveModule} />
      </div>
    </ErrorBoundary>
  );
}
