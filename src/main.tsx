import { StrictMode, useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import "./index.css"
import { ErrorBoundary as AppErrorBoundary } from "./ErrorBoundary"

const root = createRoot(document.getElementById("root")!)

function GlobalErrorBox() {
  const [messages, setMessages] = useState<string[]>([])

  useEffect(() => {
    const push = (label: string, detail: unknown) => {
      const errText =
        detail instanceof Error ? detail.message : String(detail ?? "unknown error")
      const stack = detail instanceof Error ? detail.stack : ""
      setMessages((prev) =>
        prev.length >= 20
          ? prev
          : [...prev, `Global ${label}: ${errText}\n${stack}`]
      )
    }
    const onError = (e: ErrorEvent) => push("Error", e.error || e.message)
    const onRejection = (e: PromiseRejectionEvent) => push("Unhandled Rejection", e.reason)
    window.addEventListener("error", onError)
    window.addEventListener("unhandledrejection", onRejection)
    return () => {
      window.removeEventListener("error", onError)
      window.removeEventListener("unhandledrejection", onRejection)
    }
  }, [])

  if (messages.length === 0) return null

  return (
    <div
      style={{
        position: "fixed",
        top: 10,
        left: 10,
        right: 10,
        maxHeight: "40vh",
        overflow: "auto",
        background: "darkred",
        color: "white",
        padding: "0.75rem 1rem",
        borderRadius: "6px",
        zIndex: 99999,
        fontFamily: "ui-monospace, monospace",
        fontSize: "12px",
        whiteSpace: "pre-wrap",
      }}
    >
      {messages.join("\n\n---\n\n")}
    </div>
  )
}

root.render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)
