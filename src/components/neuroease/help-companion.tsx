import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Send, Sparkles, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useNeuroEase } from "@/hooks/useNeuroEase";

type HelpPath = "/dashboard" | "/focus" | "/wellness" | "/controls" | "/settings";
type HelpMessage = { id: number; sender: "you" | "buddy"; text: string; link?: { to: HelpPath; label: string } };

const welcomeMessage: HelpMessage = {
  id: 0,
  sender: "buddy",
  text: "Hi, I’m Sunbeam! I can help you find a timer, a breathing break, or an accessibility setting. What would feel helpful?",
};

function makeAnswer(question: string): Omit<HelpMessage, "id" | "sender"> {
  const text = question.toLowerCase();

  if (text.includes("stress") || text.includes("calm") || text.includes("panic") || text.includes("overwhelm")) {
    return {
      text: "Let’s make a little room to breathe. I’ve opened Calm Mode for you. You can also pick a gentle exercise whenever you’re ready.",
      link: { to: "/wellness", label: "Find a gentle exercise" },
    };
  }
  if (text.includes("timer") || text.includes("focus") || text.includes("pomodoro")) {
    return {
      text: "Your focus timer is ready. Start, pause, or reset it whenever you like. It keeps its place while you visit other pages.",
      link: { to: "/focus", label: "Open the focus timer" },
    };
  }
  if (text.includes("breath") || text.includes("wellness") || text.includes("exercise") || text.includes("stretch")) {
    return {
      text: "There are short breathing, grounding, and stretching activities to choose from. Go at your own pace and stop whenever you need.",
      link: { to: "/wellness", label: "Browse gentle exercises" },
    };
  }
  if (text.includes("font") || text.includes("text") || text.includes("contrast") || text.includes("accessib") || text.includes("motion")) {
    return {
      text: "You can make text larger, turn on stronger contrast, pick a dyslexia-friendly typeface, or reduce movement in Settings.",
      link: { to: "/settings", label: "Open accessibility settings" },
    };
  }
  if (text.includes("voice") || text.includes("gesture") || text.includes("command") || text.includes("control")) {
    return {
      text: "Hands-free controls can be paused at any time. You can also try a sample command without connecting a microphone.",
      link: { to: "/controls", label: "See hands-free controls" },
    };
  }

  return {
    text: "You can explore your dashboard, start a focus timer, or choose a short wellness activity. I’m here to help you find a calm next step.",
    link: { to: "/dashboard", label: "Go to your dashboard" },
  };
}

export function HelpCompanion() {
  const { setMode, settings } = useNeuroEase();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<HelpMessage[]>([welcomeMessage]);

  const closeHelp = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setDraft("");
      setMessages([welcomeMessage]);
      window.speechSynthesis?.cancel();
    }
  };

  const ask = (question: string) => {
    const cleanQuestion = question.trim();
    if (!cleanQuestion) return;

    const answer = makeAnswer(cleanQuestion);
    if (cleanQuestion.toLowerCase().includes("stress") || cleanQuestion.toLowerCase().includes("panic") || cleanQuestion.toLowerCase().includes("overwhelm") || cleanQuestion.toLowerCase().includes("calm")) {
      setMode("calm");
    }

    setMessages((current) => [
      ...current,
      { id: Date.now(), sender: "you", text: cleanQuestion },
      { id: Date.now() + 1, sender: "buddy", ...answer },
    ]);
    setDraft("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    ask(draft);
  };

  const readAloud = (text: string) => {
    if (!settings.voiceFeedback || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className={`fixed bottom-4 right-4 z-40 size-16 rounded-full border-4 border-background bg-sunshine p-1 text-foreground shadow-lg hover:bg-sunshine/90 sm:bottom-6 sm:right-6 ${settings.reducedMotion ? "" : "mascot-pop"}`}
        aria-label="Open Sunbeam, the NeuroEase help assistant"
        title="Open Sunbeam, the NeuroEase help assistant"
      >
        <img src="/neuroease-sunbeam-buddy.png" alt="" className="size-full rounded-full object-cover" />
      </Button>

      <Dialog open={open} onOpenChange={closeHelp}>
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md flex-col gap-0 overflow-hidden rounded-2xl border-2 border-sunshine/70 p-0 shadow-xl">
          <DialogHeader className="shrink-0 border-b border-border bg-sunshine/25 p-5 pr-14">
            <div className="flex items-center gap-3">
              <img src="/neuroease-sunbeam-buddy.png" alt="" className="size-14 shrink-0 rounded-full bg-background object-cover" />
              <div>
                <DialogTitle className="flex items-center gap-2 text-xl">Sunbeam <Sparkles className="size-5 text-coral" aria-hidden="true" /></DialogTitle>
                <DialogDescription className="mt-1 leading-5">A friendly NeuroEase helper</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4" role="log" aria-label="Conversation with Sunbeam" aria-live="polite" aria-relevant="additions">
            {messages.map((message) => (
              <div key={message.id} className={`max-w-[92%] rounded-lg p-3 ${message.sender === "you" ? "ml-auto bg-sunshine/50 text-foreground" : "mr-auto bg-mint/35 text-foreground"}`}>
                <p className="text-sm leading-6">{message.text}</p>
                {message.sender === "buddy" && settings.voiceFeedback ? (
                  <Button type="button" size="sm" variant="ghost" onClick={() => readAloud(message.text)} className="mt-1 min-h-11 px-2 text-sm" aria-label="Read Sunbeam’s reply aloud">
                    <Volume2 className="size-5" aria-hidden="true" /> Read aloud
                  </Button>
                ) : null}
                {message.link ? (
                  <Button type="button" asChild size="sm" variant="secondary" className="mt-2 min-h-11 whitespace-normal text-left">
                    <Link to={message.link.to} onClick={() => closeHelp(false)}>{message.link.label}</Link>
                  </Button>
                ) : null}
              </div>
            ))}
          </div>

          <div className="shrink-0 border-t border-border bg-card p-4">
            <div className="mb-3 flex flex-wrap gap-2" aria-label="Suggested questions">
              {[
                { label: "Start a timer", question: "Can you help me start a focus timer?" },
                { label: "Find a breathing exercise", question: "Where can I find a breathing exercise?" },
                { label: "Make text larger", question: "How can I make the text larger?" },
              ].map((suggestion) => (
                <Button key={suggestion.label} type="button" size="sm" variant="outline" onClick={() => ask(suggestion.question)} className="min-h-11 rounded-full border-sky/70 bg-sky/15 px-3 text-sm hover:bg-sky/25">
                  {suggestion.label}
                </Button>
              ))}
            </div>
            <form onSubmit={submit} className="flex items-center gap-2">
              <label htmlFor="sunbeam-message" className="sr-only">Ask Sunbeam a question</label>
              <Input id="sunbeam-message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="What would help right now?" className="min-h-12 flex-1 text-base" />
              <Button type="submit" size="icon" className="min-h-12 min-w-12 rounded-full bg-coral text-accent-foreground hover:bg-coral/90" aria-label="Send question to Sunbeam" disabled={!draft.trim()}>
                <Send className="size-5" aria-hidden="true" />
              </Button>
            </form>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">Your messages aren’t saved. Sunbeam provides workspace guidance, not health advice.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}