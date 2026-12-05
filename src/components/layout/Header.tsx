import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { projectsApi } from "../../api/projects.api";
import { Avatar } from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";
import { Search } from "lucide-react";
import { ProjectNav } from "./ProjectNav";
import { SearchPalette } from "./SearchPalette";

export function Header() {
  const { user } = useAuth();
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);

  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectsApi.getOne(projectId!),
    enabled: !!projectId,
  });

  // Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    if (!projectId) return;
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [projectId]);

  return (
    <>
      <header
        className="flex flex-col flex-shrink-0"
        style={{
          backgroundColor: "var(--color-paper)",
          borderBottom: "1px solid var(--color-rule)",
        }}
      >
        {/* Top bar */}
        <div className="flex items-center gap-4 px-4 h-14">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-1 min-w-0">
            <button
              onClick={() => navigate("/dashboard")}
              className="row-btn text-sm truncate rounded px-1 -mx-1"
              style={{ color: "var(--color-muted)" }}
            >
              Dashboard
            </button>
            {project && (
              <>
                <span aria-hidden="true" style={{ color: "var(--color-rule-2)" }}>/</span>
                <span
                  className="text-sm font-semibold truncate"
                  aria-current="page"
                  style={{ color: "var(--color-ink)" }}
                >
                  {project.name}
                </span>
              </>
            )}
          </nav>

          {/* Search trigger */}
          {projectId && (
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden md:flex items-center gap-2 h-8 pl-2.5 pr-1.5 rounded-md text-sm"
              style={{
                backgroundColor: "var(--color-paper-2)",
                color: "var(--color-muted)",
                boxShadow: "var(--press-groove)",
                minWidth: "200px",
              }}
              aria-label="Search issues"
              aria-keyshortcuts="Meta+K Control+K"
            >
              <Search className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1 text-left text-xs">Search issues</span>
              <kbd
                className="text-xs px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: "var(--color-cotton)",
                  color: "var(--color-ink-2)",
                  boxShadow: "var(--edge-stock)",
                }}
              >
                ⌘K
              </kbd>
            </button>
          )}

          {/* User avatar */}
          {user && (
            <Avatar name={user.name} handle={user.user_handle} avatarUrl={user.avatar_seed} size="sm" />
          )}
        </div>

        {/* Project nav tabs */}
        {projectId && <ProjectNav projectId={projectId} />}
      </header>

      {/* Search palette */}
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
