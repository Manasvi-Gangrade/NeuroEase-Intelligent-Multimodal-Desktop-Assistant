import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  Film,
  Focus,
  Hand,
  Leaf,
  Settings2,
  Sparkles,
  Sun,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { LanguageVoiceControls } from "@/components/neuroease/language-tts";
import { CalmVideoCard, toneStyles, type AccentTone } from "@/components/neuroease/shared";
import { useNeuroEase } from "@/hooks/useNeuroEase";
import { neuroEaseHead } from "@/lib/neuroease-seo";

export const Route = createFileRoute("/")({
  head: () =>
    neuroEaseHead(
      "NeuroEase | A steadier workday",
      "Make room for a steadier, more accessible workday with NeuroEase.",
    ),
  component: WelcomePage,
});

const workflows: ReadonlyArray<{
  title: string;
  description: string;
  to: "/dashboard" | "/focus" | "/wellness" | "/insights" | "/controls" | "/settings";
  icon: typeof Focus;
  tone: AccentTone;
}> = [
  {
    title: "Dashboard",
    description: "See your stress reading, tasks, and smart lighting in one view.",
    to: "/dashboard",
    icon: Activity,
    tone: "sunshine",
  },
  {
    title: "Focus",
    description: "Find a rhythm that leaves space for breaks.",
    to: "/focus",
    icon: Focus,
    tone: "coral",
  },
  {
    title: "Wellness",
    description: "Choose a short practice or calming garden video.",
    to: "/wellness",
    icon: Leaf,
    tone: "mint",
  },
  {
    title: "Insights",
    description: "Notice the patterns that support your day.",
    to: "/insights",
    icon: BarChart3,
    tone: "lavender",
  },
  {
    title: "Hands-free controls",
    description: "Shape voice and gesture input around you.",
    to: "/controls",
    icon: Hand,
    tone: "sky",
  },
  {
    title: "Settings",
    description: "Set up colors, motion, and text that feel comfortable.",
    to: "/settings",
    icon: Settings2,
    tone: "pink",
  },
];

const primaryNavigation = [
  { title: "Dashboard", to: "/dashboard" },
  { title: "Focus", to: "/focus" },
  { title: "Wellness", to: "/wellness" },
  { title: "Insights", to: "/insights" },
  { title: "Controls", to: "/controls" },
  { title: "Settings", to: "/settings" },
] as const;

const galleryPreviews = [
  {
    title: "Sunlit Focus Timer",
    caption: "Adaptive Pomodoro sessions with breaks",
    image: "/neuroease-focus-companion.jpg",
    alt: "Clay illustration of a sunshine-yellow hourglass timer, mint mug, and potted plant on a sunlit desk.",
    to: "/focus" as const,
    tone: "sunshine" as AccentTone,
  },
  {
    title: "Weekly Rhythm Insights",
    caption: "Gentle trends kept private on your device",
    image: "/neuroease-insights-sunburst.jpg",
    alt: "Clay illustration of golden sunbeams rising over mint hills and sky-blue ribbons.",
    to: "/insights" as const,
    tone: "lavender" as AccentTone,
  },
  {
    title: "Hands-Free Studio",
    caption: "Voice & gesture controls you can pause anytime",
    image: "/neuroease-handsfree-studio.jpg",
    alt: "Clay illustration of a smiling yellow orb sending out sky-blue and mint soundwaves.",
    to: "/controls" as const,
    tone: "sky" as AccentTone,
  },
];

