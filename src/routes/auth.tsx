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
  const [signupError, setSignupError] = useState<string | null>(null);
  const [dob, setDob] = useState("");

  // People under 18 need a parent or guardian's permission before we may
  // process their data (NDPA/GDPR/COPPA children's-data rules). Under 13
  // cannot have an account at all.
  const age = dob ? calcAge(dob) : null;
  const under13 = age !== null && age < 13;
  const minor = age !== null && age >= 13 && age < 18;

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

  function fail(message: string) {
    setSignupError(message);
    toast.error(message);
  }

  async function signUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSignupError(null);
    const form = new FormData(e.currentTarget);
    const fullName = String(form.get("full_name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const dobValue = String(form.get("date_of_birth") ?? "").trim();
    const guardianEmail = String(form.get("guardian_email") ?? "").trim();
    const dataConsent = form.get("data_consent") === "on";
    const guardianConsent = form.get("guardian_consent") === "on";

    if (!dobValue) {
      fail("Enter your date of birth so we can verify your age.");
      return;
    }
    if (!dataConsent) {
      fail("Tick the box to agree to the Terms of Service and Privacy Policy.");
      return;
    }
    const age = calcAge(dobValue);
    if (age === null) {
      fail("Enter a valid date of birth.");
      return;
    }
    if (age < 0) {
      fail("Date of birth cannot be in the future.");
      return;
    }
    if (age < 13) {
      fail(
        "You must be at least 13 years old to have your own account. A parent, guardian or school can contact us about institutional access instead.",
      );
      return;
    }
    if (age < 18 && !guardianEmail) {
      fail(
        "Because you are under 18, we need a parent or guardian's email address before your account can be created.",
      );
      return;
    }
    if (age < 18 && !guardianConsent) {
      fail("Your parent or guardian must tick the permission box.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: {
          full_name: fullName,
          date_of_birth: dobValue,
          data_consent_version: CONSENT_VERSION,
          ...(age < 18 ? { guardian_email: guardianEmail } : {}),
        },
      },
    });
    setBusy(false);
    if (error) {
      fail(error.message);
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
                <div className="space-y-2">
                  <Label htmlFor="register-date_of_birth">Date of birth</Label>
                  <Input
                    id="register-date_of_birth"
                    name="date_of_birth"
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    autoComplete="bday"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                  <p className="text-muted-foreground text-xs">
                    Used only to verify you are old enough for an account. It stays on your profile
                    and is never published.
                  </p>
                </div>
                {under13 && (
                  <p className="text-destructive text-xs">
                    You must be at least 13 years old to have your own account. A parent, guardian
                    or school can contact us about institutional access instead.
                  </p>
                )}
                {minor && (
                  <div className="space-y-2">
                    <Label htmlFor="register-guardian_email">Parent or guardian's email</Label>
                    <Input
                      id="register-guardian_email"
                      name="guardian_email"
                      type="email"
                      required
                      autoComplete="off"
                    />
                    <p className="text-muted-foreground text-xs">
                      Because you are under 18, a parent or guardian must approve this account and
                      the processing of your data.
                    </p>
                  </div>
                )}
                {minor && (
                  <label className="flex items-start gap-2 text-xs leading-5">
                    <input type="checkbox" name="guardian_consent" required className="mt-0.5" />
                    <span>
                      My parent or guardian has given permission for me to use this service and for
                      my data to be processed as described in the{" "}
                      <Link to="/privacy" className="underline">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                )}
                <label className="flex items-start gap-2 text-xs leading-5">
                  <input type="checkbox" name="data_consent" required className="mt-0.5" />
                  <span>
                    I agree to the{" "}
                    <Link to="/terms" className="underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="underline">
                      Privacy Policy
                    </Link>
                    , including how my documents are processed.
                  </span>
                </label>
                {signupError && <p className="text-destructive text-sm">{signupError}</p>}
                <Button className="w-full" disabled={busy}>
                  {busy ? "Creating account…" : "Create free account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </SiteShell>
  );
}

const CONSENT_VERSION = "2026-11";

function calcAge(dob: string): number | null {
  const birth = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

function Field({ id, label, type }: { id: string; label: string; type: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={`${type}-${id}`}>{label}</Label>
      <Input id={`${type}-${id}`} name={id} type={type} required autoComplete="on" />
    </div>
  );
}
