import { describe, expect, it } from "vitest";

import {
  getEffectiveFocusLength,
  shouldEnterCalmMode,
  sortTasksForEnergy,
  type NeuroTask,
} from "@/hooks/useNeuroEase";

const tasks: NeuroTask[] = [
  { id: "high", title: "Complex plan", effort: "high", completed: false, priority: 5 },
  { id: "low", title: "Send a quick reply", effort: "low", completed: false, priority: 2 },
  { id: "medium", title: "Review a draft", effort: "medium", completed: false, priority: 3 },
];

describe("NeuroEase adaptive rules", () => {
  it("enters Calm Mode automatically at high stress", () => {
    expect(shouldEnterCalmMode("high", "focus")).toBe(true);
  });

  it("keeps Calm Mode active when the user requests it", () => {
    expect(shouldEnterCalmMode("low", "calm")).toBe(true);
  });

  it("puts low-effort tasks first when stress is high", () => {
    expect(sortTasksForEnergy(tasks, "high").map((task) => task.id)).toEqual([
      "low",
      "medium",
      "high",
    ]);
  });

  it("puts higher-priority tasks first outside high stress", () => {
    expect(sortTasksForEnergy(tasks, "low").map((task) => task.id)).toEqual([
      "high",
      "medium",
      "low",
    ]);
  });

  it("shortens focus sessions when adaptive timing is enabled and stress is elevated", () => {
    expect(getEffectiveFocusLength(25, true, "low")).toBe(25);
    expect(getEffectiveFocusLength(25, true, "medium")).toBe(19);
    expect(getEffectiveFocusLength(25, false, "high")).toBe(25);
    expect(getEffectiveFocusLength(10, true, "high")).toBe(10);
  });
});
