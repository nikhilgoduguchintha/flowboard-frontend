import { useEffect, useId } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_STYLES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
  className,
}: ModalProps) {
  // Close on Escape key
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const titleId = useId();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--backdrop)" }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          "stock-card relative w-full flex flex-col max-h-[90vh]",
          SIZE_STYLES[size],
          className
        )}
        style={{ boxShadow: "var(--edge-stock), var(--cast-stock-lift)" }}
      >
        {/* Header */}
        {title && (
          <div
            className="flex items-center justify-between gap-4 pl-6 pr-4 h-14 flex-shrink-0"
            style={{ borderBottom: "1px solid var(--color-rule)" }}
          >
            <h2 id={titleId} className="text-base font-semibold" style={{ color: "var(--color-ink)" }}>
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="row-btn flex items-center justify-center w-8 h-8 rounded-md"
              style={{ color: "var(--color-muted)" }}
              aria-label="Close"
            >
              <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="overflow-y-auto flex-1 px-6 py-5 pb-6">{children}</div>
      </div>
    </div>
  );
}
