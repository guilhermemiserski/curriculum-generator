"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  FileText,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { useAuth } from "@/lib/auth/auth-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600">
        <FileText className="h-4 w-4 text-white" />
      </div>
      <span
        className={cn(
          "truncate font-semibold text-slate-900",
          compact ? "text-base sm:text-lg" : "text-lg",
        )}
      >
        ResumeForge
      </span>
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { labels } = useLocale();
  const { user, loading, setUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLanding = pathname === "/";
  const isAuthPage = pathname === "/login" || pathname === "/register";

  const navItems = [
    { href: "/dashboard", label: labels.nav.dashboard, icon: LayoutDashboard },
    { href: "/generate", label: labels.nav.generate, icon: Sparkles },
    { href: "/history", label: labels.nav.history, icon: History },
  ];

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = async () => {
    closeMobile();
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const desktopAuthActions = loading ? (
    <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
  ) : user ? (
    <>
      <span className="hidden max-w-[140px] truncate text-sm text-slate-600 lg:inline">
        {user.name ?? user.email}
      </span>
      <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
        <LogOut className="h-4 w-4" />
        <span className="hidden sm:inline">{labels.nav.signOut}</span>
      </Button>
    </>
  ) : (
    <>
      <Link href="/login" onClick={closeMobile}>
        <Button variant="ghost" size="sm">
          {labels.nav.signIn}
        </Button>
      </Link>
      <Link href="/register" onClick={closeMobile}>
        <Button size="sm">{labels.nav.createAccount}</Button>
      </Link>
    </>
  );

  const mobileAuthActions = loading ? (
    <div className="flex justify-center py-2">
      <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
    </div>
  ) : user ? (
    <div className="space-y-2">
      <p className="truncate px-3 text-sm text-slate-600">
        {user.name ?? user.email}
      </p>
      <Link href="/generate" className="block" onClick={closeMobile}>
        <Button className="w-full justify-center">
          <Sparkles className="h-4 w-4" />
          {labels.nav.newResume}
        </Button>
      </Link>
      <Button
        variant="outline"
        className="w-full justify-center"
        onClick={() => void handleLogout()}
      >
        <LogOut className="h-4 w-4" />
        {labels.nav.signOut}
      </Button>
    </div>
  ) : (
    <div className="grid gap-2">
      <Link href="/login" onClick={closeMobile}>
        <Button variant="outline" className="w-full justify-center">
          {labels.nav.signIn}
        </Button>
      </Link>
      <Link href="/register" onClick={closeMobile}>
        <Button className="w-full justify-center">{labels.nav.createAccount}</Button>
      </Link>
    </div>
  );

  const mobileNavItems = (
    <div className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={closeMobile}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-700 hover:bg-slate-50",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </div>
  );

  if (isLanding || isAuthPage) {
    return (
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
          <Logo compact />
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <LanguageToggle compact />
            <div className="hidden items-center gap-2 sm:flex">
              {isAuthPage ? (
                <Link href="/">
                  <Button variant="ghost" size="sm">
                    Home
                  </Button>
                </Link>
              ) : (
                desktopAuthActions
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 sm:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-3 py-3 sm:hidden">
            {isAuthPage ? (
              <Link href="/" onClick={closeMobile}>
                <Button variant="outline" className="w-full justify-center">
                  Home
                </Button>
              </Link>
            ) : (
              mobileAuthActions
            )}
          </div>
        )}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
        <Logo compact />
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <LanguageToggle compact />
          <div className="hidden items-center gap-2 md:flex">
            {user && (
              <Link href="/generate">
                <Button size="sm">
                  <Sparkles className="h-4 w-4" />
                  {labels.nav.newResume}
                </Button>
              </Link>
            )}
            {desktopAuthActions}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-3 py-3 md:hidden">
          {mobileNavItems}
          <div className="mt-3 border-t border-slate-100 pt-3">
            {mobileAuthActions}
          </div>
        </div>
      )}
    </header>
  );
}
