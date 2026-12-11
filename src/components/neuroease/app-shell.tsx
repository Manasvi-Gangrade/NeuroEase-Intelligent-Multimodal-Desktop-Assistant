import { useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  AudioLines,
  BarChart3,
  Brain,
  Clock3,
  Command,
  Focus,
  Hand,
  Home,
  Leaf,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  Sun,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { OnboardingDialog } from "@/components/neuroease/onboarding-dialog";
import { CalmModeView } from "@/components/neuroease/calm-mode-view";
import { HelpCompanion } from "@/components/neuroease/help-companion";
import { LanguageVoiceControls } from "@/components/neuroease/language-tts";
import { toneStyles, type AccentTone } from "@/components/neuroease/shared";
import { useNeuroEase } from "@/hooks/useNeuroEase";

const navigation: ReadonlyArray<{
  label: string;
  path: "/" | "/dashboard" | "/focus" | "/wellness" | "/insights" | "/controls" | "/settings";
  icon: typeof Home;
  tone: AccentTone;
}> = [
  { label: "Home", path: "/", icon: Home, tone: "sunshine" },
  { label: "Dashboard", path: "/dashboard", icon: Activity, tone: "sunshine" },
  { label: "Focus", path: "/focus", icon: Focus, tone: "coral" },
  { label: "Wellness", path: "/wellness", icon: Leaf, tone: "mint" },
  { label: "Insights", path: "/insights", icon: BarChart3, tone: "lavender" },
  { label: "Controls", path: "/controls", icon: Hand, tone: "sky" },
  { label: "Settings", path: "/settings", icon: Settings2, tone: "pink" },
];

function formatTimerChip(seconds: number) {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.max(0, seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}

export function AppShell() {
  const currentPath = useRouterState({ select: (router) => router.location.pathname });
  const {
    isCalmMode,
    isConnected,
    mode,
    stress,
    tasks,
    level,
    settings,
    focusRunning,
    focusPhase,
    focusSecondsRemaining,
    setMode,
    toggleTask,
  } = useNeuroEase();
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("high-contrast", settings.highContrast);
    root.classList.toggle("color-blind-safe", settings.colorBlindSafe);
  }, [settings.colorBlindSafe, settings.highContrast]);

  const appClasses = `neuro-app min-h-screen bg-background text-foreground ${settings.fontSize === "large" ? "text-scale-large" : settings.fontSize === "x-large" ? "text-scale-xlarge" : ""} ${settings.dyslexiaFont ? "font-dyslexia" : ""} ${settings.highContrast ? "high-contrast" : ""} ${settings.colorBlindSafe ? "color-blind-safe" : ""} ${settings.reducedMotion ? "reduced-motion" : ""}`;

  if (currentPath === "/") {
    return (
      <div className={appClasses}>
        {isCalmMode ? (
          <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
            <CalmModeView
              stress={stress}
              tasks={tasks}
              reducedMotion={settings.reducedMotion}
              onToggleTask={toggleTask}
              onReturn={() => setMode("focus")}
            />
          </main>
        ) : (
          <>
            <Outlet />
            <HelpCompanion />
          </>
        )}
      </div>
    );
  }

  return (
    <div className={`${appClasses} flex ${isCalmMode ? "neuro-app--calm" : ""}`}>
      <aside
        className={`neuro-sidebar hidden shrink-0 flex-col border-r border-border/80 bg-card/85 backdrop-blur lg:flex ${isCalmMode || collapsed ? "w-[76px]" : "w-[248px]"}`}
        aria-label="Main navigation"
      >
        <div
          className={`flex h-[76px] items-center border-b border-border/70 ${isCalmMode || collapsed ? "justify-center px-2" : "gap-3 px-5"}`}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sunshine text-primary-foreground shadow-sm">
            <Brain className="size-5" aria-hidden="true" />
          </div>
          {!isCalmMode && !collapsed ? (
            <div>
              <p className="font-semibold leading-tight">NeuroEase</p>
              <p className="mt-1 text-[11px] text-muted-foreground">A steadier workday</p>
            </div>
          ) : null}
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Workspace">
          <p
            className={`mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground ${isCalmMode || collapsed ? "sr-only" : ""}`}
          >
            Workspace
          </p>
          {navigation.map((item) => {
            const active =
              item.path === "/" ? currentPath === "/" : currentPath.startsWith(item.path);
            const tone = toneStyles[item.tone];
            return (
              <Link
                key={item.path}
                to={item.path}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`focus-ring group flex min-h-12 items-center gap-3 rounded-xl px-2.5 text-sm transition-colors ${active ? "bg-sunshine/60 font-semibold text-primary-foreground shadow-xs" : "text-muted-foreground hover:bg-sunshine/20 hover:text-foreground"} ${isCalmMode || collapsed ? "justify-center px-2" : ""}`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors ${active ? "bg-card text-foreground shadow-xs" : `${tone.iconBox} opacity-85 group-hover:opacity-100`}`}
                >
                  <item.icon className="size-[17px]" aria-hidden="true" />
                </span>
                {!isCalmMode && !collapsed ? (
                  <span>{item.label}</span>
                ) : (
                  <span className="sr-only">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div
          className={`border-t border-border/70 p-3 ${isCalmMode || collapsed ? "flex flex-col items-center" : ""}`}
        >
          {!isCalmMode && !collapsed ? (
            <div className="rounded-xl border border-sunshine/45 bg-sunshine/18 p-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/neuroease-sunbeam-buddy.png"
                  alt=""
                  className="size-8 shrink-0 rounded-full bg-card object-cover ring-2 ring-sunshine"
                />
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold">
                    <span className="connection-dot text-positive" aria-hidden="true" /> Private
                    space
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                    Insights stay on-device.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <span className="sr-only">Stress insights stay on this device.</span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="mt-2 min-h-11 min-w-11"
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            title={collapsed ? "Expand navigation" : "Collapse navigation"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={`sticky top-0 z-30 border-b border-border/75 bg-background/95 backdrop-blur ${isCalmMode ? "bg-background/80" : ""}`}
        >
          <div className="flex min-h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sunshine text-primary-foreground shadow-xs lg:hidden">
                <Brain className="size-[18px]" aria-hidden="true" />
              </div>
              <div
                className={`hidden items-center gap-2 rounded-full px-3 py-2 text-xs font-medium sm:flex ${isConnected ? "bg-positive/12 text-positive" : "bg-sunshine/35 text-primary-foreground"}`}
                role="status"
                aria-live="polite"
              >
                <span className="connection-dot" aria-hidden="true" />
                {isConnected ? "Connected to NeuroEase engine" : "Demo data"}
              </div>
              <span
                className={`inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-card px-3 text-xs font-medium ${mode === "calm" || isCalmMode ? "text-calm" : "text-foreground"}`}
              >
                {mode === "calm" || isCalmMode ? (
                  <Leaf className="size-3.5 text-calm" aria-hidden="true" />
                ) : (
                  <Focus className="size-3.5 text-marigold" aria-hidden="true" />
                )}
                {isCalmMode ? "Calm" : "Focus"} mode
              </span>
              {focusRunning ? (
                <Link
                  to="/focus"
                  className="focus-ring inline-flex min-h-9 items-center gap-1.5 rounded-full border border-sunshine/70 bg-sunshine/45 px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-sunshine/65"
                  aria-label={`Active ${focusPhase} timer ${formatTimerChip(focusSecondsRemaining)} remaining. Open Focus page.`}
                >
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{formatTimerChip(focusSecondsRemaining)}</span>
                </Link>
              ) : null}
              <span className="sr-only" aria-live="polite">
                Stress level {level}, {stress} out of 100
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden sm:block">
                <LanguageVoiceControls compact />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="min-h-11 min-w-11"
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                onClick={() => setDarkMode((value) => !value)}
              >
                {darkMode ? (
                  <Sun className="size-[18px] text-marigold" />
                ) : (
                  <Moon className="size-[18px]" />
                )}
              </Button>
              <Button
                className="min-h-11 gap-2 bg-stress-high px-3 text-xs font-semibold text-destructive-foreground shadow-sm hover:bg-stress-high/90 sm:px-4 sm:text-sm"
                onClick={() => setMode("calm")}
              >
                <Leaf className="size-4" aria-hidden="true" />{" "}
                <span className="hidden sm:inline">Panic: </span>Calm Now
              </Button>
            </div>
          </div>

          <nav
            className="flex gap-1 overflow-x-auto border-t border-border/60 px-3 py-1.5 lg:hidden"
            aria-label="Main navigation"
          >
            {navigation.map((item) => {
              const active =
                item.path === "/" ? currentPath === "/" : currentPath.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={active ? "page" : undefined}
                  className={`focus-ring flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium ${active ? "bg-sunshine/60 text-primary-foreground" : "text-muted-foreground hover:bg-sunshine/20"}`}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </header>

        <main
          className={`flex-1 px-4 py-6 sm:px-6 lg:px-8 ${isCalmMode ? "bg-[linear-gradient(145deg,var(--background),color-mix(in_oklab,var(--color-calm)_10%,var(--background)))]" : "neuro-sunlit-bg"}`}
        >
          <div className="mx-auto w-full max-w-[1500px]">
            {isCalmMode ? (
              <CalmModeView
                stress={stress}
                tasks={tasks}
                reducedMotion={settings.reducedMotion}
                onToggleTask={toggleTask}
                onReturn={() => setMode("focus")}
              />
            ) : (
              <div key={currentPath} className="animate-in fade-in duration-300">
                <OutletContent />
              </div>
            )}
          </div>
        </main>
        <footer className="flex min-h-12 items-center justify-between gap-3 border-t border-border/70 px-4 text-[11px] text-muted-foreground sm:px-6 lg:px-8">
          <span className="flex items-center gap-2">
            <AudioLines className="size-3.5 text-marigold" aria-hidden="true" /> NeuroEase is ready
            when you are.
          </span>
          <span className="hidden sm:flex items-center gap-1">
            <Command className="size-3 text-calm" aria-hidden="true" /> Hands-free by choice
          </span>
        </footer>
      </div>
      <HelpCompanion />
      <OnboardingDialog />
    </div>
  );
}

function OutletContent() {
  return <Outlet />;
}
