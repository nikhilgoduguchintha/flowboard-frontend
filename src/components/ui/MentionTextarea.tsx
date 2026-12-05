import { useId, useMemo, useRef, useState } from "react";
import { Avatar } from "./Avatar";

export interface MentionCandidate {
  id: string;
  name: string;
  handle: string;
  avatarUrl?: string;
}

interface MentionTextareaProps {
  value: string;
  onChange: (value: string) => void;
  candidates: MentionCandidate[];
  placeholder?: string;
  rows?: number;
}

const MAX_SUGGESTIONS = 6;

// An "@" at the start or after whitespace, followed by what has been typed of
// the handle so far, right before the caret. Same rule the backend uses.
const ACTIVE_MENTION = /(?:^|\s)@([A-Za-z0-9_-]{0,20})$/;

interface ActiveMention {
  query: string;
  start: number; // index of the "@"
  end: number; // caret position
}

function findActiveMention(text: string, caret: number): ActiveMention | null {
  const match = ACTIVE_MENTION.exec(text.slice(0, caret));
  if (!match) return null;
  const query = match[1];
  return { query, start: caret - query.length - 1, end: caret };
}

// Textarea that suggests project members when you type "@", and inserts
// "@handle " for the chosen one.
export function MentionTextarea({
  value,
  onChange,
  candidates,
  placeholder,
  rows = 3,
}: MentionTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [active, setActive] = useState<ActiveMention | null>(null);
  const [highlighted, setHighlighted] = useState(0);
  // Start index of a mention closed with Escape: stays closed while the caret
  // is still in it (React's onSelect re-runs on key events and would reopen it)
  const dismissedAt = useRef<number | null>(null);
  const listId = useId();

  const suggestions = useMemo(() => {
    if (!active) return [];
    const q = active.query.toLowerCase();
    return candidates
      .filter(
        (c) =>
          c.handle.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
      )
      .sort(
        // Handles that start with the query first
        (a, b) =>
          Number(!a.handle.toLowerCase().startsWith(q)) -
          Number(!b.handle.toLowerCase().startsWith(q))
      )
      .slice(0, MAX_SUGGESTIONS);
  }, [active, candidates]);

  const open = active !== null && suggestions.length > 0;

  const updateActive = (text: string, caret: number) => {
    let next = findActiveMention(text, caret);
    if (next && next.start === dismissedAt.current) next = null;
    else if (!next || next.start !== dismissedAt.current) dismissedAt.current = null;
    setActive(next);
    if (next?.query !== active?.query) setHighlighted(0);
  };

  const choose = (candidate: MentionCandidate) => {
    if (!active) return;
    const insert = `@${candidate.handle} `;
    const next = value.slice(0, active.start) + insert + value.slice(active.end);
    onChange(next);
    setActive(null);

    // Put the caret right after the inserted mention
    const caret = active.start + insert.length;
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!open) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlighted((i) => (i + 1) % suggestions.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlighted((i) => (i - 1 + suggestions.length) % suggestions.length);
        break;
      case "Enter":
      case "Tab":
        e.preventDefault();
        choose(suggestions[highlighted] ?? suggestions[0]);
        break;
      case "Escape":
        e.preventDefault();
        // Don't let Escape also close the surrounding panel/modal
        e.stopPropagation();
        dismissedAt.current = active?.start ?? null;
        setActive(null);
        break;
    }
  };

  const optionId = (i: number) => `${listId}-option-${i}`;

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          updateActive(e.target.value, e.target.selectionStart);
        }}
        onKeyDown={onKeyDown}
        // Moving the caret with arrows/clicks can enter or leave a mention
        onSelect={(e) =>
          updateActive(e.currentTarget.value, e.currentTarget.selectionStart)
        }
        onBlur={() => setActive(null)}
        placeholder={placeholder}
        rows={rows}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? optionId(highlighted) : undefined}
        className="w-full px-3 py-2 text-sm rounded-lg resize-none"
        style={{
          backgroundColor: "rgb(var(--surface))",
          color: "rgb(var(--text-primary))",
          border: "1px solid rgb(var(--border))",
        }}
      />

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Mention a project member"
          className="absolute left-0 right-0 top-full mt-1 z-20 py-1 rounded-lg shadow-lg overflow-hidden"
          style={{
            backgroundColor: "rgb(var(--surface))",
            border: "1px solid rgb(var(--border))",
          }}
        >
          {suggestions.map((c, i) => (
            <li
              key={c.id}
              id={optionId(i)}
              role="option"
              aria-selected={i === highlighted}
              // mousedown, not click: keeps focus in the textarea, so its
              // onBlur doesn't close the list before the choice registers
              onMouseDown={(e) => {
                e.preventDefault();
                choose(c);
              }}
              onMouseEnter={() => setHighlighted(i)}
              className="flex items-center gap-2 px-3 py-1.5 cursor-pointer text-sm"
              style={{
                backgroundColor:
                  i === highlighted ? "rgb(var(--accent-light))" : undefined,
              }}
            >
              <Avatar
                name={c.name}
                handle={c.handle}
                avatarUrl={c.avatarUrl}
                size="sm"
              />
              <span style={{ color: "rgb(var(--text-primary))" }}>{c.name}</span>
              <span style={{ color: "rgb(var(--text-tertiary))" }}>
                @{c.handle}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
