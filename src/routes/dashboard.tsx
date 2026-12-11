import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowUpRight,
  Check,
  Clock3,
  Film,
  Focus,
  Hand,
  Leaf,
  Lightbulb,
  Mic,
  Plus,
  Sparkles,
  Sun,
  Target,
  Volume2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Panel,
  PageHeading,
  MetricTile,
  StressGauge,
  WellnessRing,
} from "@/components/neuroease/shared";
import { neuroEaseHead } from "@/lib/neuroease-seo";
import { sortTasksForEnergy, useNeuroEase, type Effort } from "@/hooks/useNeuroEase";

export const Route = createFileRoute("/dashboard")({
  head: () =>
    neuroEaseHead(
      "Dashboard | NeuroEase",
      "Your stress-aware workspace, task list, and daily activity in one view.",
    ),
  component: Dashboard,
});

const effortLabel: Record<Effort, string> = {
  low: "Low effort",
  medium: "Medium effort",
  high: "High effort",
};
const effortTone: Record<Effort, string> = {
  low: "bg-mint/45 text-foreground",
  medium: "bg-sunshine/45 text-primary-foreground",
  high: "bg-coral/25 text-foreground",
};

function Dashboard() {
  const {
    stress,
    level,
    tasks,
    activities,
    lastCommand,
    listening,
    gesture,
    lights,
    focusMinutes,
    breaksTaken,
    commandsUsed,
    isConnected,
    addTask,
    toggleTask,
    setBrightness,
    setMode,
  } = useNeuroEase();
  const [taskTitle, setTaskTitle] = useState("");
  const [taskEffort, setTaskEffort] = useState<Effort>("medium");
  const orderedTasks = sortTasksForEnergy(tasks, level);

  const submitTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!taskTitle.trim()) return;
    addTask(taskTitle, taskEffort);
    setTaskTitle("");
  };

  return (
    <div>
      <PageHeading
        eyebrow="Tuesday, your pace"
        title="Good morning, Manasvi"
        description="Your day is moving at a steady rhythm. Here’s what’s happening right now."
        icon={Sun}
        tone="sunshine"
        action={
          <div className="inline-flex min-h-10 items-center gap-2 rounded-full border border-sunshine/60 bg-sunshine/30 px-3.5 text-xs font-semibold text-primary-foreground">
            <span className="size-2 rounded-full bg-positive" /> Stress-aware workspace
          </div>
        }
      />

      <section className="mb-4 grid gap-4 xl:grid-cols-12" aria-label="Today's wellness overview">
        <Panel
          title="Stress check-in"
          description="Live reading from your NeuroEase engine"
          className="xl:col-span-5"
        >
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:items-center">
            <StressGauge value={stress} level={level} />
            <div className="flex w-full flex-col gap-5 sm:max-w-[230px]">
              <WellnessRing score={78} />
              <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-4">
                <div>
                  <p className="text-2xl font-semibold text-foreground">
                    {focusMinutes}
                    <span className="ml-1 text-sm font-medium text-muted-foreground">min</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Focus today</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-foreground">{breaksTaken}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Breaks taken</p>
                </div>
              </div>
            </div>
          </div>
        </Panel>
        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-7 xl:grid-cols-3">
          <MetricTile
            label="Commands used"
            value={commandsUsed}
            detail="hands-free"
            icon={Volume2}
            tone="sky"
          />
          <MetricTile
            label="Focus time"
            value={`${focusMinutes}m`}
            detail="today"
            icon={Target}
            trend="up"
            tone="sunshine"
          />
          <MetricTile
            label="Breaks taken"
            value={breaksTaken}
            detail="nice pacing"
            icon={Clock3}
            trend="down"
            tone="mint"
          />
          <div className="neuro-card border-sunshine/55 bg-gradient-to-r from-sunshine/22 via-card to-mint/20 p-4 sm:col-span-2 xl:col-span-3">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <img
                  src="/neuroease-sunbeam-buddy.png"
                  alt="Sunbeam mascot"
                  className="size-12 shrink-0 rounded-2xl bg-card object-cover p-1 ring-2 ring-sunshine"
                />
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    A little breathing room
                    <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {isConnected ? "Live support" : "Demo snapshot"}
                    </span>
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    You’ve made space for {breaksTaken} resets today. Keep choosing what feels
                    manageable.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  asChild
                  size="sm"
                  className="min-h-10 gap-1.5 bg-sunshine text-xs font-semibold text-primary-foreground hover:bg-sunshine/90"
                >
                  <Link to="/focus">
                    <Focus className="size-3.5" aria-hidden="true" /> Focus timer
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="min-h-10 gap-1.5 bg-card text-xs"
                >
                  <Link to="/wellness">
                    <Film className="size-3.5 text-positive" aria-hidden="true" /> Garden reset
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="min-h-10 gap-1.5 bg-card text-xs"
                  onClick={() => setMode("calm")}
                >
                  <Leaf className="size-3.5 text-calm" aria-hidden="true" /> Calm mode
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Panel
        className="mb-4"
        title="Live status"
        description="Your hands-free controls are ready when you need them."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-sky/35 bg-sky/14 p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky/40 text-foreground">
              <Hand className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Gesture detected</p>
              <p className="mt-1 text-sm font-semibold capitalize text-foreground">
                {gesture === "none" ? "No gesture" : gesture}
              </p>
            </div>
            <span className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground">
              <span
                className={`size-2 rounded-full ${gesture === "none" ? "bg-muted-foreground/50" : "bg-positive"}`}
              />
              {gesture === "none" ? "Ready" : "Active"}
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-mint/45 bg-mint/18 p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint/50 text-foreground">
              <Mic className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Microphone</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {listening ? "Listening…" : "Paused"}
              </p>
            </div>
            {listening ? (
              <div
                className="ml-auto flex h-6 items-center gap-1"
                role="img"
                aria-label="Microphone audio activity"
              >
                {[10, 19, 13, 23, 12, 17, 8].map((height, index) => (
                  <span
                    key={index}
                    className="wave-bar w-1 rounded-full bg-positive"
                    style={{ height }}
                  />
                ))}
              </div>
            ) : (
              <span className="ml-auto rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">
                Muted
              </span>
            )}
          </div>
          <div className="min-w-0 rounded-xl border border-sunshine/45 bg-sunshine/16 p-4">
            <div className="flex items-center gap-2">
              <Volume2 className="size-4 text-marigold" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Last voice command</p>
            </div>
            <p className="mt-2 truncate text-sm font-semibold text-foreground">
              “{lastCommand.text}”
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground" aria-live="polite">
              {lastCommand.feedback}
            </p>
          </div>
        </div>
      </Panel>

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Panel
          title="Task queue"
          description="Small steps, in the order that works for you."
          className="xl:col-span-7"
          action={
            level === "high" ? (
              <Badge className="min-h-7 gap-1.5 border-0 bg-sunshine/55 text-primary-foreground">
                <Sparkles className="size-3" aria-hidden="true" /> Reordered for your energy
              </Badge>
            ) : undefined
          }
        >
          {level === "high" ? (
            <p className="mb-3 text-xs leading-5 text-muted-foreground">
              Low-effort tasks are first while your stress is high. You can still choose any task.
            </p>
          ) : null}
          <form onSubmit={submitTask} className="mb-4 flex flex-col gap-2 sm:flex-row">
            <Label htmlFor="new-task" className="sr-only">
              Add a task
            </Label>
            <Input
              id="new-task"
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="Add a task you want to remember"
              className="min-h-11 flex-1 bg-background"
            />
            <label htmlFor="task-effort" className="sr-only">
              Task effort
            </label>
            <select
              id="task-effort"
              value={taskEffort}
              onChange={(event) => setTaskEffort(event.target.value as Effort)}
              className="min-h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="low">Low effort</option>
              <option value="medium">Medium effort</option>
              <option value="high">High effort</option>
            </select>
            <Button
              type="submit"
              className="min-h-11 bg-sunshine font-semibold text-primary-foreground hover:bg-sunshine/90"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add task</span>
            </Button>
          </form>
          {orderedTasks.length > 0 ? (
            <ul className="space-y-2">
              {orderedTasks.map((task, index) => (
                <li
                  key={task.id}
                  className="flex min-h-[58px] items-center gap-3 rounded-xl border border-border/75 px-3 py-2.5 transition-colors hover:bg-sunshine/12 sm:px-4"
                >
                  <Checkbox
                    id={`task-${task.id}`}
                    checked={task.completed}
                    onCheckedChange={() => toggleTask(task.id)}
                    aria-label={`${task.completed ? "Reopen" : "Complete"} ${task.title}`}
                  />
                  <label
                    htmlFor={`task-${task.id}`}
                    className={`min-w-0 flex-1 cursor-pointer text-sm leading-5 ${task.completed ? "text-muted-foreground line-through" : "text-foreground"}`}
                  >
                    {task.title}
                  </label>
                  <Badge
                    variant="secondary"
                    className={`hidden shrink-0 border-0 text-[10px] font-semibold sm:inline-flex ${effortTone[task.effort]}`}
                  >
                    {effortLabel[task.effort]}
                  </Badge>
                  {index === 0 && level === "high" ? (
                    <span className="sr-only">Suggested first task</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl bg-muted/50 px-4 py-8 text-center">
              <Check className="mx-auto size-6 text-positive" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium">Your queue is clear.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add a task whenever one comes to mind.
              </p>
            </div>
          )}
        </Panel>

        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
          <Panel
            title="Recent activity"
            description="A light touch of what’s happened today."
            className="sm:col-span-2 xl:col-span-1"
          >
            {activities.length > 0 ? (
              <ol className="space-y-4">
                {activities.slice(0, 4).map((activity, index) => (
                  <li key={activity.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex size-8 items-center justify-center rounded-full ${activity.kind === "voice" ? "bg-sky/40 text-foreground" : activity.kind === "reminder" ? "bg-coral/25 text-foreground" : "bg-sunshine/45 text-primary-foreground"}`}
                      >
                        {activity.kind === "voice" ? (
                          <Volume2 className="size-4" aria-hidden="true" />
                        ) : activity.kind === "reminder" ? (
                          <Clock3 className="size-4" aria-hidden="true" />
                        ) : (
                          <Activity className="size-4" aria-hidden="true" />
                        )}
                      </span>
                      {index < Math.min(activities.length, 4) - 1 ? (
                        <span className="mt-1 w-px flex-1 bg-border" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1 pb-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">{activity.title}</p>
                        <time className="shrink-0 text-[11px] text-muted-foreground">
                          {activity.time}
                        </time>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {activity.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Your activity will appear here as you go.
              </p>
            )}
          </Panel>

          <Panel
            title="Smart environment"
            description="Soft light follows your energy."
            className="xl:col-span-1"
          >
            <div className="flex items-center justify-between gap-3 rounded-xl border border-sunshine/40 bg-sunshine/16 p-3">
              <div className="flex items-center gap-3">
                <span
                  className="flex size-10 items-center justify-center rounded-xl bg-sunshine text-primary-foreground transition-shadow"
                  style={{
                    boxShadow: lights.on
                      ? `0 0 ${Math.round(lights.brightness * 0.24)}px color-mix(in oklab, var(--color-sunshine) 85%, transparent)`
                      : "none",
                  }}
                >
                  <Lightbulb className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Desk light</p>
                  <p className="text-xs text-muted-foreground">
                    {lights.on ? "On" : "Off"} · warm sunlit glow
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                via MQTT
              </span>
            </div>
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <Label htmlFor="brightness" className="text-xs text-muted-foreground">
                  Brightness
                </Label>
                <span className="text-xs font-semibold tabular-nums text-foreground">
                  {lights.brightness}%
                </span>
              </div>
              <input
                id="brightness"
                type="range"
                min="0"
                max="100"
                value={lights.brightness}
                onChange={(event) => setBrightness(Number(event.target.value))}
                className="h-2 w-full cursor-pointer accent-sunshine"
                aria-label="Smart light brightness"
              />
              <div className="mt-3 flex items-center gap-2">
                <span className="size-4 rounded-full bg-sunshine ring-2 ring-coral/40" />
                <span className="text-xs text-muted-foreground">Warm soft glow</span>
                <span className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground">
                  <ArrowUpRight className="size-3" aria-hidden="true" /> Adapts to stress
                </span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
