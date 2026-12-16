import React from 'react';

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
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F7F8] text-[#111113] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-white border border-neutral-200 p-6 space-y-4">
            <h1 className="font-display text-2xl font-extrabold">
              Something went wrong
            </h1>
            <p className="text-sm text-[#111113]/75">
              Please reload the page to continue browsing CHOKE BURGER.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-xl bg-[#E51919] hover:bg-[#C41414] text-white text-sm font-bold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
