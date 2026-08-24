import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, RotateCcw, ShieldAlert } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  sectionName?: string;
  onReset?: () => void;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  isRecovering: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
    isRecovering: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('TourBots ErrorBoundary caught an exception:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleTryAgain = (): void => {
    this.setState({ isRecovering: true });
    setTimeout(() => {
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        isRecovering: false,
      });
      if (this.props.onReset) {
        this.props.onReset();
      }
    }, 400);
  };

  private handleReturnToDashboard = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      isRecovering: false,
    });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.href = window.location.pathname;
    }
  };

  private handleRefreshPage = (): void => {
    window.location.reload();
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          id="error-boundary-recovery-screen"
          className="min-h-[400px] w-full flex items-center justify-center p-6 bg-stone-900/50 rounded-3xl border border-stone-800 my-4 animate-fade-in text-white"
        >
          <div className="max-w-lg w-full bg-stone-950/90 backdrop-blur-md rounded-3xl p-8 border border-stone-800 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <ShieldAlert className="w-8 h-8 animate-pulse" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
                {this.props.sectionName || 'Application Safety Shield'}
              </span>
              <h2 className="text-2xl font-black text-white tracking-tight">
                {this.props.fallbackTitle || 'Something went wrong.'}
              </h2>
              <p className="text-xs text-stone-400 leading-relaxed max-w-sm mx-auto">
                The application encountered an unexpected issue, but all your data and preferences have been preserved. Please try one of the recovery actions below.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-stone-900 rounded-xl border border-stone-800 text-left overflow-hidden">
                <p className="text-[11px] font-mono text-rose-400 truncate">
                  {this.state.error.toString()}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                id="btn-error-try-again"
                onClick={this.handleTryAgain}
                disabled={this.state.isRecovering}
                className="w-full sm:w-auto py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${this.state.isRecovering ? 'animate-spin' : ''}`} />
                {this.state.isRecovering ? 'Recovering...' : 'Try Again'}
              </button>

              <button
                id="btn-error-return-dashboard"
                onClick={this.handleReturnToDashboard}
                className="w-full sm:w-auto py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs rounded-xl border border-stone-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                Return to Dashboard
              </button>

              <button
                id="btn-error-refresh-page"
                onClick={this.handleRefreshPage}
                className="w-full sm:w-auto py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white font-semibold text-xs rounded-xl border border-stone-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
