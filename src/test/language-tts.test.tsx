import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  GoogleTranslateWidget,
  LanguageVoiceControls,
  TTSProvider,
  getGoogleTranslateLanguage,
  setGoogleTranslateLanguage,
  useTTS,
} from "@/components/neuroease/language-tts";

function TTSProbe() {
  const { ttsEnabled, setTtsEnabled, speak, supported } = useTTS();
  return (
    <div>
      <span data-testid="tts-enabled">{String(ttsEnabled)}</span>
      <span data-testid="tts-supported">{String(supported)}</span>
      <button type="button" onClick={() => setTtsEnabled(false)}>
        Disable
      </button>
      <button type="button" onClick={() => speak("Namaste")}>
        Speak
      </button>
    </div>
  );
}

describe("Language & TTS integration", () => {
  let container: HTMLDivElement;
  const speakSpy = vi.fn();
  const cancelSpy = vi.fn();

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        getVoices: () => [
          { lang: "en-US", name: "Google US English" } as SpeechSynthesisVoice,
          { lang: "hi-IN", name: "Google हिन्दी" } as SpeechSynthesisVoice,
        ],
        speak: speakSpy,
        cancel: cancelSpy,
        onvoiceschanged: null,
      },
    });

    (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = class {
      text: string;
      voice: SpeechSynthesisVoice | null = null;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    };
  });

  afterEach(() => {
    speakSpy.mockReset();
    cancelSpy.mockReset();
    document.getElementById("google-translate-script")?.remove();
    container.remove();
  });

  it("renders GoogleTranslateWidget hidden and injects the translate script", () => {
    const root = createRoot(container);
    act(() => {
      root.render(<GoogleTranslateWidget />);
    });

    const widget = container.querySelector("#google_translate_element");
    expect(widget).not.toBeNull();
    expect(widget?.getAttribute("aria-hidden")).toBe("true");
    expect(widget?.className).toContain("opacity-0");
    expect(document.getElementById("google-translate-script")).not.toBeNull();

    act(() => {
      root.unmount();
    });
  });

  it("detects googtrans cookie language for TTS and toggles ttsEnabled", () => {
    setGoogleTranslateLanguage("hi");
    expect(getGoogleTranslateLanguage()).toBe("hi");

    const root = createRoot(container);
    act(() => {
      root.render(
        <TTSProvider>
          <TTSProbe />
        </TTSProvider>,
      );
    });

    expect(container.querySelector('[data-testid="tts-enabled"]')?.textContent).toBe("true");
    expect(container.querySelector('[data-testid="tts-supported"]')?.textContent).toBe("true");

    act(() => {
      const speakBtn = Array.from(container.querySelectorAll("button")).find(
        (btn) => btn.textContent === "Speak",
      );
      speakBtn?.click();
    });

    expect(speakSpy).toHaveBeenCalledTimes(1);
    const spokenUtterance = speakSpy.mock.calls[0]?.[0] as { voice?: SpeechSynthesisVoice };
    expect(spokenUtterance.voice?.lang).toBe("hi-IN");

    act(() => {
      const disableBtn = Array.from(container.querySelectorAll("button")).find(
        (btn) => btn.textContent === "Disable",
      );
      disableBtn?.click();
    });
    expect(container.querySelector('[data-testid="tts-enabled"]')?.textContent).toBe("false");

    act(() => {
      root.unmount();
    });
  });

  it("syncs dynamically populated Google Translate combo languages into the selector", () => {
    const host = document.createElement("div");
    host.id = "google_translate_element";
    const combo = document.createElement("select");
    combo.className = "goog-te-combo";
    [
      { value: "", text: "Select Language" },
      { value: "af", text: "Afrikaans" },
      { value: "hi", text: "Hindi" },
      { value: "sw", text: "Swahili" },
      { value: "zu", text: "Zulu" },
    ].forEach(({ value, text }) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = text;
      combo.appendChild(opt);
    });
    host.appendChild(combo);
    document.body.appendChild(host);

    const root = createRoot(container);
    act(() => {
      root.render(
        <TTSProvider>
          <LanguageVoiceControls compact />
        </TTSProvider>,
      );
    });

    const optionValues = Array.from(container.querySelectorAll("select option")).map(
      (opt) => (opt as HTMLOptionElement).value,
    );
    expect(optionValues).toEqual(["en", "af", "hi", "sw", "zu"]);

    act(() => {
      root.unmount();
    });
    host.remove();
  });
});
