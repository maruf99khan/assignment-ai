import { Component } from "react";

/**
 * Last line of defence: any render error shows a readable screen with the
 * actual error message instead of a silent white page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    const message =
      this.state.error?.response?.data?.message || this.state.error?.message || "Something went wrong";

    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-6">
        <div className="w-full max-w-md rounded-2xl border border-ink/10 bg-white p-8 text-center shadow-soft">
          <p className="font-display text-3xl font-semibold text-ink">Something broke</p>
          <p className="mt-2 text-sm text-ink-soft">
            The app hit an unexpected error. Your data is safe — reload to continue.
          </p>
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 font-mono text-xs text-red-700">
            {message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 w-full rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink/85"
          >
            Reload the app
          </button>
        </div>
      </div>
    );
  }
}
