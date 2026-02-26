# Go Macro Ops Prototype

Multi-page, mobile-first PWA prototype for low-friction nutrition decisions.

## Start locally

From this folder:

```powershell
python -m http.server 8080
```

Open:

- `http://localhost:8080/index.html`

## If localhost shows old content

Service workers can keep stale assets if an older cache is active. This build includes a new cache version and auto-update flow. If you still see old content:

1. Open the app.
2. Click `Reset Data + Cache` on the Hub page.
3. Refresh once.

## Pages

- Hub: `/index.html`
- Check-in: `/pages/checkin.html`
- Shuffle: `/pages/shuffle.html`
- Habits: `/pages/habit.html`
- Scanner: `/pages/scanner.html`
- Nudges: `/pages/nudges.html`
- Planner: `/pages/planner.html`

## Feature highlights

- Energy and stress check-ins with history and readiness telemetry.
- Shuffle engine with mission tags, pantry mode, time constraints, confidence score, and saved loadout.
- Habit flame tracker with streak tiers, 14-day view, hydration, and reflection.
- Fridge scanner prototype with confidence detections, pantry sync, and recipe overlap suggestions.
- Smart nudges with tone/channel profiles, quiet windows, queue preview, and simulation log.
- Weekly planner with meal-slot assignment and shopping list generation from planned meals.
