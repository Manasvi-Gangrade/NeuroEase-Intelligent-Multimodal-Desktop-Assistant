import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Activity, Brain, Hand, Heart, Leaf, MoveRight, Sparkles, Wind } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CalmVideoCard,
  IllustratedBanner,
  PageHeading,
  Panel,
  toneStyles,
  type AccentTone,
} from "@/components/neuroease/shared";
import {
  WellnessSessionDialog,
  type WellnessExercise,
} from "@/components/neuroease/wellness-session-dialog";
import { useNeuroEase } from "@/hooks/useNeuroEase";
import { neuroEaseHead } from "@/lib/neuroease-seo";

export const Route = createFileRoute("/wellness")({
  head: () =>
    neuroEaseHead(
      "Wellness library | NeuroEase",
      "Short breathing, grounding, movement, and CBT-inspired exercises for the moments that need a reset.",
    ),
  component: WellnessPage,
});

const exercises: Array<WellnessExercise & { tone: AccentTone }> = [
  {
    id: "box",
    tone: "sky",
    title: "Box breathing",
    description: "A steady four-part rhythm to settle into.",
    duration: 2,
    kind: "exercise",
    steps: [
      "Sit or stand comfortably. Let your shoulders soften.",
      "Breathe in through your nose for four counts.",
      "Pause gently for four counts. No need to strain.",
      "Breathe out for four counts, then pause for four.",
      "Repeat at a comfortable pace. Stop if it does not feel right.",
    ],
  },
  {
    id: "478",
    tone: "mint",
    title: "4–7–8 breathing",
    description: "A slower breath with a longer, easy exhale.",
    duration: 3,
    kind: "exercise",
    steps: [
      "Rest your tongue comfortably and relax your jaw.",
      "Breathe in quietly for four counts.",
      "Hold gently for seven counts, or fewer if that feels better.",
      "Exhale slowly for eight counts. Keep it comfortable.",
      "Repeat three times, shortening the count whenever you need.",
    ],
  },
  {
    id: "grounding",
    tone: "sunshine",
    title: "5–4–3–2–1 grounding",
    description: "Notice the room around you, one sense at a time.",
    duration: 4,
    kind: "exercise",
    steps: [
      "Name five things you can see around you.",
      "Notice four things you can feel, like a chair or your feet.",
      "Listen for three sounds, near or far.",
      "Find two scents, or two breaths you can notice.",
      "Name one thing you can taste or one small thing you appreciate.",
    ],
  },
  {
    id: "body",
    tone: "lavender",
    title: "Body scan",
    description: "Check in gently from head to toe.",
    duration: 5,
    kind: "exercise",
    steps: [
      "Find a position that feels supportive. You can keep your eyes open.",
      "Notice your forehead, jaw, and shoulders without changing anything.",
      "Bring attention to your hands and the contact beneath them.",
      "Notice your back, hips, and legs against the chair or floor.",
      "Take one comfortable breath and return to what you were doing.",
    ],
  },
  {
    id: "stretch",
    tone: "coral",
    title: "Desk stretches",
    description: "Small movements to loosen up between tasks.",
    duration: 3,
    kind: "exercise",
    steps: [
      "Let your hands rest. Roll your shoulders slowly three times.",
      "Turn your head gently to one side, then the other.",
      "Stretch your fingers wide, then let them soften.",
      "Reach one arm up only as far as feels comfortable. Switch sides.",
      "Take a small walk or settle back into a comfortable posture.",
    ],
  },
  {
    id: "cbt",
    tone: "pink",
    title: "Thought reframing",
    description: "A CBT-inspired worksheet for another perspective.",
    duration: 5,
    kind: "worksheet",
    steps: [
      "Name the thought that is showing up.",
      "Notice what supports it and what might not.",
      "Write a more balanced way to see the situation.",
    ],
  },
];

