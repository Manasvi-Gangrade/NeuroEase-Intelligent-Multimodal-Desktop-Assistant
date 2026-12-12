import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Globe, Volume2, VolumeX } from "lucide-react";

import { Button } from "@/components/ui/button";

interface GoogleTranslateConstructor {
  new (
    options: {
      pageLanguage: string;
      autoDisplay?: boolean;
    },
    elementId: string,
  ): unknown;
}

interface GoogleTranslateNamespace {
  translate?: {
    TranslateElement?: GoogleTranslateConstructor;
  };
}

// --- GLOBAL TYPES FOR GOOGLE TRANSLATE ---
declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: GoogleTranslateNamespace;
  }
}

export interface LanguageOption {
  code: string;
  label: string;
}

export const FALLBACK_LANGUAGES: ReadonlyArray<LanguageOption> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "pt", label: "Português" },
  { code: "ja", label: "日本語" },
  { code: "ar", label: "العربية" },
];

export function getGoogleTranslateLanguage(): string {
  if (typeof document === "undefined") return "en";
  const googCookie = document.cookie.match(/(^|;)\s*googtrans=([^;]+)/);
  if (!googCookie?.[2]) return "en";
  const parts = googCookie[2].split("/");
  return parts.length > 2 && parts[2] ? parts[2] : "en";
}

export function setGoogleTranslateLanguage(langCode: string) {
  if (typeof document === "undefined") return;
  const value = langCode === "en" ? "" : `/en/${langCode}`;
  if (value) {
    document.cookie = `googtrans=${value}; path=/`;
  } else {
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  }
  const combo = document.querySelector<HTMLSelectElement>(
    "#google_translate_element select.goog-te-combo",
  );
  if (combo) {
    const hasExact = Array.from(combo.options).some((opt) => opt.value === langCode);
    combo.value = hasExact ? langCode : langCode === "en" ? "" : langCode;
    combo.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function readComboLanguages(): LanguageOption[] {
  if (typeof document === "undefined") return [...FALLBACK_LANGUAGES];
  const combo = document.querySelector<HTMLSelectElement>(
    "#google_translate_element select.goog-te-combo",
  );
  if (!combo || combo.options.length <= 1) return [];

  const seen = new Set<string>(["en"]);
  const options: LanguageOption[] = [{ code: "en", label: "English" }];

  for (const option of Array.from(combo.options)) {
    const code = option.value.trim();
    const label = (option.textContent ?? "").trim();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    options.push({ code, label: label || code });
  }

  return options.length > 1 ? options : [];
}

export function useGoogleTranslateLanguages(): LanguageOption[] {
  const [languages, setLanguages] = useState<LanguageOption[]>([...FALLBACK_LANGUAGES]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const syncLanguages = () => {
      const parsed = readComboLanguages();
      if (parsed.length > 1) {
        setLanguages(parsed);
        return true;
      }
      return false;
    };

    if (syncLanguages()) return;

    const container = document.getElementById("google_translate_element");
    const observer = new MutationObserver(() => {
      if (syncLanguages()) {
        observer.disconnect();
      }
    });

    observer.observe(container ?? document.body, {
      childList: true,
      subtree: true,
    });

    // Polling backup in case Google Translate populates options asynchronously
    const poll = window.setInterval(() => {
      if (syncLanguages()) {
        window.clearInterval(poll);
        observer.disconnect();
      }
    }, 400);

    const stopPolling = window.setTimeout(() => {
      window.clearInterval(poll);
    }, 15000);

    return () => {
      observer.disconnect();
      window.clearInterval(poll);
      window.clearTimeout(stopPolling);
    };
  }, []);

  return languages;
}

// --- PART 1: TEXT-TO-SPEECH (TTS) ON HOVER CONTEXT ---
interface TTSContextType {
  speak: (text: string, lang?: string) => void;
  stop: () => void;
  speaking: boolean;
  supported: boolean;
  ttsEnabled: boolean;
  setTtsEnabled: (enabled: boolean) => void;
}

const TTSContext = createContext<TTSContextType | undefined>(undefined);

export const TTSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  // Auto-enable Voice on hover by default
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Initialize speech synthesis and load voices
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSupported(true);
      const updateVoices = () => {
        voicesRef.current = window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.onvoiceschanged = updateVoices;
      updateVoices();
    }
  }, []);

  // Speak Function that auto-detects current Google Translate language
  const speak = useCallback(
    (text: string, manualLang?: string) => {
      if (!supported || typeof window === "undefined" || !("speechSynthesis" in window)) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices =
        voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();

      // Detect current language from Google Translate Cookie
      const lang = manualLang || getGoogleTranslateLanguage();

      // Try to find a voice that matches the selected language
      let preferredVoice = voices.find(
        (v) => v.lang.startsWith(lang) || v.lang.startsWith(lang.toLowerCase()),
      );

      // Final Fallback for all cases
      if (!preferredVoice) {
        preferredVoice = voices.find(
          (v) => v.lang.startsWith("en-US") || v.name.includes("Google US"),
        );
      }

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [supported],
  );

  const stop = useCallback(() => {
    if (!supported || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  // Global Hover Listener to trigger speech
  useEffect(() => {
    if (!ttsEnabled || !supported || typeof document === "undefined") return;

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // Target elements that usually contain readable text
      const interactable = target.closest("button, a, h1, h2, h3, h4, h5, h6, p, li, span, label");

      if (interactable) {
        // First look for screen-reader text, then alt text, then visible text
        const text =
          interactable.getAttribute("aria-label") ||
          interactable.getAttribute("alt") ||
          (interactable as HTMLElement).innerText;

        if (text && text.trim().length > 0) {
          // Prevent reading extremely long chunks of text accidentally
          if (text.length < 300) {
            speak(text);
          }
        }
      }
    };

    const handleMouseOut = () => {
      stop();
    };

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      stop();
    };
  }, [ttsEnabled, supported, speak, stop]);

  return (
    <TTSContext.Provider value={{ speak, stop, speaking, supported, ttsEnabled, setTtsEnabled }}>
      {children}
    </TTSContext.Provider>
  );
};

export const useTTS = () => {
  const context = useContext(TTSContext);
  if (!context) throw new Error("useTTS must be used within a TTSProvider");
  return context;
};

// --- PART 2: GOOGLE TRANSLATE WIDGET COMPONENT (HIDDEN UI) ---
export const GoogleTranslateWidget = memo(() => {
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    // Check if the script is already added
    if (!document.getElementById("google-translate-script")) {
      // Define the global callback function that Google script will trigger
      window.googleTranslateElementInit = () => {
        if (window.google?.translate?.TranslateElement) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              autoDisplay: false,
            },
            "google_translate_element",
          );
        }
      };

      // Injects the Google Translate Script
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <div
      id="google_translate_element"
      className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0"
      aria-hidden="true"
    />
  );
});

