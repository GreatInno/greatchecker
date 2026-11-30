import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { SupportChat } from "@/components/support-chat";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { BRAND, SOCIALS } from "@/lib/brand";
import { useAuth } from "@/hooks/use-auth";
const LOGO_URL = "/great-media-checker-logo.png";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
  { to: "/institutional-access", label: "Institutional Access" },
  { to: "/resources", label: "Resources" },
  { to: "/download", label: "Download Software" },
  { to: "/contact", label: "Contact" },
] as const;

const LEGAL = [
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Service" },
  { to: "/security", label: "Security" },
  { to: "/data-protection", label: "Data Protection" },
  { to: "/cookies", label: "Cookie Policy" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Toaster />
      <header className="border-border/70 bg-background/95 sticky top-0 z-40 border-b backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src={LOGO_URL} alt={`${BRAND.name} logo`} className="h-11 w-auto max-w-40 object-contain" />
          </Link>

          <nav className="hidden items-center gap-5 xl:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-muted-foreground hover:text-primary text-[13px] font-semibold transition-colors [&.active]:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 xl:flex">
            <ThemeToggle />
            {user ? (
              <Button asChild size="sm">
                <Link to="/dashboard">My dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/auth">Login</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/check">Start Checking</Link>
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 xl:hidden">
            <ThemeToggle />
            <button
              className="text-foreground"
              aria-label="Toggle menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-border/60 border-t px-5 py-3 xl:hidden">
            <div className="flex flex-col gap-3">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium"
                >
                  {item.label}
                </Link>
              ))}
              <div className="flex gap-2 pt-2">
                <Button asChild variant="secondary" size="sm" className="flex-1">
                  <Link to={user ? "/dashboard" : "/auth"}>{user ? "Dashboard" : "Login"}</Link>
                </Button>
                <Button asChild size="sm" className="flex-1">
                  <Link to="/check">Start Checking</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <SupportChat />

      <footer className="border-border bg-secondary/65 text-foreground mt-0 border-t">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <img src={LOGO_URL} alt="" className="h-12 w-auto max-w-44 object-contain" />
              <span className="font-display font-bold">{BRAND.name}</span>
            </div>
            <p className="text-muted-foreground text-xs leading-5">{BRAND.tagline}.</p>
            <p className="text-muted-foreground text-xs leading-5">{BRAND.independence}</p>
          </div>
          <FooterCol title="Platform" links={NAV.slice(1, 5)} />
          <FooterCol
            title="Support"
            links={[
              { to: "/resources", label: "Help Center" },
              { to: "/contact", label: "Contact" },
              { to: "/download", label: "Desktop Software" },
              { to: "/institution", label: "Institution Dashboard" },
              { to: "/auth", label: "Create an account" },
            ]}
          />
          <FooterLegal links={LEGAL} />
        </div>
        <div className="border-border text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t px-5 py-5 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>© {new Date().getFullYear()} {BRAND.company}. All rights reserved.</span>
            <span aria-hidden="true">·</span>
            <span>
              Built by{" "}
              <a href="https://greatmediaenterprise.vercel.app" target="_blank" rel="noreferrer noopener" className="font-semibold text-foreground transition-colors hover:text-primary">
                Great Media Enterprise
              </a>
            </span>
          </div>
          <div className="flex gap-4">
            {SOCIALS.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer noopener">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterLegal({
  links,
}: {
  links: readonly { to: string; label: string }[];
}) {
  const descriptions: Record<string, string> = {
    "/privacy": "How personal information is handled",
    "/terms": "Rules for using the platform",
    "/security": "Account and platform safeguards",
    "/data-protection": "Your data rights and choices",
    "/cookies": "Browser storage and preferences",
  };

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold tracking-wide">Trust &amp; Legal</h3>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="group block rounded-lg transition-colors hover:text-primary">
              <span className="block text-xs font-semibold text-foreground transition-colors group-hover:text-primary">{link.label}</span>
              <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">{descriptions[link.to]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: readonly { to: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-muted-foreground hover:text-primary text-xs transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
