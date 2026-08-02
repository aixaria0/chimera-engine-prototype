import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, Zap, ShieldAlert, Heart, Activity } from 'lucide-react';

interface AuthWarningProps {
  tokenTimeLeft: number | null;
  showWarning: boolean;
  isSimulated: boolean;
  onReauthenticate: () => void;
  onKeepAlive: () => Promise<void>;
  onTriggerSimulation: () => void;
}

export function AuthWarning({
  tokenTimeLeft,
  showWarning,
  isSimulated,
  onReauthenticate,
  onKeepAlive,
  onTriggerSimulation,
}: AuthWarningProps) {
  // Silent background token monitor - returns null to prevent distracting pop-ups
  return null;
}
