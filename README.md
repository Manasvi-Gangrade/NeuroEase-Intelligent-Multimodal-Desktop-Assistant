# NeuroEase Calm Companion

A stress-aware, hands-free productivity assistant built with React, TypeScript, TanStack Start, Tailwind CSS, shadcn/ui, Recharts, and Framer Motion. Accessibility and calm pacing are core to every screen.

## Features
- **Welcome & Visual Sanctuary (`/`)**: Sunlit hero, interactive 4-second garden breathing video loop, and color-coded workflow cards.
- **Dashboard (`/dashboard`)**: Semicircle stress gauge, wellness score ring, energy-aware task queue, live voice/gesture status, Sunbeam companion card, and smart desk-light brightness control.
- **Adaptive Calm Mode**: Automatically activates when stress is high (or via **Panic: Calm Now**), simplifying the workspace to a breathing orb, optional garden video, top 3 tasks, and CBT-inspired prompts.
- **Focus (`/focus`)**: Persistent Pomodoro timer that continues across route transitions, with adaptive session shortening and presets.
- **Wellness (`/wellness`)**: Box breathing, 4–7–8 breathing, 5–4–3–2–1 grounding, body scan, desk stretches, CBT-inspired thought reframing worksheet, mood check-in, and garden reset video.
- **Insights (`/insights`)**: 7-day focus & calm rhythm Recharts area chart, stress gauge, and daily activity timeline.
- **Hands-Free Controls (`/controls`)**: Voice & gesture status, quick command chips, custom phrase builder, gesture sensitivity, and emergency stop.
- **Settings (`/settings`)**: Typography scale, dyslexia-friendly type, high contrast, color-blind-safe cues, reduced motion, hover text-to-speech, language switching, and local privacy controls.

## Development

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Run tests, typecheck, and production build:

```sh
npm test
npx tsc --noEmit
npm run build
```
