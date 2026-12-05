import { Component } from "react";
import type { ReactNode, ErrorInfo } from "react";
import { Button } from "../ui/Button";
import { ErrorPage } from "./ErrorPage";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {}

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex">
          <ErrorPage
            title="Something went wrong"
            message="This screen hit an unexpected error. Try again, or reload the page if it keeps happening."
            detail={
              // Error detail: development only
              import.meta.env.DEV && this.state.error ? (
                <pre
                  className="fig text-xs mt-4 p-3 rounded-md overflow-auto max-h-32 whitespace-pre-wrap"
                  style={{
                    backgroundColor: "var(--color-paper-2)",
                    color: "var(--color-error)",
                    boxShadow: "var(--press-groove)",
                  }}
                >
                  {this.state.error.message}
                </pre>
              ) : undefined
            }
            actions={
              <>
                <Button variant="secondary" onClick={this.handleReset}>
                  Try again
                </Button>
                <Button onClick={this.handleReload}>Reload page</Button>
              </>
            }
          />
        </div>
      );
    }

    return this.props.children;
  }
}