GoogleTranslateWidget.displayName = "GoogleTranslateWidget";

export function LanguageVoiceControls({ compact = false }: { compact?: boolean }) {
  const { ttsEnabled, setTtsEnabled, stop } = useTTS();
  const languages = useGoogleTranslateLanguages();
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    setLanguage(getGoogleTranslateLanguage());
  }, []);

  const handleLanguageChange = (nextLang: string) => {
    setLanguage(nextLang);
    setGoogleTranslateLanguage(nextLang);
  };

  return (
    <div className="flex items-center gap-1.5">
      <div className="relative flex items-center">
        <Globe
          className="pointer-events-none absolute left-2.5 size-3.5 text-marigold"
          aria-hidden="true"
        />
        <label htmlFor={compact ? "header-language" : "welcome-language"} className="sr-only">
          Choose language
        </label>
        <select
          id={compact ? "header-language" : "welcome-language"}
          value={language}
          onChange={(event) => handleLanguageChange(event.target.value)}
          aria-label="Choose language"
          className="notranslate focus-ring min-h-10 max-w-[165px] cursor-pointer truncate rounded-full border border-border bg-card pl-8 pr-3 text-xs font-medium text-foreground transition-colors hover:border-sunshine"
        >
          {languages.map((item) => (
            <option key={item.code} value={item.code}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <Button
        type="button"
        variant="ghost"
        size={compact ? "icon" : "sm"}
        className={`min-h-10 ${compact ? "min-w-10" : "gap-1.5 rounded-full border border-border bg-card px-3 text-xs"}`}
        aria-pressed={ttsEnabled}
        aria-label={ttsEnabled ? "Disable hover voice reading" : "Enable hover voice reading"}
        title={ttsEnabled ? "Hover voice reading is on" : "Hover voice reading is off"}
        onClick={() => {
          if (ttsEnabled) stop();
          setTtsEnabled(!ttsEnabled);
        }}
      >
        {ttsEnabled ? (
          <Volume2 className="size-4 text-positive" aria-hidden="true" />
        ) : (
          <VolumeX className="size-4 text-muted-foreground" aria-hidden="true" />
        )}
        {!compact ? <span>{ttsEnabled ? "Hover voice" : "Voice off"}</span> : null}
      </Button>
    </div>
  );
}
