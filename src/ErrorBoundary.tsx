import React, { Component, ErrorInfo, ReactNode } from "react"

class BoundaryBase extends Component<
  { children: ReactNode; label?: string },
  { error: Error | null; errorStack: string | null; componentStack: string | null }
> {
  state = {
    error: null as Error | null,
    errorStack: null as string | null,
    componentStack: null as string | null,
  }

  static getDerivedStateFromError(error: Error) {
    return { error, errorStack: error.stack ?? null }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.setState({ componentStack: info.componentStack ?? null })
    console.error("[ErrorBoundary]", this.props.label, error, info.componentStack)
  }

  render() {
    const { error, errorStack, componentStack } = this.state
    if (error) {
      return (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            overflow: "auto",
            background: "darkred",
            color: "white",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            padding: 20,
            boxSizing: "border-box",
            zIndex: 99999,
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <strong style={{ fontSize: 18 }}>
            Something went wrong{this.props.label ? " (" + this.props.label + ")" : ""}!
          </strong>
          <pre style={{ margin: 10, fontSize: 13, lineHeight: 1.4, whiteSpace: "pre-wrap" }}>
            {error.message}
          </pre>
          <strong>Stack trace:</strong>
          <pre style={{ margin: 10, fontSize: 12, whiteSpace: "pre-wrap", color: "#ffd7d7" }}>
            {errorStack || componentStack || "no stack captured"}
          </pre>
          <button
            onClick={() =>
              this.setState({ error: null, errorStack: null, componentStack: null })
            }
            style={{
              marginTop: 8,
              padding: "8px 16px",
              border: "2px solid white",
              borderRadius: 8,
              background: "transparent",
              color: "white",
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export function ErrorBoundary({ children, label }: { children: ReactNode; label?: string }) {
  return <BoundaryBase label={label}>{children}</BoundaryBase>
}

export function WorkErrorBoundary({ children }: { children: ReactNode }) {
  return <BoundaryBase label="Work section">{children}</BoundaryBase>
}