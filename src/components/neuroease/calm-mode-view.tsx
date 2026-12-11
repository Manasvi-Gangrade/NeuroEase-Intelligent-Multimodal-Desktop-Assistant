import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Film, Leaf, RotateCcw, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CalmVideoCard } from "@/components/neuroease/shared";
import type { NeuroTask } from "@/hooks/useNeuroEase";

const prompts = [
  "What evidence do I have for this thought?",
  "What would I tell someone I care about right now?",
  "Is there a smaller, kinder next step?",
  "What is within my control in this moment?",
];

const breathPhases = ["Inhale", "Hold", "Exhale"] as const;

export function CalmModeView({
  stress,
  tasks,
  reducedMotion,
  onToggleTask,
  onReturn,
}: {
  stress: number;
  tasks: NeuroTask[];
  reducedMotion: boolean;
  onToggleTask: (id: string) => void;
  onReturn: () => void;
}) {
  const systemPrefersReducedMotion = useReducedMotion();
  const staticMotion = Boolean(reducedMotion || systemPrefersReducedMotion);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [promptIndex, setPromptIndex] = useState(0);
  const [showGardenVideo, setShowGardenVideo] = useState(true);
  const phaseIndex = elapsedSeconds % 14 < 4 ? 0 : elapsedSeconds % 14 < 8 ? 1 : 2;
  const phase = breathPhases[phaseIndex] ?? "Inhale";
  const secondsLeft =
    phaseIndex === 0
      ? 4 - (elapsedSeconds % 4)
      : phaseIndex === 1
        ? 8 - (elapsedSeconds % 14)
        : 14 - (elapsedSeconds % 14);
  const cycle = Math.floor(elapsedSeconds / 14) + 1;

  useEffect(() => {
    const timer = window.setInterval(() => setElapsedSeconds((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <motion.section
      className="mx-auto flex min-h-[calc(100vh-7rem)] w-full max-w-5xl flex-col items-center justify-center py-8 text-center sm:py-12"
      initial={staticMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: staticMotion ? 0 : 0.6, ease: "easeOut" }}
      aria-labelledby="calm-title"
    >
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex min-h-11 items-center gap-2 rounded-full border border-calm/25 bg-card/80 px-4 py-2 text-sm font-medium text-calm shadow-xs">
          <Leaf className="size-4" aria-hidden="true" />
          <span>Calm mode is on</span>
          <span className="ml-1 rounded-full bg-sunshine/45 px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
            Stress {stress}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 gap-2 rounded-full bg-card/80"
          onClick={() => setShowGardenVideo((value) => !value)}
        >
          <Film className="size-4 text-marigold" aria-hidden="true" />
          {showGardenVideo ? "Hide garden video" : "Show garden video"}
        </Button>
      </div>

      <h1
        id="calm-title"
        className="max-w-2xl text-3xl font-semibold leading-tight text-foreground sm:text-4xl"
      >
        We noticed you may be overwhelmed. Let’s slow down.
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
        Nothing needs to be solved all at once. Stay here for a few breaths.
      </p>

      <div className="my-8 grid w-full items-center gap-8 lg:my-10 lg:grid-cols-12">
        <div className="flex flex-col items-center lg:col-span-4">
          <motion.div
            className="relative flex size-48 items-center justify-center rounded-full border-2 border-calm/25 bg-gradient-to-br from-sky/35 via-mint/25 to-sunshine/25 shadow-sm sm:size-56"
            animate={staticMotion ? false : { scale: phaseIndex === 2 ? 0.9 : 1.08 }}
            transition={{
              duration: phaseIndex === 0 ? 4 : phaseIndex === 1 ? 4 : 6,
              ease: "easeInOut",
            }}
            aria-hidden="true"
          >
            <div className="flex size-36 items-center justify-center rounded-full bg-card/50 backdrop-blur sm:size-44">
              <div className="flex size-24 items-center justify-center rounded-full bg-calm/20 sm:size-32">
                <span className="text-2xl font-medium text-calm">
                  {staticMotion ? "Breathe" : phase}
                </span>
              </div>
            </div>
          </motion.div>
          <p className="mt-5 text-xl font-medium text-foreground" aria-live="polite">
            {staticMotion ? "Inhale 4 · Hold 4 · Exhale 6" : `${phase} · ${secondsLeft}s`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Cycle {cycle}</p>
        </div>

        {showGardenVideo ? (
          <div className="text-left lg:col-span-4">
            <CalmVideoCard
              title="Sunlit garden breather"
              description="Watch the breeze or pause anytime."
              reducedMotion={staticMotion}
              autoPlayWhenAllowed={!staticMotion}
              compact
            />
          </div>
        ) : null}

        <div
          className={`w-full text-left ${showGardenVideo ? "lg:col-span-4" : "mx-auto max-w-md lg:col-span-8"}`}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Sparkles className="size-4 text-marigold" aria-hidden="true" />
              Only what matters next
            </h2>
            <span className="rounded-full bg-card/80 px-2.5 py-0.5 text-xs text-muted-foreground">
              {Math.min(tasks.length, 3)} tasks
            </span>
          </div>
          <div className="space-y-2">
            {tasks.slice(0, 3).map((task) => (
              <label
                key={task.id}
                className="flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl border border-border/80 bg-card/75 px-4 py-3 transition-colors hover:bg-card"
              >
                <Checkbox
                  checked={task.completed}
                  onCheckedChange={() => onToggleTask(task.id)}
                  aria-label={`Mark ${task.title} ${task.completed ? "incomplete" : "complete"}`}
                />
                <span
                  className={`text-sm leading-5 ${task.completed ? "text-muted-foreground line-through" : "text-foreground"}`}
                >
                  {task.title}
                </span>
              </label>
            ))}
            {tasks.length === 0 ? (
              <p className="rounded-xl bg-card/65 p-4 text-sm text-muted-foreground">
                No tasks waiting right now.
              </p>
            ) : null}
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-card/65 p-3 text-xs leading-5 text-muted-foreground">
            <RotateCcw className="mt-0.5 size-4 shrink-0 text-calm" aria-hidden="true" />
            Your next steps stay small. You can return to your full workspace whenever you’re ready.
          </div>
        </div>
      </div>

      <div className="neuro-card w-full max-w-2xl p-5 text-left sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-calm">
          A CBT-inspired prompt
        </p>
        <p className="mt-3 text-xl font-medium leading-8 text-foreground" aria-live="polite">
          “{prompts[promptIndex] ?? prompts[0]}”
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-between">
          <Button
            variant="ghost"
            className="min-h-11 justify-start"
            onClick={() => setPromptIndex((index) => (index + 1) % prompts.length)}
          >
            Next prompt <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
          <Button
            className="min-h-11 bg-sunshine text-primary-foreground hover:bg-sunshine/90"
            onClick={onReturn}
          >
            <Check className="size-4" aria-hidden="true" /> I feel better
          </Button>
        </div>
      </div>

      <Button variant="outline" className="mt-6 min-h-11" onClick={onReturn}>
        Return to Focus Mode
      </Button>
    </motion.section>
  );
}
