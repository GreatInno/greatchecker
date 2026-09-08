import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Login or Create Account — Great Media Checker" },
      {
        name: "description",
        content:
          "Sign in to Great Media Checker or create a free account to start checking documents for similarity and AI-generated writing.",
      },
      { property: "og:title", content: "Login or Create Account — Great Media Checker" },
      {
        property: "og:description",
        content: "Access your document checks, credits and downloadable reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard" });
  }, [user, loading, navigate]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome back.");
    navigate({ to: "/dashboard" });
  }

  async function signUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password: String(form.get("password")),
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: String(form.get("full_name")) },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Account created. You're signed in.");
    navigate({ to: "/dashboard" });
  }

  return (
    <SiteShell>
      <div className="mx-auto grid max-w-5xl gap-10 px-5 py-14 md:grid-cols-[1fr_1fr] md:items-center">
        <div className="space-y-4">
          <h1 className="font-display text-3xl font-bold">Your {BRAND.name} account</h1>
          <p className="text-muted-foreground text-sm leading-7">
            Every new account starts on the Free plan with starter similarity credits and AI
            credits. Your documents are private to your account.
          </p>
          <p className="text-muted-foreground text-xs">{BRAND.independence}</p>
        </div>

        <div className="panel p-6">
          <Tabs defaultValue="login">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Create account</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={signIn} className="space-y-4 pt-4">
                <Field id="email" label="Email address" type="email" />
                <Field id="password" label="Password" type="password" />
                <Button className="w-full" disabled={busy}>
                  {busy ? "Signing in…" : "Sign in"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={signUp} className="space-y-4 pt-4">
                <Field id="full_name" label="Full name" type="text" />
                <Field id="email" label="Email address" type="email" />
                <Field id="password" label="Password" type="password" />
                <Button className="w-full" disabled={busy}>
                  {busy ? "Creating account…" : "Create free account"}
                </Button>
                <p className="text-muted-foreground text-xs">
                  By creating an account you agree to our{" "}
                  <Link to="/terms" className="underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" className="underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </SiteShell>
  );
}

function Field({ id, label, type }: { id: string; label: string; type: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={`${type}-${id}`}>{label}</Label>
      <Input id={`${type}-${id}`} name={id} type={type} required autoComplete="on" />
    </div>
  );
}
