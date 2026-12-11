import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Film, Pause, Play, Sparkles, VolumeX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StressLevel } from "@/hooks/useNeuroEase";

export type AccentTone = "sunshine" | "coral" | "mint" | "sky" | "lavender" | "pink";

export const toneStyles: Record<
  AccentTone,
  { iconBox: string; tintSurface: string; pill: string; borderAccent: string }
> = {
  sunshine: {
    iconBox: "bg-sunshine/45 text-primary-foreground",
    tintSurface: "bg-sunshine/18 border-sunshine/45",
    pill: "bg-sunshine/45 text-primary-foreground",
    borderAccent: "border-t-sunshine",
  },
  coral: {
    iconBox: "bg-coral/22 text-foreground",
    tintSurface: "bg-coral/12 border-coral/35",
    pill: "bg-coral/25 text-foreground",
    borderAccent: "border-t-coral",
  },
  mint: {
    iconBox: "bg-mint/45 text-foreground",
    tintSurface: "bg-mint/22 border-mint/55",
    pill: "bg-mint/45 text-foreground",
    borderAccent: "border-t-mint",
  },
  sky: {
    iconBox: "bg-sky/40 text-foreground",
    tintSurface: "bg-sky/18 border-sky/45",
    pill: "bg-sky/40 text-foreground",
    borderAccent: "border-t-sky",
  },
  lavender: {
    iconBox: "bg-lavender/40 text-foreground",
    tintSurface: "bg-lavender/18 border-lavender/45",
    pill: "bg-lavender/40 text-foreground",
    borderAccent: "border-t-lavender",
  },
  pink: {
    iconBox: "bg-pink/40 text-foreground",
    tintSurface: "bg-pink/18 border-pink/45",
    pill: "bg-pink/40 text-foreground",
    borderAccent: "border-t-pink",
  },
};

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
  icon: Icon,
  tone = "sunshine",
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  icon?: LucideIcon;
  tone?: AccentTone;
}) {
  const styles = toneStyles[tone];
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <div className="mb-2 inline-flex items-center gap-2">
          {Icon ? (
            <span
              className={`flex size-6 items-center justify-center rounded-lg ${styles.iconBox}`}
              aria-hidden="true"
            >
              <Icon className="size-3.5" />
            </span>
          ) : null}
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-marigold">
            {eyebrow}
          </p>
        </div>
        <h1 className="text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`neuro-card ${className}`}>
      {title || description || action ? (
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 p-5 pb-3 sm:p-6 sm:pb-3">
          <div>
            {title ? <CardTitle className="text-base font-semibold">{title}</CardTitle> : null}
            {description ? (
              <p className="mt-1 text-sm leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action}
        </CardHeader>
      ) : null}
      <CardContent className="p-5 pt-2 sm:p-6 sm:pt-3">{children}</CardContent>
    </Card>
  );
}

export function MetricTile({
  label,
  value,
  detail,
  icon: Icon,
  trend,
  tone = "sunshine",
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  trend?: "up" | "down";
  tone?: AccentTone;
}) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  const styles = toneStyles[tone];
  return (
    <div
      className={`neuro-card flex min-h-32 flex-col justify-between border-t-4 p-4 sm:p-5 ${styles.borderAccent}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span
          className={`flex size-9 items-center justify-center rounded-xl ${styles.iconBox}`}
          aria-hidden="true"
        >
          <Icon className="size-[18px]" />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="text-2xl font-semibold leading-none text-foreground">{value}</p>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          {trend ? <TrendIcon className="size-3.5 text-positive" aria-hidden="true" /> : null}
          {detail}
        </span>
      </div>
    </div>
  );
}

export function IllustratedBanner({
  imageSrc,
  imageAlt,
  badge,
  title,
  description,
  icon: Icon = Sparkles,
  tone = "sunshine",
  action,
  className = "",
}: {
  imageSrc: string;
  imageAlt: string;
  badge: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  tone?: AccentTone;
  action?: ReactNode;
  className?: string;
}) {
  const styles = toneStyles[tone];
  return (
    <div className={`neuro-card neuro-hero-glow overflow-hidden ${className}`}>
      <div className="grid items-center gap-0 md:grid-cols-12">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted md:col-span-5 md:aspect-auto md:h-full md:min-h-[190px]">
          <img src={imageSrc} alt={imageAlt} className="size-full object-cover" />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-sunshine/15 via-transparent to-transparent"
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-col justify-between gap-4 p-5 sm:p-6 md:col-span-7">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${styles.pill}`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {badge}
            </span>
            <h2 className="mt-3 text-lg font-semibold leading-snug text-foreground sm:text-xl">
              {title}
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
          {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function CalmVideoCard({
  title = "Garden breathing reset",
  description = "A calm 4-second sunlit garden scene with wildflowers and a drifting butterfly.",
  reducedMotion = false,
  autoPlayWhenAllowed = false,
  compact = false,
  action,
  className = "",
}: {
  title?: string;
  description?: string;
  reducedMotion?: boolean;
  autoPlayWhenAllowed?: boolean;
  compact?: boolean;
  action?: ReactNode;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion) {
      video.pause();
      setPlaying(false);
      return;
    }
    if (autoPlayWhenAllowed) {
      const attempt = video.play();
      if (attempt && typeof attempt.then === "function") {
        attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
    }
  }, [autoPlayWhenAllowed, reducedMotion]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      const attempt = video.play();
      if (attempt && typeof attempt.then === "function") {
        attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
      } else {
        setPlaying(true);
      }
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <div className={`neuro-card overflow-hidden ${className}`}>
      <div
        className={`relative overflow-hidden bg-muted ${compact ? "aspect-[16/9]" : "aspect-[16/9] sm:aspect-[16/10]"}`}
      >
        <video
          ref={videoRef}
          src="/neuroease-garden-reset.mp4"
          poster="/neuroease-wellness-sanctuary.jpg"
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={title}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="size-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/85 via-background/35 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm backdrop-blur">
            <Film className="size-3.5 text-marigold" aria-hidden="true" />
            <span>
              {playing ? "Playing loop" : reducedMotion ? "Paused (reduced motion)" : "Paused"}
            </span>
            <VolumeX className="ml-1 size-3 text-muted-foreground" aria-hidden="true" />
          </span>
          <Button
            type="button"
            size="sm"
            onClick={togglePlayback}
            className="min-h-9 gap-1.5 rounded-full bg-sunshine px-3.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-sunshine/90"
            aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          >
            {playing ? (
              <Pause className="size-3.5" aria-hidden="true" />
            ) : (
              <Play className="size-3.5" aria-hidden="true" />
            )}
            {playing ? "Pause video" : "Play video"}
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}

const stressCopy: Record<StressLevel, string> = {
  low: "Steady",
  medium: "Building",
  high: "Take a pause",
};

export function StressGauge({ value, level }: { value: number; level: StressLevel }) {
  const dashLength = Math.max(0, Math.min(100, value)) * 2.45;
  return (
    <div
      className="flex flex-col items-center justify-center"
      role="img"
      aria-label={`Stress level ${level}, ${value} out of 100. ${stressCopy[level]}.`}
    >
      <svg
        viewBox="0 0 200 128"
        className="h-32 w-full max-w-[220px] overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M20 110 A80 80 0 0 0 180 110"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M20 110 A80 80 0 0 0 180 110"
          fill="none"
          className={`stress-stroke-${level}`}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${dashLength} 252`}
          style={{ transition: "stroke-dasharray 700ms ease" }}
        />
        <text
          x="100"
          y="91"
          textAnchor="middle"
          className="fill-foreground"
          fontSize="34"
          fontWeight="600"
        >
          {value}
        </text>
        <text x="100" y="111" textAnchor="middle" className="fill-muted-foreground" fontSize="11">
          out of 100
        </text>
      </svg>
      <p className={`-mt-1 rounded-full px-3 py-1 text-xs font-semibold stress-badge-${level}`}>
        {stressCopy[level]}
      </p>
    </div>
  );
}

export function WellnessRing({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="wellness-ring flex size-[76px] shrink-0 items-center justify-center rounded-full p-[5px]"
        style={
          { "--progress": `${Math.max(0, Math.min(100, score)) * 3.6}deg` } as React.CSSProperties
        }
        role="img"
        aria-label={`Wellness score ${score} out of 100`}
      >
        <div className="flex size-full items-center justify-center rounded-full bg-card text-lg font-semibold text-foreground">
          {score}
        </div>
      </div>
      <div>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <Sparkles className="size-3.5 text-marigold" aria-hidden="true" />
          Wellness score
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">A little more balance today</p>
      </div>
    </div>
  );
}
