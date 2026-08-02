import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full w-full bg-black text-red-500 font-mono p-4">
          <h1 className="text-2xl mb-4 glitch-text" data-text="SYSTEM FAILURE">SYSTEM FAILURE</h1>
          <div className="bg-red-900/20 border border-red-500/50 p-4 rounded max-w-2xl overflow-auto">
            <pre className="text-xs">{this.state.error?.message}</pre>
          </div>
          <button 
            className="mt-4 px-4 py-2 border border-red-500 hover:bg-red-500/20 transition-colors"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            REBOOT SYSTEM
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
