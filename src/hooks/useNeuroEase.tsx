import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";

export type StressLevel = "low" | "medium" | "high";
export type Gesture = "none" | "move" | "click" | "scroll";
export type NeuroMode = "focus" | "calm";
export type Effort = "low" | "medium" | "high";

export interface NeuroTask {
  id: string;
  title: string;
  effort: Effort;
  completed: boolean;
  priority: number;
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  kind: "voice" | "gesture" | "mode" | "reminder" | "task";
}

export interface NeuroCommand {
  text: string;
  intent: string;
  feedback: string;
  ts: string;
}

export interface MoodCheckIn {
  mood: number;
  note: string;
  createdAt: string;
}

export interface CustomCommand {
  phrase: string;
  action: string;
}

export interface AccessibilitySettings {
  sensitivity: StressLevel;
  fontSize: "standard" | "large" | "x-large";
  dyslexiaFont: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  colorBlindSafe: boolean;
  voiceFeedback: boolean;
  adaptiveTiming: boolean;
  breakReminders: boolean;
  focusNotifications: boolean;
  gestureSensitivity: number;
}

interface LightState {
  on: boolean;
  brightness: number;
}

interface EngineStatePayload {
  stress?: number;
  level?: StressLevel;
  gesture?: Gesture;
  listening?: boolean;
  mode?: NeuroMode;
  tasks?: Array<{
    id: string;
    title: string;
    effort: Effort;
    completed?: boolean;
    priority?: number;
  }>;
  lights?: Partial<LightState>;
}

interface CommandPayload {
  text?: string;
  intent?: string;
  feedback?: string;
  ts?: string | number;
}

export interface FocusSessionRecord {
  label: string;
  time: string;
  duration: number;
}

export interface RhythmDayPoint {
  day: string;
  focusMinutes: number;
  calmScore: number;
  breaks: number;
}

interface NeuroEaseContextValue {
  stress: number;
  level: StressLevel;
  gesture: Gesture;
  listening: boolean;
  mode: NeuroMode;
  isCalmMode: boolean;
  isConnected: boolean;
  tasks: NeuroTask[];
  lights: LightState;
  activities: ActivityItem[];
  lastCommand: NeuroCommand;
  focusMinutes: number;
  breaksTaken: number;
  commandsUsed: number;
  emergencyStop: boolean;
  settings: AccessibilitySettings;
  customCommands: CustomCommand[];
  moodCheckIns: MoodCheckIn[];
  showOnboarding: boolean;
  focusLength: number;
  breakLength: number;
  effectiveFocusLength: number;
  focusPhase: "focus" | "break";
  focusSecondsRemaining: number;
  focusRunning: boolean;
  focusSessions: FocusSessionRecord[];
  weeklyRhythm: RhythmDayPoint[];
  setMode: (mode: NeuroMode) => void;
  addTask: (title: string, effort: Effort) => void;
  toggleTask: (id: string) => void;
  setBrightness: (brightness: number) => void;
  updateSettings: (next: Partial<AccessibilitySettings>) => void;
  toggleEmergencyStop: () => void;
  simulateCommand: (text: string) => void;
  addCustomCommand: (command: CustomCommand) => void;
  addMoodCheckIn: (mood: number, note: string) => void;
  recordBreak: () => void;
  recordFocusMinutes: (minutes: number) => void;
  setFocusLength: (minutes: number) => void;
  setBreakLength: (minutes: number) => void;
  toggleFocusRunning: () => void;
  resetFocusTimer: () => void;
  startBreakNow: () => void;
  completeOnboarding: (sensitivity: StressLevel) => void;
  deletePersonalData: () => void;
}

const SETTINGS_STORAGE_KEY = "neuroease-accessibility-settings";
const ONBOARDING_STORAGE_KEY = "neuroease-onboarding-complete";
const CUSTOM_COMMANDS_STORAGE_KEY = "neuroease-custom-commands";

const defaultSettings: AccessibilitySettings = {
  sensitivity: "medium",
  fontSize: "standard",
  dyslexiaFont: false,
  highContrast: false,
  reducedMotion: false,
  colorBlindSafe: false,
  voiceFeedback: true,
  adaptiveTiming: true,
  breakReminders: true,
  focusNotifications: true,
  gestureSensitivity: 64,
};

