import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { AtSign } from "lucide-react";
import { AuthShell } from "../components/layout/AuthShell";
import { useAuth } from "../hooks/useAuth";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { ValidationError } from "../api/errors";
import { useEffect, useState } from "react";

const schema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name is too long"),

    userHandle: z
      .string()
      .min(3, "Handle must be at least 3 characters")
      .max(20, "Handle must be 20 characters or less")
      .regex(
        /^[a-z0-9_-]+$/,
        "Only lowercase letters, numbers, hyphens and underscores"
      ),

    email: z.string().email("Enter a valid email"),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),

    confirmPassword: z.string(),

    isManager: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

export function Signup() {
  const { isLoggedIn, loading, signup } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { isManager: false },
  });
  const navigate = useNavigate();
  // Set once the account exists: the address the confirmation link went to
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && isLoggedIn) {
      navigate("/dashboard", { replace: true });
    }
  }, [isLoggedIn, loading, navigate]);

  const onSubmit = async (values: FormValues) => {
    try {
      await signup({
        email: values.email,
        password: values.password,
        name: values.name,
        userHandle: values.userHandle,
        isManager: values.isManager,
      });
      setSentTo(values.email);
    } catch (err) {
      if (err instanceof ValidationError) {
        Object.entries(err.fields).forEach(([field, message]) => {
          setError(field as keyof FormValues, { message });
        });
      }
    }
  };

  if (sentTo) {
    return (
      <AuthShell
        title="Check your email"
        subtitle="Confirm your address to finish signing up"
        footer={{ prompt: "Already confirmed?", linkLabel: "Sign in", to: "/login" }}
      >
        <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
          We sent a link to{" "}
          <span className="font-medium" style={{ color: "var(--color-ink)" }}>
            {sentTo}
          </span>
          . Open it to confirm your email and you’ll be signed in. If it isn’t there, check your
          spam folder.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Plan sprints and track issues with your team"
      footer={{ prompt: "Already have an account?", linkLabel: "Sign in", to: "/login" }}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Nikhil Goduguchintha"
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Username"
          type="text"
          autoComplete="username"
          placeholder="nikhilg"
          hint="3 to 20 lowercase letters, numbers, hyphens or underscores"
          error={errors.userHandle?.message}
          leftIcon={<AtSign className="w-3.5 h-3.5" strokeWidth={1.75} />}
          {...register("userHandle")}
        />

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with one capital letter and one number"
          error={errors.password?.message}
          {...register("password")}
        />

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {/* Manager toggle */}
        <label className="flex items-start gap-3 cursor-pointer pt-1">
          <input type="checkbox" className="check mt-0.5 flex-shrink-0" {...register("isManager")} />
          <span>
            <span className="block text-sm font-medium" style={{ color: "var(--color-ink)" }}>
              I manage projects
            </span>
            <span className="block text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
              Managers can create projects and run sprints
            </span>
          </span>
        </label>

        <Button type="submit" size="lg" loading={isSubmitting} className="w-full mt-2">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
