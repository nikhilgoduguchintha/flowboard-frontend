import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthContext } from "@/lib/AuthContext";
import { authApi } from "@/api/auth.api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthShell } from "@/components/layout/AuthShell";
import { AtSign } from "lucide-react";
import { ValidationError } from "@/api/errors";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateHandle(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 20);
}

// ─── Schema ───────────────────────────────────────────────────────────────────

const schema = z.object({
  userHandle: z
    .string()
    .min(3, "Handle must be at least 3 characters")
    .max(20, "Handle must be 20 characters or less")
    .regex(
      /^[a-z0-9_-]+$/,
      "Only lowercase letters, numbers, hyphens and underscores"
    ),
});

type FormValues = z.infer<typeof schema>;

// ─── Page ─────────────────────────────────────────────────────────────────────

export function Onboarding() {
  const { session, user, loading, profileError, refreshUser } =
    useAuthContext();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<"member" | "manager" | null>(null);
  const [roleError, setRoleError] = useState("");
  const [avatarError, setAvatarError] = useState(false);

  // Pull identity from Google metadata
  const metadata = session?.user?.user_metadata ?? {};
  const fullName: string = metadata.full_name ?? metadata.name ?? "";
  const firstName = fullName.split(" ")[0] || "there";
  const avatarUrl: string = metadata.avatar_url ?? metadata.picture ?? "";
  const email: string = session?.user?.email ?? "";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      userHandle: generateHandle(fullName),
    },
  });

  // Guard: redirect if no session, or if profile already exists
  useEffect(() => {
    if (loading) return;
    if (!session) {
      navigate("/login", { replace: true });
      return;
    }
    // Profile exists, or failed to load (dashboard's guard shows a retry) —
    // either way this isn't a new user to onboard
    if (user || profileError) {
      navigate("/dashboard", { replace: true });
    }
  }, [loading, session, user, profileError, navigate]);

  const onSubmit = async (values: FormValues) => {
    if (!selectedRole) {
      setRoleError("Choose a role to continue");
      return;
    }
    setRoleError("");

    try {
      await authApi.completeProfile({
        userHandle: values.userHandle,
        isManager: selectedRole === "manager",
      });
      // Re-fetch the user profile so ProtectedRoute sees the completed profile
      await refreshUser();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err instanceof ValidationError) {
        Object.entries(err.fields).forEach(([field, message]) => {
          setError(field as keyof FormValues, { message });
        });
      }
    }
  };

  // Show nothing while auth is resolving to avoid flash
  if (loading) return null;

  const roles = [
    {
      value: "member" as const,
      title: "Developer",
      description: "I work on issues with my team",
    },
    {
      value: "manager" as const,
      title: "Project manager",
      description: "I create projects and run sprints",
    },
  ];

  return (
    <AuthShell
      title={`Welcome, ${firstName}`}
      subtitle="Two choices and your account is ready"
      lead={
        <div className="flex items-center gap-3 mb-6">
          {avatarUrl && !avatarError ? (
            <img
              src={avatarUrl}
              alt=""
              onError={() => setAvatarError(true)}
              className="w-12 h-12 rounded-full object-cover"
              style={{ boxShadow: "var(--edge-stock), var(--cast-stock)" }}
            />
          ) : (
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold"
              style={{
                backgroundColor: "var(--color-board)",
                color: "var(--color-board-type)",
                boxShadow: "var(--cast-stock)",
              }}
              aria-hidden="true"
            >
              {firstName.charAt(0).toUpperCase()}
            </div>
          )}
          {email && (
            <p className="text-sm min-w-0 truncate" style={{ color: "var(--color-muted)" }}>
              Signed in as <span style={{ color: "var(--color-ink-2)" }}>{email}</span>
            </p>
          )}
        </div>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <Input
          label="Choose a username"
          type="text"
          autoComplete="username"
          placeholder="your-handle"
          hint="Teammates find and @mention you by this"
          error={errors.userHandle?.message}
          leftIcon={<AtSign className="w-3.5 h-3.5" strokeWidth={1.75} />}
          {...register("userHandle")}
        />

        <fieldset aria-describedby={roleError ? "onboarding-role-error" : undefined}>
          <legend className="text-sm font-medium mb-1.5" style={{ color: "var(--color-ink)" }}>
            Your role
          </legend>
          <div className="choice-group grid-cols-2">
            {roles.map((role) => (
              <label key={role.value} className="choice">
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  checked={selectedRole === role.value}
                  onChange={() => {
                    setSelectedRole(role.value);
                    setRoleError("");
                  }}
                />
                <span className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                  {role.title}
                </span>
                <span className="text-xs" style={{ color: "var(--color-muted)" }}>
                  {role.description}
                </span>
              </label>
            ))}
          </div>
          {roleError && (
            <p id="onboarding-role-error" className="text-xs mt-2" style={{ color: "var(--color-error)" }}>
              {roleError}
            </p>
          )}
        </fieldset>

        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          Continue to FlowBoard
        </Button>
      </form>
    </AuthShell>
  );
}
