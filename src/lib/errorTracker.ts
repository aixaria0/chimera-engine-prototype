export interface DiagnosticErrorLog {
  id: string;
  timestamp: string;
  type: 'UNHANDLED_REJECTION' | 'CONSOLE_ERROR' | 'RUNTIME_ERROR' | 'SIMULATION_FAILURE';
  message: string;
  source?: string;
  stack?: string;
}

type LogListener = (logs: DiagnosticErrorLog[]) => void;

class ErrorTracker {
  private logs: DiagnosticErrorLog[] = [];
  private listeners: LogListener[] = [];
  private maxLogs = 100;
  private originalConsoleError: (...args: any[]) => void;

  constructor() {
    this.originalConsoleError = console.error.bind(console);
    this.loadFromStorage();
    this.initGlobalListeners();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem('diagnostic_error_logs');
      if (stored) {
        this.logs = JSON.parse(stored);
      }
    } catch (e) {
      // Ignore storage parse issues
    }
  }

  private persist() {
    try {
      localStorage.setItem('diagnostic_error_logs', JSON.stringify(this.logs));
    } catch (e) {
      // Ignore storage write issues
    }
  }

  private notify() {
    this.listeners.forEach((listener) => listener([...this.logs]));
  }

  public logError(
    type: DiagnosticErrorLog['type'],
    message: string,
    source?: string,
    stack?: string
  ) {
    const newLog: DiagnosticErrorLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      type,
      message,
      source,
      stack,
    };

    this.logs = [newLog, ...this.logs].slice(0, this.maxLogs);
    this.persist();
    this.notify();
  }

  private initGlobalListeners() {
    if (typeof window === 'undefined') return;

    // Window Error Handler
    window.addEventListener('error', (event) => {
      // Avoid logging noise from non-critical third-party extensions
      if (event.message?.includes('ResizeObserver loop')) return;
      this.logError(
        'RUNTIME_ERROR',
        event.message || 'Script Error',
        event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : 'Window',
        event.error?.stack
      );
    });

    // Unhandled Promise Rejections
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason;
      const message =
        reason instanceof Error
          ? reason.message
          : typeof reason === 'string'
          ? reason
          : JSON.stringify(reason || 'Unhandled Promise Rejection');

      this.logError(
        'UNHANDLED_REJECTION',
        message,
        'Promise',
        reason instanceof Error ? reason.stack : undefined
      );
    });

    // Intercept Console.error
    console.error = (...args: any[]) => {
      this.originalConsoleError(...args);
      const message = args
        .map((a) => (a instanceof Error ? a.message : typeof a === 'object' ? JSON.stringify(a) : String(a)))
        .join(' ');

      // Ignore standard firestore backend fallback messages if offline
      if (message.includes('Could not reach Cloud Firestore backend')) return;

      this.logError('CONSOLE_ERROR', message, 'Console');
    };
  }

  public getLogs(): DiagnosticErrorLog[] {
    return [...this.logs];
  }

  public clearLogs() {
    this.logs = [];
    this.persist();
    this.notify();
  }

  public subscribe(listener: LogListener): () => void {
    this.listeners.push(listener);
    listener([...this.logs]);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const errorTracker = new ErrorTracker();
