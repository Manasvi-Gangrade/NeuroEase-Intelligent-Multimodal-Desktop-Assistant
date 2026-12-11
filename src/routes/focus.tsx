import { createFileRoute } from "@tanstack/react-router";
import {
  BellOff,
  Check,
  Clock3,
  Coffee,
  Focus,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  TimerReset,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { IllustratedBanner, MetricTile, PageHeading, Panel } from "@/components/neuroease/shared";
import { useNeuroEase } from "@/hooks/useNeuroEase";
import { neuroEaseHead } from "@/lib/neuroease-seo";

export const Route = createFileRoute("/focus")({
  head: () =>
    neuroEaseHead(
      "Focus timer | NeuroEase",
      "Set a gentle focus rhythm with flexible sessions, breaks, and notification pauses.",
    ),
  component: FocusPage,
});

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const remainder = Math.max(0, seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function FocusPage() {
  const {
    level,
    settings,
    updateSettings,
    focusMinutes,
    breaksTaken,
    setMode,
    focusLength,
    breakLength,
    effectiveFocusLength,
    focusPhase,
    focusSecondsRemaining,
    focusRunning,
    focusSessions,
    setFocusLength,
    setBreakLength,
    toggleFocusRunning,
    resetFocusTimer,
    startBreakNow,
  } = useNeuroEase();

  const activeTotal = Math.max(
    1,
    (focusPhase === "focus" ? effectiveFocusLength : breakLength) * 60,
  );
  const progress = Math.max(0, Math.min(100, 100 - (focusSecondsRemaining / activeTotal) * 100));

  return (
    <div>
      <PageHeading
        eyebrow="Focus"
        title="One thing at a time"
        description="Choose a rhythm that feels kind to your attention. Your work can pause when you need it to."
        icon={Focus}
        tone="coral"
        action={
          <Badge
            variant="secondary"
            className="min-h-8 gap-1.5 border-0 bg-sunshine/45 px-3 text-primary-foreground"
          >
            <BellOff className="size-3.5" aria-hidden="true" /> Notifications paused
          </Badge>
        }
      />

      <IllustratedBanner
        imageSrc="/neuroease-focus-companion.jpg"
        imageAlt="Clay illustration of a sunshine-yellow hourglass timer, mint mug, and potted plant on a sunlit desk."
        badge="Steady rhythm"
        title="Your timer stays alive while you explore"
        description="Start a focus block here, check your dashboard or tasks anytime, and see your live countdown right in the top bar."
        icon={Sparkles}
        tone="sunshine"
        className="mb-5"
        action={
          <div className="flex flex-wrap gap-2">
            {[15, 25, 45].map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={focusLength === preset ? "default" : "outline"}
                className={`min-h-9 rounded-full px-3.5 text-xs ${focusLength === preset ? "bg-sunshine font-semibold text-primary-foreground hover:bg-sunshine/90" : "bg-card"}`}
                onClick={() => setFocusLength(preset)}
              >
                {preset} min preset
              </Button>
            ))}
          </div>
        }
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <MetricTile
          label="Focus minutes today"
          value={focusMinutes}
          detail="minutes"
          icon={Clock3}
          tone="sunshine"
        />
        <MetricTile
          label="Breaks taken"
          value={breaksTaken}
          detail="today"
          icon={Coffee}
          tone="mint"
        />
        <MetricTile
          label="Completed sessions"
          value={focusSessions.length}
          detail="this workspace"
          icon={Check}
          tone="coral"
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Panel
          title="Focus timer"
          description="A 25-minute focus and 5-minute break rhythm, ready to adjust."
          className="xl:col-span-7"
        >
          <div className="flex flex-col items-center py-4 sm:py-7">
            <div
              className={`mb-4 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${focusPhase === "focus" ? "bg-sunshine/50 text-primary-foreground" : "bg-sky/40 text-foreground"}`}
            >
              {focusPhase === "focus" ? (
                <Clock3 className="size-3.5" aria-hidden="true" />
              ) : (
                <Coffee className="size-3.5" aria-hidden="true" />
              )}
              {focusPhase === "focus" ? "Focus session" : "Break time"}
            </div>
            <div
              className="flex size-64 items-center justify-center rounded-full p-3.5 shadow-sm transition-all sm:size-72"
              style={{
                background:
                  focusPhase === "focus"
                    ? `conic-gradient(var(--color-sunshine) ${progress}%, var(--color-muted) 0)`
                    : `conic-gradient(var(--color-calm) ${progress}%, var(--color-muted) 0)`,
              }}
              role="timer"
              aria-label={`${focusPhase === "focus" ? "Focus" : "Break"} time remaining ${clock(focusSecondsRemaining)}`}
            >
              <div className="flex size-full flex-col items-center justify-center rounded-full bg-card shadow-inner">
                <p
                  className="text-5xl font-semibold tracking-normal text-foreground tabular-nums sm:text-6xl"
                  aria-live="off"
                >
                  {clock(focusSecondsRemaining)}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {focusRunning ? "You’re doing fine" : "Ready when you are"}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                className="min-h-12 min-w-36 bg-sunshine font-semibold text-primary-foreground hover:bg-sunshine/90"
                onClick={toggleFocusRunning}
              >
                {focusRunning ? (
                  <Pause className="size-4" aria-hidden="true" />
                ) : (
                  <Play className="size-4" aria-hidden="true" />
                )}
                {focusRunning ? "Pause" : "Start focus"}
              </Button>
              <Button variant="outline" className="min-h-12" onClick={resetFocusTimer}>
                <RotateCcw className="size-4" aria-hidden="true" /> Reset
              </Button>
              <Button variant="ghost" className="min-h-12" onClick={startBreakNow}>
                <Coffee className="size-4 text-positive" aria-hidden="true" /> Take a break
              </Button>
            </div>
          </div>
        </Panel>

        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
          <Panel title="Session length" description="Adjust the timing to match your energy.">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="focus-length">Focus minutes</Label>
                <Input
                  id="focus-length"
                  type="number"
                  min="10"
                  max="60"
                  step="5"
                  value={focusLength}
                  onChange={(event) => setFocusLength(Number(event.target.value))}
                  className="min-h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="break-length">Break minutes</Label>
                <Input
                  id="break-length"
                  type="number"
                  min="1"
                  max="20"
                  value={breakLength}
                  onChange={(event) => setBreakLength(Number(event.target.value))}
                  className="min-h-11"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-sunshine/35 bg-sunshine/15 p-4">
              <div>
                <p className="text-sm font-medium">Adaptive timing</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Shorter sessions when stress is medium or high.
                </p>
              </div>
              <Switch
                checked={settings.adaptiveTiming}
                onCheckedChange={(checked) => updateSettings({ adaptiveTiming: checked })}
                aria-label="Adaptive timing"
              />
            </div>
            {settings.adaptiveTiming && level !== "low" ? (
              <p className="mt-3 rounded-lg bg-coral/20 px-3 py-2 text-xs leading-5 text-foreground">
                Stress is {level}; this session is shortened to {effectiveFocusLength} minutes.
              </p>
            ) : null}
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <TimerReset className="size-4 text-marigold" aria-hidden="true" /> Your timer keeps
              running when you move to another page.
            </div>
          </Panel>

          <Panel title="Recent sessions" description="A gentle record of your focus time.">
            {focusSessions.length ? (
              <ul className="space-y-2">
                {focusSessions.map((session, index) => (
                  <li
                    key={`${session.time}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{session.label}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {session.time}
                      </span>
                    </span>
                    <Badge
                      variant="secondary"
                      className="border-0 bg-mint/45 font-semibold text-foreground"
                    >
                      {session.duration} min
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl bg-muted/50 px-4 py-7 text-center">
                <p className="text-sm font-medium">No sessions yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Start a focus session to see it here.
                </p>
              </div>
            )}
          </Panel>
        </div>
      </div>

      <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-sky/45 bg-sky/16 p-4 sm:flex-row sm:items-center sm:px-5">
        <div>
          <p className="text-sm font-semibold">Need a softer space?</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Calm mode brings your breathing guide, garden video, and next three tasks into view.
          </p>
        </div>
        <Button variant="outline" className="min-h-11 bg-card" onClick={() => setMode("calm")}>
          Open Calm Mode
        </Button>
      </div>
    </div>
  );
}
