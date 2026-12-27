import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portal runtime error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-white text-[#141414]">
          <div className="max-w-md w-full border border-neutral-200 p-8 text-center space-y-4">
            <h1 className="text-xl font-bold">केही प्राविधिक समस्या देखियो</h1>
            <p className="text-sm text-neutral-600">
              पृष्ठ पुनः लोड गरी प्रयास गर्नुहोस्।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 text-sm font-medium bg-[#141414] text-white cursor-pointer"
            >
              पृष्ठ रिफ्रेस गर्नुहोस्
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