const initialTasks: NeuroTask[] = [
  {
    id: "task-1",
    title: "Reply to Maya about the project brief",
    effort: "low",
    completed: false,
    priority: 3,
  },
  {
    id: "task-2",
    title: "Review the updated homepage flow",
    effort: "medium",
    completed: false,
    priority: 5,
  },
  {
    id: "task-3",
    title: "Prepare notes for the 2:30 check-in",
    effort: "low",
    completed: false,
    priority: 4,
  },
  {
    id: "task-4",
    title: "Map out next week's milestones",
    effort: "high",
    completed: false,
    priority: 2,
  },
];

const initialActivities: ActivityItem[] = [
  {
    id: "activity-1",
    title: "Focus mode started",
    detail: "Your first session is ready",
    time: "9:14 AM",
    kind: "mode",
  },
  {
    id: "activity-2",
    title: "Voice command",
    detail: "“Open my task list”",
    time: "9:08 AM",
    kind: "voice",
  },
  {
    id: "activity-3",
    title: "Break reminder",
    detail: "A moment to stretch and reset",
    time: "8:52 AM",
    kind: "reminder",
  },
];

const initialFocusSessions: FocusSessionRecord[] = [
  { label: "Focus session", time: "9:14 AM", duration: 25 },
  { label: "Focus session", time: "8:38 AM", duration: 25 },
];

const baselineWeeklyRhythm: RhythmDayPoint[] = [
  { day: "Thu", focusMinutes: 45, calmScore: 72, breaks: 2 },
  { day: "Fri", focusMinutes: 60, calmScore: 76, breaks: 3 },
  { day: "Sat", focusMinutes: 30, calmScore: 84, breaks: 2 },
  { day: "Sun", focusMinutes: 25, calmScore: 88, breaks: 2 },
  { day: "Mon", focusMinutes: 55, calmScore: 74, breaks: 3 },
  { day: "Tue", focusMinutes: 70, calmScore: 79, breaks: 3 },
];

export function getEffectiveFocusLength(
  focusLength: number,
  adaptiveTiming: boolean,
  level: StressLevel,
): number {
  return adaptiveTiming && level !== "low"
    ? Math.max(10, Math.round(focusLength * 0.75))
    : focusLength;
}

export function getStressLevel(stress: number): StressLevel {
  if (stress >= 70) return "high";
  if (stress >= 45) return "medium";
  return "low";
}

export function shouldEnterCalmMode(level: StressLevel, mode: NeuroMode): boolean {
  return level === "high" || mode === "calm";
}

export function sortTasksForEnergy(tasks: NeuroTask[], level: StressLevel): NeuroTask[] {
  return [...tasks].sort((a, b) => {
    if (level === "high") {
      const effortRank: Record<Effort, number> = { low: 0, medium: 1, high: 2 };
      return effortRank[a.effort] - effortRank[b.effort] || b.priority - a.priority;
    }
    return b.priority - a.priority;
  });
}

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function makeActivity(title: string, detail: string, kind: ActivityItem["kind"]): ActivityItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    detail,
    time: formatTime(),
    kind,
  };
}