function WellnessPage() {
  const { moodCheckIns, settings } = useNeuroEase();
  const [selected, setSelected] = useState<WellnessExercise | null>(null);
  const open = (exercise: WellnessExercise) => setSelected(exercise);
  const close = (isOpen: boolean) => {
    if (!isOpen) setSelected(null);
  };
  const moodExercise: WellnessExercise = {
    id: "mood",
    title: "Mood check-in",
    description: "A quick note for yourself. Choose the closest fit, not the perfect answer.",
    duration: 1,
    kind: "mood",
    steps: ["Notice how you feel right now, without needing to change it."],
  };

  return (
    <div>
      <PageHeading
        eyebrow="Wellness"
        title="A pause that fits your day"
        description="Choose a short practice for this moment. Move at your own pace and stop whenever you need."
        icon={Leaf}
        tone="mint"
        action={
          <Button
            className="min-h-11 gap-2 bg-sunshine font-semibold text-primary-foreground hover:bg-sunshine/90"
            onClick={() => open(moodExercise)}
          >
            <Heart className="size-4 text-coral" aria-hidden="true" /> Mood check-in
          </Button>
        }
      />

      <div className="mb-5 grid gap-4 lg:grid-cols-12">
        <IllustratedBanner
          imageSrc="/neuroease-wellness-sanctuary.jpg"
          imageAlt="Clay garden clearing with golden yellow and coral blossoms, sage leaves, and sky-blue butterflies."
          badge="Botanical sanctuary"
          title="Small resets add up"
          description="Pick a two-minute breathing loop, a gentle desk stretch, or a visual garden pause whenever your mind feels crowded."
          icon={Leaf}
          tone="mint"
          className="lg:col-span-7"
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-10 bg-card"
              onClick={() => open(exercises[0] ?? moodExercise)}
            >
              Start 2-min box breathing <MoveRight className="size-3.5" aria-hidden="true" />
            </Button>
          }
        />
        <CalmVideoCard
          title="Visual garden reset"
          description="Soft looping sunlit wildflowers & butterfly motion."
          reducedMotion={settings.reducedMotion}
          compact
          className="lg:col-span-5"
        />
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {exercises.map((exercise, index) => {
          const Icon = [Wind, Activity, Sparkles, Brain, Hand, MoveRight][index] ?? Leaf;
          const tone = toneStyles[exercise.tone];
          return (
            <button
              key={exercise.id}
              type="button"
              onClick={() => open(exercise)}
              className={`focus-ring neuro-card group flex min-h-[214px] flex-col border-t-4 p-5 text-left transition-transform hover:-translate-y-0.5 sm:p-6 ${tone.borderAccent}`}
            >
              <span
                className={`mb-5 flex size-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${tone.iconBox}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold text-foreground">{exercise.title}</span>
              <span className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                {exercise.description}
              </span>
              <span className="mt-auto flex items-center justify-between pt-5">
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${tone.pill}`}>
                  {exercise.duration} min
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-marigold">
                  Begin{" "}
                  <MoveRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel
          title="Your check-ins"
          description="A private snapshot of how you’re feeling."
          className="lg:col-span-7"
        >
          {moodCheckIns.length ? (
            <div className="space-y-2">
              {moodCheckIns.slice(0, 4).map((checkIn, index) => (
                <div
                  key={`${checkIn.createdAt}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-sunshine/15 p-3"
                >
                  <div>
                    <p className="text-sm font-medium">Mood {checkIn.mood} of 5</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {checkIn.note || "No note added"}
                    </p>
                  </div>
                  <time className="text-xs text-muted-foreground">
                    {new Date(checkIn.createdAt).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-sunshine/60 bg-sunshine/10 px-5 py-8 text-center">
              <Heart className="size-6 text-coral" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold">No check-ins yet</p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                A quick mood check-in can help you notice what supports your day.
              </p>
              <Button
                variant="outline"
                className="mt-4 min-h-11 bg-card"
                onClick={() => open(moodExercise)}
              >
                Add a check-in
              </Button>
            </div>
          )}
        </Panel>
        <div className="rounded-2xl border border-mint/55 bg-mint/22 p-5 sm:p-6 lg:col-span-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-card text-positive">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">A note about these practices</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            These short exercises are optional wellness supports, not a replacement for care. Take
            the parts that feel useful and leave the rest.
          </p>
          <Button
            variant="link"
            className="mt-3 min-h-11 px-0 font-semibold text-marigold"
            onClick={() => open(exercises[5] ?? moodExercise)}
          >
            Try the CBT-inspired worksheet <MoveRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
      <WellnessSessionDialog exercise={selected} open={selected !== null} onOpenChange={close} />
    </div>
  );
}
