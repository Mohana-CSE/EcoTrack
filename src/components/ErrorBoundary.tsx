import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('EcoTrack ErrorBoundary:', error, info.componentStack);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, message: '' });
    window.location.hash = '#/dashboard';
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      let friendly = 'Something interrupted EcoTrack while loading this view.';
      if (this.state.message.includes('Quota exceeded')) {
        friendly = 'Daily Firestore usage quota has been reached. Quota resets at midnight Pacific.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Your account does not have permission for that action. Please sign in and try again.';
      }

      return (
        <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-8 shadow-sm text-center flex flex-col items-center gap-4">
            <h1 className="font-headline text-[22px] font-bold text-deep-forest dark:text-dark-on-surface">
              Unable to render this view
            </h1>
            <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {friendly}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-emerald transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload EcoTrack</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
