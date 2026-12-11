## NeuroEase app structure
- Keep `/` as the welcome page, `/dashboard` as the dashboard, each workflow in its own TanStack file route, and the shared navigation shell in `src/routes/__root.tsx`; this gives users a clear entry point without hiding app workflows.
- Keep socket events, demo state, and all user-facing data actions inside `src/hooks/useNeuroEase.tsx`, so swapping the local engine does not spread data access across screens.
- Keep global hover text-to-speech (`TTSProvider`) and hidden Google Translate integration (`GoogleTranslateWidget`) in `src/components/neuroease/language-tts.tsx`.
