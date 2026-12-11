import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNeuroEase } from "@/hooks/useNeuroEase";

export interface WellnessExercise {
  id: string;
  title: string;
  description: string;
  duration: number;
  steps: string[];
  kind: "exercise" | "worksheet" | "mood";
}

const moodOptions = [
  { score: 1, emoji: "😟", label: "Low" },
  { score: 2, emoji: "🙁", label: "A little low" },
  { score: 3, emoji: "😐", label: "Okay" },
  { score: 4, emoji: "🙂", label: "Good" },
  { score: 5, emoji: "😊", label: "Great" },
];

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}

export function WellnessSessionDialog({
  exercise,
  open,
  onOpenChange,
}: {
  exercise: WellnessExercise | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { addMoodCheckIn, settings } = useNeuroEase();
  const [step, setStep] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [mood, setMood] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [thought, setThought] = useState("");
  const [evidence, setEvidence] = useState("");
  const [reframe, setReframe] = useState("");
  const [saved, setSaved] = useState(false);

  const steps = exercise?.steps ?? [];
  const totalDurationSeconds = (exercise?.duration ?? 1) * 60;
  const reframeReady = Boolean(thought.trim() && evidence.trim() && reframe.trim());

  useEffect(() => {
    if (!timerRunning) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value + 1 >= totalDurationSeconds) {
          setTimerRunning(false);
          return totalDurationSeconds;
        }
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning, totalDurationSeconds]);

  useEffect(() => {
    if (!open) {
      setStep(0);
      setTimerRunning(false);
      setShowVideo(false);
      setSeconds(0);
      setMood(null);
      setNote("");
      setThought("");
      setEvidence("");
      setReframe("");
      setSaved(false);
    }
  }, [open]);

  const remaining = useMemo(
    () => Math.max(0, totalDurationSeconds - seconds),
    [totalDurationSeconds, seconds],
  );

  if (!exercise) return null;

  const moveStep = (direction: -1 | 1) =>
    setStep((current) => Math.max(0, Math.min(steps.length - 1, current + direction)));
  const saveMood = () => {
    if (mood === null) return;
    addMoodCheckIn(mood, note);
    setSaved(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-sunshine/60 sm:rounded-2xl">
        <DialogHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-sunshine/45 text-primary-foreground">
            <Clock3 className="size-5" aria-hidden="true" />
          </div>
          <DialogTitle className="text-xl">{exercise.title}</DialogTitle>
          <DialogDescription className="leading-6">{exercise.description}</DialogDescription>
        </DialogHeader>

        <div className="mt-2 rounded-xl border border-sunshine/40 bg-sunshine/15 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Session timer</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {clock(remaining)}
              </p>
            </div>
            <div className="flex gap-2">
              {exercise.kind === "exercise" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-11 gap-1.5 bg-card"
                  onClick={() => setShowVideo((current) => !current)}
                  aria-pressed={showVideo}
                >
                  <Film className="size-4 text-marigold" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {showVideo ? "Hide visual" : "Garden visual"}
                  </span>
                </Button>
              ) : null}
              <Button
                variant="outline"
                size="icon"
                className="min-h-11 min-w-11 bg-card"
                aria-label={timerRunning ? "Pause timer" : "Start timer"}
                onClick={() => setTimerRunning((running) => !running)}
              >
                {timerRunning ? <Pause className="size-4" /> : <Play className="size-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="min-h-11 min-w-11"
                aria-label="Reset timer"
                onClick={() => {
                  setTimerRunning(false);
                  setSeconds(0);
                }}
              >
                <RotateCcw className="size-4" />
              </Button>
            </div>
          </div>
          {showVideo && exercise.kind === "exercise" ? (
            <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
              <video
                src="/neuroease-garden-reset.mp4"
                poster="/neuroease-wellness-sanctuary.jpg"
                autoPlay={!settings.reducedMotion}
                controls
                muted
                loop
                playsInline
                aria-label="Calming sunlit garden visual"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          ) : null}
        </div>

        {exercise.kind === "mood" ? (
          <div className="space-y-5">
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">How are you feeling right now?</legend>
              <div className="grid grid-cols-5 gap-2">
                {moodOptions.map((option) => (
                  <button
                    key={option.score}
                    type="button"
                    aria-pressed={mood === option.score}
                    onClick={() => setMood(option.score)}
                    className={`focus-ring flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border text-center transition-colors ${mood === option.score ? "border-sunshine bg-sunshine/40 shadow-xs" : "border-border hover:bg-sunshine/15"}`}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {option.emoji}
                    </span>
                    <span className="text-[10px] font-medium leading-4 text-foreground">
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="space-y-2">
              <Label htmlFor="mood-note">
                Anything you’d like to note?{" "}
                <span className="font-normal text-muted-foreground">Optional</span>
              </Label>
              <Textarea
                id="mood-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="A few words for yourself"
                className="min-h-20"
              />
            </div>
            {saved ? (
              <p className="rounded-lg bg-mint/40 px-3 py-2 text-sm text-foreground" role="status">
                Your check-in has been saved on this device.
              </p>
            ) : null}
            <Button
              className="min-h-11 w-full bg-sunshine text-primary-foreground hover:bg-sunshine/90"
              onClick={saveMood}
              disabled={mood === null || saved}
            >
              <Check className="size-4" aria-hidden="true" /> Save check-in
            </Button>
          </div>
        ) : exercise.kind === "worksheet" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="thought-field">What thought is on your mind?</Label>
              <Textarea
                id="thought-field"
                value={thought}
                onChange={(event) => setThought(event.target.value)}
                placeholder="Write the thought as it came up"
                className="min-h-16"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="evidence-field">What supports it, and what might not?</Label>
              <Textarea
                id="evidence-field"
                value={evidence}
                onChange={(event) => setEvidence(event.target.value)}
                placeholder="Notice what you know so far"
                className="min-h-16"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reframe-field">What is a more balanced way to see it?</Label>
              <Textarea
                id="reframe-field"
                value={reframe}
                onChange={(event) => setReframe(event.target.value)}
                placeholder="Try a kinder, more complete thought"
                className="min-h-16"
              />
            </div>
            {reframeReady ? (
              <div className="rounded-xl border border-sunshine/60 bg-sunshine/25 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-marigold">
                  <Sparkles className="size-3.5" aria-hidden="true" /> A balanced summary
                </p>
                <p className="mt-2 text-sm leading-6 text-foreground">“{reframe.trim()}”</p>
              </div>
            ) : (
              <p className="text-xs leading-5 text-muted-foreground">
                Your reflection stays on this device. Fill in all three fields to see a balanced
                summary.
              </p>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                Step {step + 1} of {steps.length}
              </p>
              <div className="flex gap-1.5" aria-hidden="true">
                {steps.map((_, index) => (
                  <span
                    key={index}
                    className={`h-1.5 w-7 rounded-full ${index <= step ? "bg-sunshine" : "bg-muted"}`}
                  />
                ))}
              </div>
            </div>
            <p className="min-h-24 rounded-xl border border-sunshine/45 bg-card px-4 py-5 text-lg leading-8 text-foreground shadow-xs">
              {steps[step] ?? "Take a comfortable moment before you return."}
            </p>
            <div className="mt-4 flex justify-between gap-3">
              <Button
                variant="ghost"
                className="min-h-11"
                onClick={() => moveStep(-1)}
                disabled={step === 0}
              >
                <ChevronLeft className="size-4" />
                Back
              </Button>
              <Button
                className="min-h-11 bg-sunshine text-primary-foreground hover:bg-sunshine/90"
                onClick={() => (step + 1 < steps.length ? moveStep(1) : onOpenChange(false))}
              >
                {step + 1 < steps.length ? (
                  <>
                    Next step <ChevronRight className="size-4" />
                  </>
                ) : (
                  <>
                    Finish <Check className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
