import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info.componentStack);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#FAF9F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E8E8F0] rounded-3xl p-6 shadow-xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-[#1E1B4B]">Something went wrong</h2>
              <p className="text-xs text-[#5C5B7A] leading-relaxed">
                Your saved player profiles and progress are safe in local storage. Reload to continue training.
              </p>
            </div>
            {this.state.message && (
              <p className="text-[11px] font-mono bg-[#F4F4F9] text-[#5C5B7A] rounded-xl p-2.5 break-words">
                {this.state.message.slice(0, 180)}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full py-3 rounded-2xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload App</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
