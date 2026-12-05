import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../api/projects.api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { Input } from "../components/ui/Input";
import { Skeleton } from "../components/ui/Skeleton";
import { PageError } from "../components/ui/PageError";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatDistanceToNow } from "date-fns";
import type { Project } from "../types";
import { FolderKanban, Plus } from "lucide-react";
import { FormActions } from "../components/forms/fields";

// ─── Create Project Form Schema ───────────────────────────────
const createProjectSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  key: z
    .string()
    .min(2, "Key must be at least 2 characters")
    .max(10, "Key must be 10 characters or less")
    .regex(
      /^[A-Z][A-Z0-9]+$/,
      "Key must be uppercase letters and numbers only"
    ),
  type: z.enum(["scrum", "kanban"]),
});

type CreateProjectValues = z.infer<typeof createProjectSchema>;

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export function Dashboard() {
  const { user, session } = useAuth();

  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const {
    data: projects,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.getAll,
    enabled: !!session,
  });
  const { mutate: createProject, isPending } = useMutation({
    mutationFn: (values: CreateProjectValues) => projectsApi.create(values),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success(`Project "${project.name}" created`);
      setModalOpen(false);
      navigate(`/project/${project.id}`);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to create project"
      );
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProjectValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { type: "scrum" },
  });

  const onSubmit = (values: CreateProjectValues) => {
    createProject(values);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    reset();
  };

  const count = projects?.length ?? 0;

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: "var(--color-ink)" }}>
            Projects
          </h1>
          {!isLoading && !isError && (
            <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
              {count > 0
                ? `You're a member of ${count} ${count === 1 ? "project" : "projects"}`
                : "You're not in any projects yet"}
            </p>
          )}
        </div>

        {user?.is_manager && count > 0 && (
          <Button
            leftIcon={<Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />}
            onClick={() => setModalOpen(true)}
          >
            New project
          </Button>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          aria-busy="true"
          aria-label="Loading projects"
        >
          {[1, 2, 3].map((i) => (
            <div key={i} className="stock-card p-5">
              <Skeleton className="h-4 w-12 mb-4" />
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-3 w-16 mb-6" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <PageError message="Failed to load projects" onRetry={() => refetch()} />
      )}

      {/* Empty state */}
      {!isLoading && !isError && count === 0 && (
        <div className="stock-card flex flex-col items-center text-center px-6 py-16">
          <FolderKanban
            className="w-6 h-6 mb-4"
            strokeWidth={1.5}
            style={{ color: "var(--color-muted)" }}
            aria-hidden="true"
          />
          <p className="text-base font-semibold mb-1" style={{ color: "var(--color-ink)" }}>
            No projects yet
          </p>
          <p className="text-sm mb-6 max-w-xs" style={{ color: "var(--color-muted)" }}>
            {user?.is_manager
              ? "Create a project to start planning sprints and tracking issues"
              : "Ask a project manager to invite you, then it will show up here"}
          </p>
          {user?.is_manager && (
            <Button
              leftIcon={<Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />}
              onClick={() => setModalOpen(true)}
            >
              Create project
            </Button>
          )}
        </div>
      )}

      {/* Projects grid */}
      {!isLoading && !isError && count > 0 && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects!.map((project) => (
            <li key={project.id}>
              <ProjectCard
                project={project}
                onClick={() => navigate(`/project/${project.id}`)}
              />
            </li>
          ))}
        </ul>
      )}

      {/* Create Project Modal */}
      <Modal open={modalOpen} onClose={handleModalClose} title="Create project" size="sm">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="Project name"
            placeholder="FlowBoard"
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            label="Project key"
            placeholder="FLOW"
            hint="Capital letters and numbers. Starts every issue key, as in FLOW-1"
            error={errors.key?.message}
            {...register("key")}
          />

          <fieldset className="flex flex-col">
            <legend className="text-sm font-medium mb-1.5" style={{ color: "var(--color-ink)" }}>
              Project type
            </legend>
            <div className="choice-group grid-cols-2">
              {(["scrum", "kanban"] as const).map((type) => (
                <label key={type} className="choice">
                  <input type="radio" value={type} {...register("type")} />
                  <span className="text-sm font-medium capitalize" style={{ color: "var(--color-ink)" }}>
                    {type}
                  </span>
                  <span className="text-xs" style={{ color: "var(--color-muted)" }}>
                    {type === "scrum"
                      ? "Sprints, story points, burndown"
                      : "Continuous flow, no sprints"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <FormActions>
            <Button type="button" variant="secondary" onClick={handleModalClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isPending}>
              Create project
            </Button>
          </FormActions>
        </form>
      </Modal>
    </div>
  );
}

// ─── Project Card ─────────────────────────────────────────────────────────────

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="stock-card stock-card--interactive flex flex-col w-full h-full p-5 text-left"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="fig text-xs" style={{ color: "var(--color-ink-2)" }}>
          {project.key}
        </span>
        <span className="tag capitalize">{project.type}</span>
      </div>

      <h2
        className="text-base font-semibold truncate w-full"
        style={{ color: "var(--color-ink)" }}
      >
        {project.name}
      </h2>
      {project.role && (
        <p className="text-sm capitalize mt-0.5" style={{ color: "var(--color-muted)" }}>
          {project.role}
        </p>
      )}

      {/* Spacer keeps every card's footer on the same line in a row */}
      <div className="flex-1 min-h-6" aria-hidden="true" />

      <div
        className="flex items-center justify-between gap-2 w-full pt-4"
        style={{ borderTop: "1px solid var(--color-rule)" }}
      >
        {project.owner ? (
          <span className="flex items-center gap-2 min-w-0">
            <Avatar name={project.owner.name} handle={project.owner.user_handle} size="sm" />
            <span className="text-xs truncate" style={{ color: "var(--color-ink-2)" }}>
              {project.owner.name}
            </span>
          </span>
        ) : (
          <span />
        )}
        <span className="text-xs flex-shrink-0" style={{ color: "var(--color-muted)" }}>
          Created{" "}
          {formatDistanceToNow(new Date(project.created_at), { addSuffix: true })}
        </span>
      </div>
    </button>
  );
}
