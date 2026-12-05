// The full-page error layout: the status as a figure, what happened, and
// what you can do next. No router hooks here, so the ErrorBoundary (which can
// sit outside the router) can use it too.

interface ErrorPageProps {
  /** e.g. "404"; omitted for errors with no HTTP status */
  code?: string;
  title: string;
  message: string;
  /** Buttons, primary last */
  actions: React.ReactNode;
  /** Extra detail below the message, e.g. the error text in development */
  detail?: React.ReactNode;
}

export function ErrorPage({ code, title, message, actions, detail }: ErrorPageProps) {
  return (
    <main className="desk flex items-center justify-center min-h-full h-full px-4 py-16">
      <div className="stock-card w-full max-w-md p-8">
        {code && (
          <p className="fig text-sm mb-3" style={{ color: "var(--color-muted)" }}>
            Error {code}
          </p>
        )}
        <h1 className="text-2xl font-semibold mb-2" style={{ color: "var(--color-ink)" }}>
          {title}
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
          {message}
        </p>
        {detail}
        <div className="flex flex-wrap gap-3 mt-8">{actions}</div>
      </div>
    </main>
  );
}
