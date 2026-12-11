import { Activity, BarChart3, Check, Clock3, Coffee, Sun } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  IllustratedBanner,
  MetricTile,
  PageHeading,
  Panel,
  StressGauge,
} from "@/components/neuroease/shared";
import { useNeuroEase } from "@/hooks/useNeuroEase";
import { neuroEaseHead } from "@/lib/neuroease-seo";

export const Route = createFileRoute("/insights")({
  head: () =>
    neuroEaseHead(
      "Insights | NeuroEase",
      "A private snapshot of your stress, focus time, breaks, and task progress.",
    ),
  component: InsightsPage,
});

const rhythmChartConfig = {
  focusMinutes: {
    label: "Focus min",
    color: "var(--color-chart-1)",
  },
  calmScore: {
    label: "Calm score",
    color: "var(--color-chart-2)",
  },
} satisfies ChartConfig;

function InsightsPage() {
  const { stress, level, tasks, activities, focusMinutes, breaksTaken, isConnected, weeklyRhythm } =
    useNeuroEase();
  const completedTasks = tasks.filter((task) => task.completed).length;

  return (
    <div>
      <PageHeading
        eyebrow="Insights"
        title="Notice what supports you"
        description="A simple snapshot of today, kept on this device. These signals are here to help you choose your next step—not to judge your pace."
        icon={BarChart3}
        tone="lavender"
      />

      <IllustratedBanner
        imageSrc="/neuroease-insights-sunburst.jpg"
        imageAlt="Clay illustration of a rising sunshine sun with rays over mint hills and sky-blue ribbons."
        badge="Private rhythm trends"
        title="See how focus and breaks balance across your week"
        description="Your numbers stay on this device—use them as gentle signposts to spot when shorter blocks or extra breaks feel best."
        icon={Sun}
        tone="sunshine"
        className="mb-5"
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Focus time"
          value={`${focusMinutes}m`}
          detail="today"
          icon={Clock3}
          tone="sunshine"
        />
        <MetricTile
          label="Breaks taken"
          value={breaksTaken}
          detail="today"
          icon={Coffee}
          tone="mint"
        />
        <MetricTile
          label="Tasks completed"
          value={`${completedTasks}/${tasks.length}`}
          detail="in your queue"
          icon={Check}
          tone="lavender"
        />
        <MetricTile
          label="Current stress"
          value={`${stress}/100`}
          detail={level}
          icon={Activity}
          tone="coral"
        />
      </div>

      <div className="mb-4 grid items-start gap-4 lg:grid-cols-12">
        <Panel
          title="7-day focus & calm rhythm"
          description="Sunshine gold shows focus minutes; botanical green tracks steadiness."
          className="lg:col-span-7"
        >
          <ChartContainer config={rhythmChartConfig} className="h-[240px] w-full">
            <AreaChart data={weeklyRhythm} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="focusSunshineFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="calmMintFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-chart-2)" stopOpacity={0.42} />
                  <stop offset="95%" stopColor="var(--color-chart-2)" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={34} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="focusMinutes"
                stroke="var(--color-chart-1)"
                strokeWidth={2.5}
                fill="url(#focusSunshineFill)"
              />
              <Area
                type="monotone"
                dataKey="calmScore"
                stroke="var(--color-chart-2)"
                strokeWidth={2.5}
                fill="url(#calmMintFill)"
              />
            </AreaChart>
          </ChartContainer>
        </Panel>

        <Panel
          title="Current check-in"
          description="Your latest reading from the local engine."
          className="lg:col-span-5"
        >
          <div className="flex flex-col items-center gap-4 py-3 sm:flex-row sm:justify-around">
            <StressGauge value={stress} level={level} />
            <p className="max-w-xs text-center text-sm leading-6 text-muted-foreground sm:text-left">
              {level === "high"
                ? "A pause may help. Calm Mode is ready whenever you want it."
                : level === "medium"
                  ? "Your energy may be shifting. A short break is always an option."
                  : "Your current reading is steady. Keep choosing a pace that feels right."}
            </p>
          </div>
        </Panel>
      </div>

      <Panel title="Recent activity" description="A lightweight record of what happened today.">
        {activities.length ? (
          <ol className="grid gap-3 md:grid-cols-2">
            {activities.slice(0, 6).map((activity) => (
              <li
                key={activity.id}
                className="flex min-h-14 items-start justify-between gap-4 rounded-xl bg-muted/50 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{activity.title}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{activity.detail}</p>
                </div>
                <time className="shrink-0 text-xs text-muted-foreground">{activity.time}</time>
              </li>
            ))}
          </ol>
        ) : (
          <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
            <Activity className="mx-auto size-6 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">No activity yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Your day’s activity will appear here as you go.
            </p>
          </div>
        )}
        <p className="mt-4 text-xs leading-5 text-muted-foreground" role="status">
          {isConnected ? "Connected engine" : "Demo data"} · Stress analysis runs on this device; no
          audio is stored.
        </p>
      </Panel>
    </div>
  );
}
