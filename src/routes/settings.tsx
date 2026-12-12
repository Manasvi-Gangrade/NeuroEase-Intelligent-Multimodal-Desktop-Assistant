import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Accessibility, Eye, Globe, Palette, Settings2, ShieldCheck, Type } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  getGoogleTranslateLanguage,
  setGoogleTranslateLanguage,
  useGoogleTranslateLanguages,
  useTTS,
} from "@/components/neuroease/language-tts";
import { PageHeading, Panel } from "@/components/neuroease/shared";
import { useNeuroEase } from "@/hooks/useNeuroEase";
import { neuroEaseHead } from "@/lib/neuroease-seo";

export const Route = createFileRoute("/settings")({
  head: () =>
    neuroEaseHead(
      "Settings | NeuroEase",
      "Adjust NeuroEase accessibility, motion, and privacy preferences.",
    ),
  component: SettingsPage,
});

const paletteSwatches = [
  { name: "Sunshine", role: "Primary warmth", swatchClass: "bg-sunshine" },
  { name: "Coral", role: "Gentle energy", swatchClass: "bg-coral" },
  { name: "Mint", role: "Fresh calm", swatchClass: "bg-mint" },
  { name: "Sky", role: "Clear focus", swatchClass: "bg-sky" },
  { name: "Lavender", role: "Reflection", swatchClass: "bg-lavender" },
  { name: "Blossom", role: "Mood support", swatchClass: "bg-pink" },
] as const;

function SettingsToggle({
  id,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex min-h-16 items-center justify-between gap-4 border-b border-border/70 py-3 last:border-0">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-sm font-medium">
          {title}
        </Label>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} aria-label={title} />
    </div>
  );
}

