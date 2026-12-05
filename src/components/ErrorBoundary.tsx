import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean; message: string };

/**
 * Top-level error boundary so unexpected render errors display a calm recovery
 * screen instead of a blank page.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "An unexpected error occurred." };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Syntax ErrorBoundary caught an error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="hero">
          <div className="eyebrow">
            <span className="lang-badge py">Error</span>
            <span>Something went wrong</span>
          </div>
          <h1>We hit an unexpected snag.</h1>
          <p>{this.state.message}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              this.setState({ hasError: false, message: "" });
              window.location.href = "/";
            }}
          >
            Reload home
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
