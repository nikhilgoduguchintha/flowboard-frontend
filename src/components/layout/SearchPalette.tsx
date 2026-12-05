import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { issuesApi } from "../../api/issues.api";
import { useIssueFilters } from "../../hooks/useIssueFilters";
import { useParams } from "react-router-dom";
import type { Issue } from "../../types";
import { IssueKey } from "../ui/IssueKey";
import { getStatusColors, STATUS_LABELS } from "../../utils/statusColors";
import { useDebounce } from "../../hooks/useDebounce";

// ─── Result item ──────────────────────────────────────────────────────────────

function SearchResult({
  issue,
  isActive,
  onClick,
}: {
  issue: Issue;
  isActive: boolean;
  onClick: () => void;
}) {
  const status = getStatusColors(issue.status);
  const assigneeName = issue.assignee?.name ?? null;

  return (
    <div
      onClick={onClick}
      className="row-btn flex items-center gap-3 px-4 h-11 cursor-pointer"
      style={{
        backgroundColor: isActive ? "var(--color-paper-3)" : undefined,
        boxShadow: isActive ? "inset 2px 0 0 var(--color-ink)" : undefined,
      }}
    >
      {/* Issue key */}
      <IssueKey
        projectId={issue.project_id}
        issueNumber={issue.issue_number}
        className="flex-shrink-0 w-16 truncate"
      />

      {/* Title */}
      <span
        className="flex-1 text-sm truncate"
        style={{ color: "var(--text-primary)" }}
      >
        {issue.title}
      </span>

      {/* Assignee */}
      {assigneeName && (
        <span
          className="text-xs flex-shrink-0 hidden sm:block"
          style={{ color: "var(--text-tertiary)" }}
        >
          {assigneeName}
        </span>
      )}

      {/* Status badge */}
      <span
        className="tag flex-shrink-0"
        style={{ color: status.text, borderColor: status.border }}
      >
        {STATUS_LABELS[issue.status]}
      </span>
    </div>
  );
}

// ─── Main palette ─────────────────────────────────────────────────────────────

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function SearchPalette({ open, onClose }: SearchPaletteProps) {
  const { projectId } = useParams();
  const { setIssueId } = useIssueFilters();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 800);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  // Search query — debounced via staleTime
  const { data: results, isFetching } = useQuery({
    queryKey: ["search", projectId, debouncedQuery],
    queryFn: () => issuesApi.search(projectId!, debouncedQuery),
    enabled: !!projectId && debouncedQuery.trim().length >= 2,
    staleTime: 30_000, // consider fresh for 30 seconds
    gcTime: 2 * 60 * 1000, // remove from cache after 2 minutes
  });

  const issues = results ?? [];

  // Reset active index when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [issues.length]);

  const handleSelect = useCallback(
    (issue: Issue) => {
      setIssueId(issue.id);
      onClose();
    },
    [setIssueId, onClose]
  );

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, issues.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && issues[activeIndex]) {
        handleSelect(issues[activeIndex]);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, issues, activeIndex, handleSelect, onClose]);

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.children[activeIndex] as HTMLElement;
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--backdrop)" }}
        onClick={onClose}
      />

      {/* Palette */}
      <div
        className="relative w-full max-w-xl mx-4 overflow-hidden"
        style={{
          backgroundColor: "var(--color-cotton)",
          borderRadius: "var(--radius-card)",
          boxShadow: "var(--edge-stock), var(--cast-stock-lift)",
        }}
      >
        {/* Search input */}
        <div
          className="flex items-center gap-3 px-4 py-3.5"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          {/* Search icon */}
          <svg
            className="w-4 h-4 flex-shrink-0"
            style={{ color: "var(--text-tertiary)" }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>

          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search issues"
            aria-label="Search issues"
            className="flex-1 text-sm bg-transparent focus:outline-none"
            style={{ color: "var(--text-primary)" }}
          />

          {/* Loading spinner */}
          {isFetching && (
            <svg
              className="w-4 h-4 animate-spin motion-reduce:animate-none flex-shrink-0"
              style={{ color: "var(--text-tertiary)" }}
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8z"
              />
            </svg>
          )}

          {/* Escape hint */}
          <kbd
            className="text-xs px-1.5 py-0.5 rounded hidden sm:block"
            style={{
              backgroundColor: "var(--surface-alt)",
              color: "var(--text-tertiary)",
              border: "1px solid var(--border)",
            }}
          >
            esc
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="overflow-y-auto max-h-80">
          {query.trim().length === 0 && (
            <div className="px-4 py-8 text-center">
              <p
                className="text-sm"
                style={{ color: "var(--text-tertiary)" }}
              >
                Type to search issues
              </p>
            </div>
          )}

          {query.trim().length > 0 && !isFetching && issues.length === 0 && (
            <div className="px-4 py-8 text-center">
              <p
                className="text-sm"
                style={{ color: "var(--text-tertiary)" }}
              >
                No issues found for "{query}"
              </p>
            </div>
          )}

          {issues.map((issue, i) => (
            <SearchResult
              key={issue.id}
              issue={issue}
              isActive={i === activeIndex}
              onClick={() => handleSelect(issue)}
            />
          ))}
        </div>

        {/* Footer hint */}
        {issues.length > 0 && (
          <div
            className="flex items-center gap-4 px-4 py-2"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <span
              className="text-xs"
              style={{ color: "var(--text-tertiary)" }}
            >
              <kbd className="font-mono">↑↓</kbd> navigate
            </span>
            <span
              className="text-xs"
              style={{ color: "var(--text-tertiary)" }}
            >
              <kbd className="font-mono">↵</kbd> open
            </span>
            <span
              className="text-xs"
              style={{ color: "var(--text-tertiary)" }}
            >
              <kbd className="font-mono">esc</kbd> close
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
