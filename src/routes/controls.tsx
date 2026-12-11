import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Hand, Mic, ShieldAlert, Sparkles, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IllustratedBanner, PageHeading, Panel } from "@/components/neuroease/shared";
import { useNeuroEase } from "@/hooks/useNeuroEase";
import { neuroEaseHead } from "@/lib/neuroease-seo";

export const Route = createFileRoute("/controls")({
  head: () =>
    neuroEaseHead(
      "Hands-free controls | NeuroEase",
      "Manage voice and gesture controls, try a command, and pause inputs at any time.",
    ),
  component: ControlsPage,
});

const quickVoicePhrases = ["Take a short break", "Start focus mode", "I feel stressed"] as const;

function ControlsPage() {
  const {
    emergencyStop,
    listening,
    gesture,
    lastCommand,
    settings,
    customCommands,
    toggleEmergencyStop,
    simulateCommand,
    addCustomCommand,
    updateSettings,
  } = useNeuroEase();
  const [commandText, setCommandText] = useState("");
  const [phrase, setPhrase] = useState("");
  const [action, setAction] = useState("");

  const submitCommand = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!commandText.trim()) return;
    simulateCommand(commandText);
    setCommandText("");
  };

  const submitCustomCommand = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!phrase.trim() || !action.trim()) return;
    addCustomCommand({ phrase: phrase.trim(), action: action.trim() });
    setPhrase("");
    setAction("");
  };

  return (
    <div>
      <PageHeading
        eyebrow="Controls"
        title="Your hands-free setup"
        description="Choose how NeuroEase responds. Voice and gesture input can be paused instantly."
        icon={Hand}
        tone="sky"
      />

      <IllustratedBanner
        imageSrc="/neuroease-handsfree-studio.jpg"
        imageAlt="Clay illustration of a smiling warm-yellow desk orb emitting sky-blue and mint soundwaves."
        badge="Voice & gesture studio"
        title="Control your workspace without lifting a finger"
        description="Test voice commands below, fine-tune gesture sensitivity, or pause every input with one tap."
        icon={Sparkles}
        tone="sky"
        className="mb-5"
        action={
          <div className="flex flex-wrap gap-2">
            {quickVoicePhrases.map((sample) => (
              <Button
                key={sample}
                type="button"
                size="sm"
                variant="outline"
                className="min-h-9 rounded-full bg-card text-xs hover:bg-sunshine/35"
                onClick={() => simulateCommand(sample)}
              >
                “{sample}”
              </Button>
            ))}
          </div>
        }
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Panel title="Voice input" description="Your microphone state">
          <div
            className="flex items-center justify-between gap-3 rounded-xl border border-mint/45 bg-mint/18 p-3.5"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-mint/50 text-foreground">
                <Mic className="size-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium">
                {emergencyStop
                  ? "Paused by emergency stop"
                  : listening
                    ? "Listening is active"
                    : "Listening is paused"}
              </span>
            </div>
            {listening && !emergencyStop ? (
              <div className="flex h-5 items-center gap-1" aria-hidden="true">
                {[8, 16, 11, 18, 9].map((height, idx) => (
                  <span
                    key={idx}
                    className="wave-bar w-1 rounded-full bg-positive"
                    style={{ height }}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </Panel>
        <Panel title="Gesture input" description="Most recently detected">
          <div
            className="flex items-center gap-3 rounded-xl border border-sky/45 bg-sky/18 p-3.5"
            role="status"
            aria-live="polite"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-sky/45 text-foreground">
              <Hand className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium capitalize">
              {emergencyStop ? "Paused" : gesture === "none" ? "Ready" : gesture}
            </span>
          </div>
        </Panel>
        <Panel title="Last command" description="Most recent response">
          <div className="flex items-center gap-3 rounded-xl border border-sunshine/45 bg-sunshine/18 p-3.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sunshine/55 text-primary-foreground">
              <Volume2 className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">“{lastCommand.text}”</p>
              <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
                {lastCommand.feedback}
              </p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Panel
            title="Emergency stop"
            description="Pause voice and gesture input until you turn controls back on."
          >
            <Button
              variant={emergencyStop ? "default" : "outline"}
              className={`min-h-12 w-full justify-center gap-2 ${emergencyStop ? "bg-sunshine font-semibold text-primary-foreground hover:bg-sunshine/90" : "border-coral/50 hover:bg-coral/15"}`}
              onClick={toggleEmergencyStop}
              aria-pressed={emergencyStop}
            >
              <ShieldAlert className="size-4 text-stress-high" aria-hidden="true" />
              {emergencyStop ? "Restore controls" : "Pause all controls"}
            </Button>
            <p
              className="mt-3 text-xs leading-5 text-muted-foreground"
              role="status"
              aria-live="polite"
            >
              {emergencyStop
                ? "All hands-free controls are paused."
                : "Controls are available. You can pause them at any time."}
            </p>
          </Panel>

          <Panel
            title="Gesture sensitivity"
            description="Adjust how much movement is needed to register a gesture."
          >
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="gesture-sensitivity">Sensitivity</Label>
              <span className="rounded-full bg-sky/30 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
                {settings.gestureSensitivity}%
              </span>
            </div>
            <input
              id="gesture-sensitivity"
              type="range"
              min="0"
              max="100"
              value={settings.gestureSensitivity}
              onChange={(event) =>
                updateSettings({ gestureSensitivity: Number(event.target.value) })
              }
              className="mt-4 h-2 w-full cursor-pointer accent-sunshine"
            />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>Gentler</span>
              <span>More sensitive</span>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel
            title="Try a voice command"
            description="Test a phrase and see how NeuroEase responds."
          >
            <form onSubmit={submitCommand} className="flex flex-col gap-2 sm:flex-row">
              <Label htmlFor="test-command" className="sr-only">
                Voice command
              </Label>
              <Input
                id="test-command"
                value={commandText}
                onChange={(event) => setCommandText(event.target.value)}
                placeholder="Try: take a short break"
                className="min-h-11 flex-1"
              />
              <Button
                type="submit"
                className="min-h-11 bg-sunshine font-semibold text-primary-foreground hover:bg-sunshine/90"
              >
                Try command
              </Button>
            </form>
          </Panel>

          <Panel
            title="Custom commands"
            description="Keep a short list of phrases that feel natural to you."
          >
            <form onSubmit={submitCustomCommand} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="custom-phrase">Phrase</Label>
                <Input
                  id="custom-phrase"
                  value={phrase}
                  onChange={(event) => setPhrase(event.target.value)}
                  placeholder="For example, ‘show my priorities’"
                  className="min-h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="custom-action">What it should do</Label>
                <Input
                  id="custom-action"
                  value={action}
                  onChange={(event) => setAction(event.target.value)}
                  placeholder="Describe the action"
                  className="min-h-11"
                />
              </div>
              <Button type="submit" variant="outline" className="min-h-11 w-full">
                Save phrase
              </Button>
            </form>
            {customCommands.length ? (
              <ul className="mt-4 space-y-2">
                {customCommands.map((command, index) => (
                  <li
                    key={`${command.phrase}-${index}`}
                    className="rounded-lg bg-sunshine/15 px-3 py-3"
                  >
                    <p className="text-sm font-medium">“{command.phrase}”</p>
                    <p className="mt-1 text-xs text-muted-foreground">{command.action}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs leading-5 text-muted-foreground">No custom phrases yet.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