function readStoredSettings(): AccessibilitySettings {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return saved
      ? { ...defaultSettings, ...(JSON.parse(saved) as Partial<AccessibilitySettings>) }
      : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

function readStoredCommands(): CustomCommand[] {
  try {
    const saved = localStorage.getItem(CUSTOM_COMMANDS_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as CustomCommand[]) : [];
  } catch {
    return [];
  }
}

const NeuroEaseContext = createContext<NeuroEaseContextValue | null>(null);

export function NeuroEaseProvider({ children }: { children: ReactNode }) {
  const [stress, setStress] = useState(34);
  const [level, setLevel] = useState<StressLevel>("low");
  const [gesture, setGesture] = useState<Gesture>("none");
  const [listening, setListening] = useState(true);
  const [mode, setModeState] = useState<NeuroMode>("focus");
  const [isConnected, setIsConnected] = useState(false);
  const [tasks, setTasks] = useState<NeuroTask[]>(initialTasks);
  const [lights, setLights] = useState<LightState>({ on: true, brightness: 72 });
  const [activities, setActivities] = useState<ActivityItem[]>(initialActivities);
  const [lastCommand, setLastCommand] = useState<NeuroCommand>({
    text: "Open my task list",
    intent: "show_tasks",
    feedback: "Your task list is ready.",
    ts: "9:08 AM",
  });
  const [focusMinutes, setFocusMinutes] = useState(68);
  const [breaksTaken, setBreaksTaken] = useState(2);
  const [commandsUsed, setCommandsUsed] = useState(12);
  const [emergencyStop, setEmergencyStop] = useState(false);
  const [settings, setSettings] = useState(defaultSettings);
  const [customCommands, setCustomCommands] = useState<CustomCommand[]>([]);
  const [moodCheckIns, setMoodCheckIns] = useState<MoodCheckIn[]>([]);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [focusLength, setFocusLengthState] = useState(25);
  const [breakLength, setBreakLengthState] = useState(5);
  const [focusPhase, setFocusPhase] = useState<"focus" | "break">("focus");
  const [focusSecondsRemaining, setFocusSecondsRemaining] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSessions, setFocusSessions] = useState<FocusSessionRecord[]>(initialFocusSessions);
  const socketRef = useRef<Socket | null>(null);
  const modePreferenceRef = useRef<NeuroMode>("focus");

  const effectiveFocusLength = useMemo(
    () => getEffectiveFocusLength(focusLength, settings.adaptiveTiming, level),
    [focusLength, level, settings.adaptiveTiming],
  );
  const prevEffectiveLengthRef = useRef(effectiveFocusLength);

  useEffect(() => {
    setSettings(readStoredSettings());
    setCustomCommands(readStoredCommands());
    setOnboardingComplete(localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true");
    setHydrated(true);
  }, []);

  useEffect(() => {
    let socket: Socket | null = null;
    try {
      socket = io("http://localhost:5000", { timeout: 1800, reconnectionDelayMax: 3500 });
      socketRef.current = socket;
      socket.on("connect", () => setIsConnected(true));
      socket.on("disconnect", () => setIsConnected(false));
      socket.on("connect_error", () => setIsConnected(false));
      socket.on("state", (payload: EngineStatePayload) => {
        if (typeof payload.stress === "number") {
          const nextStress = Math.max(0, Math.min(100, payload.stress));
          const nextLevel = payload.level ?? getStressLevel(nextStress);
          setStress(nextStress);
          setLevel(nextLevel);
          setLights((current) => ({
            on: payload.lights?.on ?? current.on,
            brightness: payload.lights?.brightness ?? current.brightness,
          }));
        }
        if (payload.level) setLevel(payload.level);
        if (payload.gesture) setGesture(payload.gesture);
        if (typeof payload.listening === "boolean") setListening(payload.listening);
        if (payload.mode) {
          setModeState(payload.mode);
          modePreferenceRef.current = payload.mode;
        }
        if (payload.tasks) {
          setTasks(
            payload.tasks.map((task, index) => ({
              id: task.id,
              title: task.title,
              effort: task.effort,
              completed: task.completed ?? false,
              priority: task.priority ?? payload.tasks!.length - index,
            })),
          );
        }
        if (payload.lights && typeof payload.stress !== "number") {
          setLights((current) => ({ ...current, ...payload.lights }));
        }
      });
      socket.on("command", (payload: CommandPayload) => {
        const command = {
          text: payload.text ?? "Voice command received",
          intent: payload.intent ?? "unknown",
          feedback: payload.feedback ?? "Done.",
          ts:
            typeof payload.ts === "number"
              ? formatTime(new Date(payload.ts))
              : (payload.ts ?? formatTime()),
        };
        setLastCommand(command);
        setCommandsUsed((count) => count + 1);
        setActivities((items) =>
          [
            makeActivity("Voice command", `“${command.text}” · ${command.feedback}`, "voice"),
            ...items,
          ].slice(0, 8),
        );
      });
      socket.on("reminder", (payload: { feedback?: string }) => {
        const detail = payload.feedback ?? "A gentle reminder is ready.";
        setActivities((items) =>
          [makeActivity("Break reminder", detail, "reminder"), ...items].slice(0, 8),
        );
      });
    } catch {
      setIsConnected(false);
    }

    const demoTimer = window.setInterval(() => {
      if (socketRef.current?.connected) return;
      const gestureOptions: Gesture[] = ["none", "move", "click", "scroll"];
      const shouldSpike = Math.random() < 0.035;
      setStress((currentStress) => {
        const drift = Math.round(Math.random() * 6) - 3;
        const nextStress = shouldSpike
          ? Math.max(currentStress, 74 + Math.round(Math.random() * 12))
          : Math.max(20, Math.min(85, currentStress + (currentStress >= 70 ? -8 : drift)));
        const nextLevel = getStressLevel(nextStress);
        setLevel(nextLevel);
        if (nextLevel === "high") {
          setModeState("calm");
          setLights((current) => ({ ...current, brightness: Math.min(current.brightness, 42) }));
        } else {
          setLights((current) => ({ ...current, brightness: nextLevel === "medium" ? 58 : 74 }));
          if (modePreferenceRef.current === "focus") setModeState("focus");
        }
        return nextStress;
      });
      setGesture(gestureOptions[Math.floor(Math.random() * gestureOptions.length)] ?? "none");
      setListening(!emergencyStop);
      if (Math.random() < 0.055) {
        const sample = [
          {
            text: "Take a short break",
            intent: "break",
            feedback: "A five-minute reset is ready.",
          },
          { text: "Start focus mode", intent: "set_mode", feedback: "Focus mode is on." },
          {
            text: "I feel stressed",
            intent: "calm",
            feedback: "Let's make a little room to breathe.",
          },
        ][Math.floor(Math.random() * 3)];
        if (sample) {
          setLastCommand({ ...sample, ts: formatTime() });
          setCommandsUsed((count) => count + 1);
          setActivities((items) =>
            [
              makeActivity("Voice command", `“${sample.text}” · ${sample.feedback}`, "voice"),
              ...items,
            ].slice(0, 8),
          );
        }
      }
    }, 4200);

    return () => {
      window.clearInterval(demoTimer);
      socket?.disconnect();
      socketRef.current = null;
    };
  }, [emergencyStop]);

  const setMode = useCallback((nextMode: NeuroMode) => {
    modePreferenceRef.current = nextMode;
    setModeState(nextMode);
    socketRef.current?.emit("set_mode", { mode: nextMode });
    setActivities((items) =>
      [
        makeActivity(
          nextMode === "calm" ? "Calm mode started" : "Focus mode resumed",
          nextMode === "calm" ? "A quieter workspace is ready" : "Your full workspace is back",
          "mode",
        ),
        ...items,
      ].slice(0, 8),
    );
  }, []);

  const addTask = useCallback((title: string, effort: Effort) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const task = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      effort,
      completed: false,
      priority: 1,
    };
    setTasks((items) => [task, ...items]);
    socketRef.current?.emit("task_add", { title: trimmedTitle, effort });
    setActivities((items) =>
      [makeActivity("Task added", trimmedTitle, "task"), ...items].slice(0, 8),
    );
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((items) =>
      items.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)),
    );
    socketRef.current?.emit("task_done", { id });
  }, []);

  const setBrightness = useCallback((brightness: number) => {
    const clamped = Math.max(0, Math.min(100, brightness));
    setLights((current) => ({ ...current, on: clamped > 0, brightness: clamped }));
    socketRef.current?.emit("settings", { lights: { on: clamped > 0, brightness: clamped } });
  }, []);

  const updateSettings = useCallback((next: Partial<AccessibilitySettings>) => {
    setSettings((current) => {
      const updated = { ...current, ...next };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Continue in memory when browser storage is unavailable.
      }
      return updated;
    });
    socketRef.current?.emit("settings", next);
  }, []);

  const toggleEmergencyStop = useCallback(() => {
    setEmergencyStop((enabled) => {
      const next = !enabled;
      socketRef.current?.emit("estop", { enabled: next });
      setListening(!next);
      setActivities((items) =>
        [
          makeActivity(
            next ? "Emergency stop enabled" : "Controls restored",
            next
              ? "Voice and gesture controls are paused"
              : "Voice and gesture controls are active",
            "mode",
          ),
          ...items,
        ].slice(0, 8),
      );
      return next;
    });
  }, []);

  const simulateCommand = useCallback(
    (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      socketRef.current?.emit("simulate_command", { text: cleaned });
      const lower = cleaned.toLowerCase();
      let feedback = "I heard you. Your command is ready for the engine.";
      let intent = "custom";
      if (lower.includes("stress") || lower.includes("calm")) {
        feedback = "Let's make a little room to breathe.";
        intent = "calm";
        setMode("calm");
      } else if (lower.includes("focus")) {
        feedback = "Focus mode is on.";
        intent = "set_mode";
        setMode("focus");
      } else if (lower.includes("break")) {
        feedback = "A five-minute reset is ready.";
        intent = "break";
        setBreaksTaken((count) => count + 1);
      }
      const command = { text: cleaned, intent, feedback, ts: formatTime() };
      setLastCommand(command);
      setCommandsUsed((count) => count + 1);
      setActivities((items) =>
        [makeActivity("Voice command", `“${cleaned}” · ${feedback}`, "voice"), ...items].slice(
          0,
          8,
        ),
      );
    },
    [setMode],
  );

  const addCustomCommand = useCallback((command: CustomCommand) => {
    setCustomCommands((items) => {
      const updated = [command, ...items];
      try {
        localStorage.setItem(CUSTOM_COMMANDS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Keep the command for this session when storage is unavailable.
      }
      return updated;
    });
    socketRef.current?.emit("settings", { customCommands: [command] });
  }, []);

  const addMoodCheckIn = useCallback((mood: number, note: string) => {
    const checkIn = { mood, note: note.trim(), createdAt: new Date().toISOString() };
    setMoodCheckIns((items) => [checkIn, ...items]);
    setActivities((items) =>
      [
        makeActivity("Mood check-in", `You logged a ${mood}/5 check-in`, "reminder"),
        ...items,
      ].slice(0, 8),
    );
  }, []);

  const recordBreak = useCallback(() => setBreaksTaken((count) => count + 1), []);
  const recordFocusMinutes = useCallback(
    (minutes: number) => setFocusMinutes((count) => count + Math.max(0, minutes)),
    [],
  );

  useEffect(() => {
    if (prevEffectiveLengthRef.current === effectiveFocusLength) return;
    prevEffectiveLengthRef.current = effectiveFocusLength;
    if (!focusRunning && focusPhase === "focus") {
      setFocusSecondsRemaining(effectiveFocusLength * 60);
    }
  }, [effectiveFocusLength, focusPhase, focusRunning]);

  useEffect(() => {
    if (!focusRunning) return;
    const timer = window.setInterval(() => {
      setFocusSecondsRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [focusRunning]);

  useEffect(() => {
    if (!focusRunning || focusSecondsRemaining !== 0) return;
    setFocusRunning(false);
    if (focusPhase === "focus") {
      recordFocusMinutes(effectiveFocusLength);
      setFocusSessions((items) =>
        [
          { label: "Focus session", time: formatTime(), duration: effectiveFocusLength },
          ...items,
        ].slice(0, 5),
      );
      setFocusPhase("break");
      setFocusSecondsRemaining(breakLength * 60);
    } else {
      recordBreak();
      setFocusPhase("focus");
      setFocusSecondsRemaining(effectiveFocusLength * 60);
    }
  }, [
    breakLength,
    effectiveFocusLength,
    focusPhase,
    focusRunning,
    focusSecondsRemaining,
    recordBreak,
    recordFocusMinutes,
  ]);

  const setFocusLength = useCallback(
    (minutes: number) => {
      const clamped = Math.min(60, Math.max(10, minutes || 10));
      setFocusLengthState(clamped);
      if (!focusRunning && focusPhase === "focus") {
        const nextEffective = getEffectiveFocusLength(clamped, settings.adaptiveTiming, level);
        setFocusSecondsRemaining(nextEffective * 60);
      }
    },
    [focusPhase, focusRunning, level, settings.adaptiveTiming],
  );

  const setBreakLength = useCallback(
    (minutes: number) => {
      const clamped = Math.min(20, Math.max(1, minutes || 1));
      setBreakLengthState(clamped);
      if (!focusRunning && focusPhase === "break") {
        setFocusSecondsRemaining(clamped * 60);
      }
    },
    [focusPhase, focusRunning],
  );

  const toggleFocusRunning = useCallback(() => {
    setFocusRunning((running) => !running);
  }, []);

  const resetFocusTimer = useCallback(() => {
    setFocusRunning(false);
    setFocusPhase("focus");
    setFocusSecondsRemaining(effectiveFocusLength * 60);
  }, [effectiveFocusLength]);

  const startBreakNow = useCallback(() => {
    setFocusRunning(false);
    setFocusPhase("break");
    setFocusSecondsRemaining(breakLength * 60);
    recordBreak();
  }, [breakLength, recordBreak]);

  const weeklyRhythm = useMemo<RhythmDayPoint[]>(() => {
    const calmToday = Math.max(25, Math.min(96, 100 - Math.round(stress * 0.55)));
    return [
      ...baselineWeeklyRhythm,
      { day: "Today", focusMinutes, calmScore: calmToday, breaks: breaksTaken },
    ];
  }, [breaksTaken, focusMinutes, stress]);

  const completeOnboarding = useCallback(
    (sensitivity: StressLevel) => {
      updateSettings({ sensitivity });
      setOnboardingComplete(true);
      try {
        localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
      } catch {
        // The onboarding stays dismissed for the current app session.
      }
    },
    [updateSettings],
  );

  const deletePersonalData = useCallback(() => {
    setMoodCheckIns([]);
    setCustomCommands([]);
    setActivities([]);
    setLastCommand({
      text: "No command yet",
      intent: "",
      feedback: "Your activity has been cleared.",
      ts: "—",
    });
    setCommandsUsed(0);
    setFocusMinutes(0);
    setBreaksTaken(0);
    try {
      localStorage.removeItem(CUSTOM_COMMANDS_STORAGE_KEY);
    } catch {
      // The in-memory copy is cleared even when storage cannot be reached.
    }
  }, []);

  const isCalmMode = shouldEnterCalmMode(level, mode);
  const value = useMemo<NeuroEaseContextValue>(
    () => ({
      stress,
      level,
      gesture,
      listening,
      mode,
      isCalmMode,
      isConnected,
      tasks,
      lights,
      activities,
      lastCommand,
      focusMinutes,
      breaksTaken,
      commandsUsed,
      emergencyStop,
      settings,
      customCommands,
      moodCheckIns,
      showOnboarding: hydrated && !onboardingComplete,
      focusLength,
      breakLength,
      effectiveFocusLength,
      focusPhase,
      focusSecondsRemaining,
      focusRunning,
      focusSessions,
      weeklyRhythm,
      setMode,
      addTask,
      toggleTask,
      setBrightness,
      updateSettings,
      toggleEmergencyStop,
      simulateCommand,
      addCustomCommand,
      addMoodCheckIn,
      recordBreak,
      recordFocusMinutes,
      setFocusLength,
      setBreakLength,
      toggleFocusRunning,
      resetFocusTimer,
      startBreakNow,
      completeOnboarding,
      deletePersonalData,
    }),
    [
      stress,
      level,
      gesture,
      listening,
      mode,
      isCalmMode,
      isConnected,
      tasks,
      lights,
      activities,
      lastCommand,
      focusMinutes,
      breaksTaken,
      commandsUsed,
      emergencyStop,
      settings,
      customCommands,
      moodCheckIns,
      hydrated,
      onboardingComplete,
      focusLength,
      breakLength,
      effectiveFocusLength,
      focusPhase,
      focusSecondsRemaining,
      focusRunning,
      focusSessions,
      weeklyRhythm,
      setMode,
      addTask,
      toggleTask,
      setBrightness,
      updateSettings,
      toggleEmergencyStop,
      simulateCommand,
      addCustomCommand,
      addMoodCheckIn,
      recordBreak,
      recordFocusMinutes,
      setFocusLength,
      setBreakLength,
      toggleFocusRunning,
      resetFocusTimer,
      startBreakNow,
      completeOnboarding,
      deletePersonalData,
    ],
  );

  return <NeuroEaseContext.Provider value={value}>{children}</NeuroEaseContext.Provider>;
}

export function useNeuroEase(): NeuroEaseContextValue {
  const context = useContext(NeuroEaseContext);
  if (!context) throw new Error("useNeuroEase must be used inside NeuroEaseProvider");
  return context;
}
