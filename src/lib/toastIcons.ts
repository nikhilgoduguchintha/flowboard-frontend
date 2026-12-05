import { createElement } from "react";
import { Bell, Info, TriangleAlert } from "lucide-react";

// Line icons for toasts, in place of emoji. Colour comes from a token.
const icon = (Icon: typeof Info, color: string) =>
  createElement(Icon, {
    width: 18,
    height: 18,
    strokeWidth: 1.75,
    style: { color, flexShrink: 0 },
    "aria-hidden": true,
  });

export const toastIcons = {
  warning: icon(TriangleAlert, "var(--color-warning)"),
  info: icon(Info, "var(--color-ink-2)"),
  mention: icon(Bell, "var(--color-ink-2)"),
};
