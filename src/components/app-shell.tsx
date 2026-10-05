import { Link, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  FileSearch,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";

import { SupportChat } from "@/components/support-chat";
import { ThemeToggle } from "@/components/theme-toggle";
import { Toaster } from "@/components/ui/sonner";
import { useAuth } from "@/hooks/use-auth";
import logoAsset from "@/assets/great-media-checker-logo.png.asset.json";

const APP_NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/check", label: "New check", icon: FileSearch },
] as const;

const ROLE_NAV = [
  { to: "/institution", label: "Institution", icon: Building2, roles: ["institution_admin", "admin"] },
  { to: "/admin", label: "Admin", icon: ShieldCheck, roles: ["admin"] },
] as const;

/** Workspace layout for signed-in areas — no marketing header or footer. */
export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return setRoles([]);
    void supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .then(({ data }) => setRoles((data ?? []).map((r) => r.role as string)));
  }, [user]);

  const items = [
    ...APP_NAV,
    ...ROLE_NAV.filter((n) => n.roles.some((r) => roles.includes(r))),
  ];

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/auth" });
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          className="text-muted-foreground hover:bg-muted hover:text-foreground [&.active]:bg-primary/10 [&.active]:text-primary flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
      <div className="border-border/60 mt-auto space-y-1 border-t pt-3">
        <p className="text-muted-foreground px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider">
          Need help?
        </p>
        <a
          href="https://wa.me/2347059909063"
          target="_blank"
          rel="noreferrer noopener"
          className="text-muted-foreground hover:bg-muted hover:text-primary flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium"
        >
          <MessageCircle className="h-4 w-4" />
          Speak to an agent
        </a>
        <a
          href="mailto:greatmediaenterprise@gmail.com"
          className="text-muted-foreground hover:bg-muted hover:text-primary flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium"
        >
          <Mail className="h-4 w-4" />
          Contact us
        </a>
        <ThemeToggle withLabel />
        <Link
          to="/"
          className="text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium"
        >
          <Globe className="h-4 w-4" />
          Back to website
        </Link>
        {user && (
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        )}
        {user?.email && (
          <p className="text-muted-foreground truncate px-3 pt-2 text-xs">{user.email}</p>
        )}
      </div>
    </nav>
  );

  const brand = (
    <Link to="/dashboard" className="flex items-center gap-2.5">
      <img src={logoAsset.url} alt="Great Media Checker logo" className="h-10 w-auto max-w-36 object-contain" />
      <span className="text-muted-foreground border-border border-l pl-2 text-[11px] font-semibold">Workspace</span>
    </Link>
  );

  return (
    <div className="bg-background flex min-h-screen">
      <Toaster />
      <aside className="border-border/60 bg-card sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r px-4 py-5 lg:flex">
        {brand}
        {nav}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border/60 bg-background/90 sticky top-0 z-40 flex items-center justify-between border-b px-4 py-3 backdrop-blur lg:hidden">
          {brand}
          <button type="button" aria-label="Toggle menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>
        {open && (
          <div className="border-border/60 bg-background flex flex-col border-b px-4 py-3 lg:hidden">
            {nav}
          </div>
        )}
        <main className="flex-1">{children}</main>
      </div>

      <SupportChat />
    </div>
  );
}
