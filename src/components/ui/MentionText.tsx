import { Fragment } from "react";

// "@handle" at the start or after whitespace — same rule the backend uses
const MENTION = /(^|\s)@([A-Za-z0-9_-]{3,20})/g;

interface MentionTextProps {
  text: string;
  // Lowercase handles of project members; only these are highlighted, so a
  // typo or a non-member's handle stays plain text (it notified no one)
  handles: Set<string>;
}

export function MentionText({ text, handles }: MentionTextProps) {
  const parts: React.ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(MENTION)) {
    const [, lead, handle] = match;
    if (!handles.has(handle.toLowerCase())) continue;

    const at = match.index + lead.length; // position of "@"
    parts.push(text.slice(last, at));
    parts.push(
      <span
        key={at}
        className="font-medium rounded px-0.5"
        style={{
          color: "rgb(var(--accent))",
          backgroundColor: "rgb(var(--accent-light))",
        }}
      >
        @{handle}
      </span>
    );
    last = at + 1 + handle.length;
  }
  parts.push(text.slice(last));

  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{p}</Fragment>
      ))}
    </>
  );
}
