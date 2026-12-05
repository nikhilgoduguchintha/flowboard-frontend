import { cn } from "../../lib/utils";
import { useProject } from "../../hooks/useProject";
import { formatIssueKey } from "../../utils/issueKey";

interface IssueKeyProps {
  /** The issue's project; its real key (e.g. FLOW) is read from the cached project */
  projectId: string;
  issueNumber: number;
  className?: string;
}

// Shows an issue's key, e.g. FLOW-12. The project query is already cached by
// the project page, so this does not add a request; until the key is known
// it shows #12 rather than a made-up prefix.
export function IssueKey({ projectId, issueNumber, className }: IssueKeyProps) {
  const { data: project } = useProject(projectId);
  const key = project?.key
    ? formatIssueKey(project.key, issueNumber)
    : `#${issueNumber}`;

  return (
    <span
      className={cn("fig text-xs", className)}
      style={{ color: "var(--color-muted)" }}
    >
      {key}
    </span>
  );
}