function WelcomePage() {
  const { settings } = useNeuroEase();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="relative z-20 flex min-h-[72px] items-center justify-between gap-4 border-b border-border/70 bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-10">
        <Link
          to="/"
          aria-label="NeuroEase home"
          className="flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-sunshine text-primary-foreground shadow-xs">
            <Brain className="size-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold leading-tight">NeuroEase</span>
            <span className="mt-1 hidden text-[11px] text-muted-foreground sm:block">
              A steadier workday
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
          {primaryNavigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="focus-ring flex min-h-11 items-center rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-sunshine/35 hover:text-foreground"
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageVoiceControls compact />
          </div>
          <Button
            asChild
            className="min-h-11 shrink-0 gap-2 bg-sunshine px-3 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-sunshine/90 sm:px-4 sm:text-sm"
          >
            <Link to="/dashboard">
              Open workspace <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </header>

      <main className="neuro-sunlit-bg">
        <section
          className="relative isolate flex min-h-[540px] items-center overflow-hidden border-b border-border/70 sm:min-h-[600px] lg:min-h-[650px]"
          aria-labelledby="welcome-title"
        >
          <img
            src="/neuroease-welcome.jpg"
            alt="A person pausing at a sunlit home workspace with a laptop and tactile switch."
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-[62%_center]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-background/92 via-background/70 to-background/15 sm:from-background/80 sm:via-background/45 sm:to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto flex w-full max-w-[1500px] items-center px-5 py-14 sm:px-8 lg:px-12">
            <div className="max-w-[42rem]">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <p className="inline-flex min-h-9 items-center gap-2 rounded-full border border-sunshine/70 bg-sunshine px-3.5 text-xs font-semibold text-primary-foreground shadow-xs">
                  <Sun className="size-3.5" aria-hidden="true" />A little more ease in the workday
                </p>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-foreground shadow-xs backdrop-blur">
                  <img
                    src="/neuroease-sunbeam-buddy.png"
                    alt=""
                    className="size-6 rounded-full object-cover"
                  />
                  Meet Sunbeam
                </span>
              </div>
              <h1
                id="welcome-title"
                className="text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl lg:text-7xl"
              >
                NeuroEase
              </h1>
              <p className="mt-5 max-w-xl text-xl font-medium leading-8 text-foreground sm:text-2xl sm:leading-9">
                A steadier workday starts with room to breathe.
              </p>
              <p className="mt-3 max-w-lg text-sm leading-6 text-foreground/90 sm:text-base sm:leading-7">
                Work with your energy, find a clear next step, and keep your way of working in your
                hands.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  className="min-h-12 gap-2 bg-sunshine px-5 font-semibold text-primary-foreground shadow-sm hover:bg-sunshine/90"
                >
                  <Link to="/dashboard">
                    Open your dashboard <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="min-h-12 gap-2 border-coral/50 bg-card/90 px-4 font-semibold text-foreground backdrop-blur hover:bg-coral/20"
                >
                  <Link to="/wellness">
                    Find a moment of calm{" "}
                    <Leaf className="size-4 text-positive" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
              <p className="mt-5 text-xs font-medium text-foreground/80">
                Private by design · Stress analysis stays on this device
              </p>
            </div>
          </div>
        </section>

        <section
          className="mx-auto w-full max-w-[1500px] px-5 pt-10 sm:px-8 sm:pt-14 lg:px-12"
          aria-labelledby="sanctuary-title"
        >
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-marigold">
                <Film className="size-3.5" aria-hidden="true" /> Visual & sensory calm
              </p>
              <h2 id="sanctuary-title" className="text-2xl font-semibold leading-tight sm:text-3xl">
                Breathe, watch, and settle in.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Gentle video loops, sunlit illustrations, and color-coded spaces designed to stay
              clear without clutter.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <CalmVideoCard
                title="4-second garden breathing reset"
                description="Press play whenever your eyes or mind need a soft sunlit pause."
                reducedMotion={settings.reducedMotion}
                action={
                  <Button asChild size="sm" variant="outline" className="min-h-10 gap-1.5">
                    <Link to="/wellness">
                      Open Wellness <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1">
              {galleryPreviews.map((item) => {
                const tone = toneStyles[item.tone];
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="focus-ring neuro-card group flex flex-col overflow-hidden sm:flex-col lg:flex-row lg:items-center"
                  >
                    <div className="aspect-[16/9] w-full shrink-0 overflow-hidden bg-muted lg:aspect-[4/3] lg:w-44">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 items-center justify-between gap-3 p-4">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tone.pill}`}
                        >
                          <Sparkles className="size-3" aria-hidden="true" /> Explore
                        </span>
                        <h3 className="mt-2 text-sm font-semibold text-foreground">{item.title}</h3>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {item.caption}
                        </p>
                      </div>
                      <ArrowRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section
          className="mx-auto w-full max-w-[1500px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12"
          aria-labelledby="workflows-title"
        >
          <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-marigold">
                Your day, your pace
              </p>
              <h2 id="workflows-title" className="text-2xl font-semibold leading-tight sm:text-3xl">
                Start where you are.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Choose what would feel useful right now. You can move between these spaces whenever
              you need.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workflows.map((workflow) => {
              const tone = toneStyles[workflow.tone];
              return (
                <Link
                  key={workflow.to}
                  to={workflow.to}
                  className={`focus-ring neuro-card group flex min-h-36 items-start gap-4 border-t-4 p-4 hover:-translate-y-0.5 sm:min-h-40 sm:p-5 ${tone.borderAccent}`}
                >
                  <span
                    className={`flex size-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${tone.iconBox}`}
                  >
                    <workflow.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 pt-0.5">
                    <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      {workflow.title}
                      <ArrowRight
                        className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                      {workflow.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="flex min-h-14 flex-col justify-center gap-1 border-t border-border/70 px-5 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span>NeuroEase is ready when you are.</span>
        <span>Stress analysis runs on-device. No audio is stored.</span>
      </footer>
    </div>
  );
}
