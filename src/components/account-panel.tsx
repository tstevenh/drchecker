"use client";

import { FormEvent, useState } from "react";
import { LogIn, LogOut, UserPlus } from "lucide-react";
import { authClient, authClientConfigured } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "sign-in" | "sign-up";

export function AccountPanel() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === "sign-up") {
        const result = await authClient.signUp.email({
          email,
          password,
          name: name || email,
        });

        if (result.error) {
          throw new Error(result.error.message ?? "Sign up failed.");
        }
      } else {
        const result = await authClient.signIn.email({
          email,
          password,
          rememberMe: true,
        });

        if (result.error) {
          throw new Error(result.error.message ?? "Sign in failed.");
        }
      }

      await refetch();
      setPassword("");
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function signOut() {
    await authClient.signOut();
    await refetch();
  }

  if (!authClientConfigured) {
    return (
      <div className="rounded-md border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
        Auth activates after Convex env vars are set.
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="rounded-md border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
        Checking session...
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm">
        <span className="max-w-[220px] truncate text-muted-foreground">
          {session.user.email}
        </span>
        <Button type="button" variant="secondary" onClick={signOut}>
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md rounded-md border border-border bg-card p-3"
    >
      <div className="mb-3 flex gap-2">
        <Button
          type="button"
          variant={mode === "sign-in" ? "primary" : "secondary"}
          onClick={() => setMode("sign-in")}
        >
          <LogIn className="h-4 w-4" />
          Sign in
        </Button>
        <Button
          type="button"
          variant={mode === "sign-up" ? "primary" : "secondary"}
          onClick={() => setMode("sign-up")}
        >
          <UserPlus className="h-4 w-4" />
          Sign up
        </Button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {mode === "sign-up" ? (
          <Input
            value={name}
            placeholder="Name"
            autoComplete="name"
            onChange={(event) => setName(event.target.value)}
          />
        ) : null}
        <Input
          type="email"
          value={email}
          placeholder="Email"
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <Input
          type="password"
          value={password}
          placeholder="Password"
          autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
          minLength={8}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <Button type="submit" disabled={isSubmitting}>
          {mode === "sign-up" ? (
            <UserPlus className="h-4 w-4" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {mode === "sign-up" ? "Create" : "Enter"}
        </Button>
      </div>

      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
    </form>
  );
}