function SettingsPage() {
  const { settings, updateSettings, deletePersonalData } = useNeuroEase();
  const { ttsEnabled, setTtsEnabled, stop } = useTTS();
  const languages = useGoogleTranslateLanguages();
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    setLanguage(getGoogleTranslateLanguage());
  }, []);

  const changeLanguage = (nextLang: string) => {
    setLanguage(nextLang);
    setGoogleTranslateLanguage(nextLang);
  };

  const updateFontSize = (value: string) => {
    if (value === "standard" || value === "large" || value === "x-large") {
      updateSettings({ fontSize: value });
    }
  };

  const updateSensitivity = (value: string) => {
    if (value === "low" || value === "medium" || value === "high") {
      updateSettings({ sensitivity: value });
    }
  };

  const eraseData = () => {
    if (window.confirm("Clear saved commands and activity from this device?")) {
      deletePersonalData();
    }
  };

  return (
    <div>
      <PageHeading
        eyebrow="Settings"
        title="Make this space yours"
        description="Adjust the way NeuroEase looks, sounds, and responds. Your preferences are saved on this device."
        icon={Settings2}
        tone="pink"
      />

      <Panel
        title="Bright sunshine & complementary palette"
        description="Every screen pairs radiant sunshine yellow with calming mint, sky, coral, lavender, and blossom tones."
        className="mb-4"
        action={
          <span className="flex size-9 items-center justify-center rounded-xl bg-sunshine/45 text-primary-foreground">
            <Palette className="size-4" aria-hidden="true" />
          </span>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {paletteSwatches.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2.5 rounded-xl border border-border/75 bg-background/70 p-2.5"
            >
              <span
                className={`size-8 shrink-0 rounded-lg border border-border/40 shadow-xs ${item.swatchClass}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">{item.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel
          title="Reading and display"
          description="Choose visual settings that are comfortable for you."
        >
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-sunshine/40 bg-sunshine/16 p-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-sunshine/55 text-primary-foreground">
              <Type className="size-4" aria-hidden="true" />
            </span>
            <div className="flex-1">
              <Label htmlFor="font-size">Text size</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Change text size throughout the workspace.
              </p>
            </div>
            <select
              id="font-size"
              value={settings.fontSize}
              onChange={(event) => updateFontSize(event.target.value)}
              className="min-h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="standard">Standard</option>
              <option value="large">Large</option>
              <option value="x-large">Extra large</option>
            </select>
          </div>
          <SettingsToggle
            id="dyslexia-font"
            title="Dyslexia-friendly type"
            description="Use a more distinct letter shape across the workspace."
            checked={settings.dyslexiaFont}
            onCheckedChange={(checked) => updateSettings({ dyslexiaFont: checked })}
          />
          <SettingsToggle
            id="high-contrast"
            title="High contrast"
            description="Strengthen boundaries and text contrast."
            checked={settings.highContrast}
            onCheckedChange={(checked) => updateSettings({ highContrast: checked })}
          />
          <SettingsToggle
            id="color-blind-safe"
            title="Color-blind-safe cues"
            description="Add safer color distinctions to status indicators."
            checked={settings.colorBlindSafe}
            onCheckedChange={(checked) => updateSettings({ colorBlindSafe: checked })}
          />
          <SettingsToggle
            id="reduced-motion"
            title="Reduce motion"
            description="Limit movement in breathing, garden video, and page transitions."
            checked={settings.reducedMotion}
            onCheckedChange={(checked) => updateSettings({ reducedMotion: checked })}
          />
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-mint/45 bg-mint/16 p-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-mint/50 text-foreground">
              <Globe className="size-4" aria-hidden="true" />
            </span>
            <div className="flex-1">
              <Label htmlFor="settings-language">Language</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Translates pages and updates voice reading automatically.
              </p>
            </div>
            <select
              id="settings-language"
              value={language}
              onChange={(event) => changeLanguage(event.target.value)}
              className="notranslate min-h-11 max-w-[200px] rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <SettingsToggle
            id="hover-tts"
            title="Hover text-to-speech"
            description="Read buttons, labels, and headings aloud when your pointer hovers over them."
            checked={ttsEnabled}
            onCheckedChange={(checked) => {
              if (!checked) stop();
              setTtsEnabled(checked);
            }}
          />
        </Panel>

        <div className="space-y-4">
          <Panel
            title="Stress response"
            description="Set how sensitive the assistant is to changes in your stress reading."
          >
            <div className="flex items-center gap-3 rounded-xl border border-sky/40 bg-sky/16 p-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-sky/45 text-foreground">
                <Accessibility className="size-4" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <Label htmlFor="stress-sensitivity">Sensitivity</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  A higher setting responds to smaller changes.
                </p>
              </div>
              <select
                id="stress-sensitivity"
                value={settings.sensitivity}
                onChange={(event) => updateSensitivity(event.target.value)}
                className="min-h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <SettingsToggle
              id="voice-feedback"
              title="Spoken feedback"
              description="Allow short voice responses to actions and commands."
              checked={settings.voiceFeedback}
              onCheckedChange={(checked) => updateSettings({ voiceFeedback: checked })}
            />
            <SettingsToggle
              id="break-reminders"
              title="Break reminders"
              description="Allow gentle reminders to step away between tasks."
              checked={settings.breakReminders}
              onCheckedChange={(checked) => updateSettings({ breakReminders: checked })}
            />
            <SettingsToggle
              id="adaptive-timing"
              title="Adaptive focus timing"
              description="Shorten focus sessions when stress is medium or high."
              checked={settings.adaptiveTiming}
              onCheckedChange={(checked) => updateSettings({ adaptiveTiming: checked })}
            />
          </Panel>

          <Panel
            title="Privacy on this device"
            description="Stress analysis runs on-device. No audio is stored. When connected, only stress readings, controls, and task changes are sent to the NeuroEase engine."
          >
            <div className="mb-4 flex items-start gap-3 rounded-xl border border-mint/45 bg-mint/18 p-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-positive" aria-hidden="true" />
              <p className="text-xs leading-5 text-muted-foreground">
                Your saved preferences, custom commands, and activity stay in this browser.
              </p>
            </div>
            <Button variant="outline" className="min-h-11 w-full gap-2" onClick={eraseData}>
              <Eye className="size-4" aria-hidden="true" /> Clear saved activity and commands
            </Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}
