import { useState } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { projectsApi } from "../../api/projects.api";
import { Avatar } from "../ui/Avatar";
import { Spinner } from "../ui/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { cn } from "../../lib/utils";

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams();
  // Start collapsed on narrow screens so the board keeps its width
  const [collapsed, setCollapsed] = useState(
    () => window.matchMedia("(max-width: 768px)").matches
  );

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.getAll,
  });

  return (
    <aside
      className={cn("flex flex-col h-full flex-shrink-0", collapsed ? "w-14" : "w-60")}
      style={{
        backgroundColor: "var(--color-paper-2)",
        borderRight: "1px solid var(--color-rule)",
      }}
    >
      {/* Wordmark + collapse */}
      <div className="flex items-center justify-between h-14 px-3 flex-shrink-0">
        {!collapsed && (
          <span
            className="text-base font-semibold pl-2"
            style={{ color: "var(--color-ink)", letterSpacing: "-0.01em" }}
          >
            FlowBoard
          </span>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="row-btn ml-auto flex items-center justify-center w-8 h-8 rounded-md"
          style={{ color: "var(--color-muted)" }}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex flex-col gap-0.5 px-2 pb-3 flex-shrink-0" aria-label="Main">
        <SidebarItem
          icon={<LayoutDashboard className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />}
          label="Dashboard"
          collapsed={collapsed}
          active={location.pathname === "/dashboard"}
          onClick={() => navigate("/dashboard")}
        />
      </nav>

      {/* Projects list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {!collapsed && (
          <p
            className="text-xs font-medium px-2 mt-2 mb-2"
            style={{ color: "var(--color-muted)" }}
          >
            Projects
          </p>
        )}

        {isLoading && (
          <div className="flex justify-center py-4">
            <Spinner size="sm" />
          </div>
        )}

        <div className="flex flex-col gap-0.5">
          {projects?.map((project) => (
            <SidebarItem
              key={project.id}
              icon={
                <span
                  className="fig w-5 h-5 rounded text-xs flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: "var(--color-cotton)",
                    color: "var(--color-ink-2)",
                    boxShadow: "var(--edge-stock)",
                  }}
                  aria-hidden="true"
                >
                  {project.key[0]}
                </span>
              }
              label={project.name}
              collapsed={collapsed}
              active={projectId === project.id}
              onClick={() => navigate(`/project/${project.id}`)}
            />
          ))}
        </div>
      </div>

      {/* User profile */}
      {user && (
        <div
          className="flex items-center gap-2 px-3 py-3 flex-shrink-0"
          style={{ borderTop: "1px solid var(--color-rule)" }}
        >
          <Avatar name={user.name} handle={user.user_handle} avatarUrl={user.avatar_seed} size="sm" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p
                className="text-xs font-medium truncate"
                style={{ color: "var(--color-ink)" }}
              >
                {user.name}
              </p>
              <p className="text-xs truncate" style={{ color: "var(--color-muted)" }}>
                @{user.user_handle}
              </p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={logout}
              className="row-btn flex items-center justify-center w-8 h-8 rounded-md flex-shrink-0"
              style={{ color: "var(--color-muted)" }}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </aside>
  );
}

// ─── Sidebar Item ─────────────────────────────────────────────────────────────

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  collapsed: boolean;
  active: boolean;
  onClick: () => void;
}

function SidebarItem({
  icon,
  label,
  collapsed,
  active,
  onClick,
}: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "row-btn flex items-center gap-2.5 w-full h-8 px-2 rounded-md",
        "text-sm text-left",
        collapsed && "justify-center"
      )}
      style={{
        backgroundColor: active ? "var(--color-paper-3)" : undefined,
        color: active ? "var(--color-ink)" : "var(--color-ink-2)",
        fontWeight: active ? 500 : 400,
      }}
      title={collapsed ? label : undefined}
    >
      {icon}
      {!collapsed && <span className="truncate">{label}</span>}
    </button>
  );
}
