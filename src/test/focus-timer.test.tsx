import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NeuroEaseProvider, useNeuroEase } from "@/hooks/useNeuroEase";

vi.mock("socket.io-client", () => ({
  io: () => ({
    connected: false,
    on: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
  }),
}));

function TimerHarness() {
  const { focusSecondsRemaining, focusRunning, toggleFocusRunning, setFocusLength } =
    useNeuroEase();
  return (
    <div>
      <span data-testid="remaining">{focusSecondsRemaining}</span>
      <span data-testid="running">{String(focusRunning)}</span>
      <button type="button" onClick={() => setFocusLength(15)}>
        Preset 15
      </button>
      <button type="button" onClick={toggleFocusRunning}>
        Toggle
      </button>
    </div>
  );
}

describe("Shared focus timer", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    localStorage.setItem("neuroease-onboarding-complete", "true");
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    container.remove();
  });

  it("updates preset duration and counts down smoothly while running", () => {
    const root = createRoot(container);
    act(() => {
      root.render(
        <NeuroEaseProvider>
          <TimerHarness />
        </NeuroEaseProvider>,
      );
    });

    const getText = (testId: string) =>
      container.querySelector(`[data-testid="${testId}"]`)?.textContent;
    const clickButton = (label: string) => {
      const btn = Array.from(container.querySelectorAll("button")).find(
        (el) => el.textContent === label,
      );
      btn?.click();
    };

    expect(getText("remaining")).toBe("1500");

    act(() => {
      clickButton("Preset 15");
    });
    expect(getText("remaining")).toBe("900");

    act(() => {
      clickButton("Toggle");
    });
    expect(getText("running")).toBe("true");

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(getText("remaining")).toBe("897");

    act(() => {
      root.unmount();
    });
  });
});
