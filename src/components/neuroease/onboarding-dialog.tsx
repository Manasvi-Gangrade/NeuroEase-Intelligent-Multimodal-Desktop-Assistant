import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Hand, Mic, ShieldCheck, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNeuroEase, type StressLevel } from "@/hooks/useNeuroEase";

const sensitivityOptions: Array<{ value: StressLevel; label: string; detail: string }> = [
  { value: "low", label: "Gentle", detail: "Only respond when stress is clearly high" },
  { value: "medium", label: "Balanced", detail: "A steady mix of support and space" },
  { value: "high", label: "Responsive", detail: "Offer support sooner when stress rises" },
];

export function OnboardingDialog() {
  const { showOnboarding, completeOnboarding } = useNeuroEase();
  const [step, setStep] = useState(0);
  const [sensitivity, setSensitivity] = useState<StressLevel>("medium");

  const finish = () => completeOnboarding(sensitivity);

  return (
    <Dialog open={showOnboarding}>
      <DialogContent
        className="max-w-lg border-2 border-sunshine/60 p-0 sm:rounded-2xl"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-2" aria-label={`Step ${step + 1} of 3`}>
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={`h-2 flex-1 rounded-full transition-colors ${index <= step ? "bg-sunshine" : "bg-muted"}`}
              />
            ))}
          </div>

          {step === 0 ? (
            <>
              <div className="mb-5 flex items-center gap-3">
                <img
                  src="/neuroease-sunbeam-buddy.png"
                  alt="Sunbeam mascot"
                  className="size-14 rounded-2xl bg-sunshine/30 object-cover p-1 ring-2 ring-sunshine"
                />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/40 px-3 py-1 text-xs font-semibold text-foreground">
                  <Sparkles className="size-3.5 text-marigold" aria-hidden="true" /> Welcome to
                  NeuroEase
                </span>
              </div>
              <DialogHeader className="text-left">
                <DialogTitle className="text-2xl">A calmer, brighter way to work</DialogTitle>
                <DialogDescription className="mt-2 text-sm leading-6">
                  NeuroEase notices when your energy shifts, keeps the next step manageable, and
                  gives you quick ways to pause.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-5 rounded-xl border border-sunshine/45 bg-sunshine/20 p-4 text-sm leading-6 text-foreground">
                Your dashboard starts with demo activity until your local NeuroEase engine connects.
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-sky/35 text-foreground">
                <ShieldCheck className="size-6" aria-hidden="true" />
              </div>
              <DialogHeader className="text-left">
                <DialogTitle className="text-2xl">Your camera and microphone</DialogTitle>
                <DialogDescription className="mt-2 text-sm leading-6">
                  Camera and microphone access are only used when you connect the local engine and
                  choose to enable them. You can pause controls at any time.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-sky/45 bg-sky/15 p-4">
                  <Hand className="mb-3 size-5 text-calm" aria-hidden="true" />
                  <p className="font-medium">Hand gestures</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Move, click, and scroll without a mouse.
                  </p>
                </div>
                <div className="rounded-xl border border-mint/55 bg-mint/20 p-4">
                  <Mic className="mb-3 size-5 text-positive" aria-hidden="true" />
                  <p className="font-medium">Voice commands</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Audio is not stored by NeuroEase.
                  </p>
                </div>
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-sunshine/45 text-primary-foreground">
                <Sparkles className="size-6" aria-hidden="true" />
              </div>
              <DialogHeader className="text-left">
                <DialogTitle className="text-2xl">Choose your stress sensitivity</DialogTitle>
                <DialogDescription className="mt-2 text-sm leading-6">
                  You can change this any time in Settings.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-5 space-y-2" role="radiogroup" aria-label="Stress sensitivity">
                {sensitivityOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={sensitivity === option.value}
                    onClick={() => setSensitivity(option.value)}
                    className={`focus-ring flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${sensitivity === option.value ? "border-sunshine bg-sunshine/35" : "border-border hover:bg-muted/60"}`}
                  >
                    <span>
                      <span className="block text-sm font-semibold">{option.label}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {option.detail}
                      </span>
                    </span>
                    {sensitivity === option.value ? (
                      <Check
                        className="size-5 shrink-0 text-primary-foreground"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          <div className="mt-7 flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              className="min-h-11"
              disabled={step === 0}
              onClick={() => setStep((current) => Math.max(0, current - 1))}
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </Button>
            {step < 2 ? (
              <Button
                className="min-h-11 bg-sunshine text-primary-foreground hover:bg-sunshine/90"
                onClick={() => setStep((current) => Math.min(2, current + 1))}
              >
                Continue <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                className="min-h-11 bg-sunshine text-primary-foreground hover:bg-sunshine/90"
                onClick={finish}
              >
                Open my workspace <Check className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
