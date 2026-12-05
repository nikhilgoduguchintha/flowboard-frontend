import { Link } from "react-router-dom";

interface AuthShellProps {
  /** What this page does, e.g. "Sign in to FlowBoard" */
  title: string;
  subtitle: string;
  children: React.ReactNode;
  /** Shown above the title, e.g. the user's photo on onboarding */
  lead?: React.ReactNode;
  /** The line under the card, e.g. the switch between sign in and sign up */
  footer?: { prompt: string; linkLabel: string; to: string };
}

// The sign-in and sign-up pages: a cotton card on the desk.
export function AuthShell({ title, subtitle, children, lead, footer }: AuthShellProps) {
  return (
    <main className="desk flex items-center justify-center min-h-screen px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6">
          <p className="text-base font-semibold mb-6" style={{ color: "var(--color-ink)", letterSpacing: "-0.01em" }}>
            FlowBoard
          </p>
          {lead}
          <h1 className="text-2xl font-semibold" style={{ color: "var(--color-ink)" }}>
            {title}
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "var(--color-muted)" }}>
            {subtitle}
          </p>
        </div>

        <div className="stock-card p-6">{children}</div>

        {footer && (
          <p className="text-sm mt-5" style={{ color: "var(--color-muted)" }}>
            {footer.prompt}{" "}
            <Link to={footer.to} className="link-quiet font-medium">
              {footer.linkLabel}
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
