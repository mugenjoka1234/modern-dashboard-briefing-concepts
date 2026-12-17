# Modern Dashboard & Briefing Concepts

An interactive prototype exploring what a modern small-business dashboard could feel like when it stops being a wall of charts and starts acting like a daily briefing.

Built with React, TypeScript, Vite, and Tailwind. All data is mock — fictional merchants, no real accounts, no API integrations.

## The idea

Most dashboards answer "what happened?" This prototype explores three layers that answer "what should I do next?"

1. **Card dashboard** — a personalized module grid composed from merchant signals: today's pulse, action required, payout status, stock watch, fulfillment queue, and more, each with click-through detail panels.
2. **AI briefing** — a proactive daily briefing across personas and times of day, with a mock conversational layer and pin-to-home mechanics.
3. **Background tasks** — configurable agent tasks with triggers, approval gates, run history, and undo windows: a progressive-autonomy model where the human stays in control.

Plus a reports view: KPI strip, revenue trend with channel breakdown, payout history, and persona-tiered deep dives.

## Personas

Six fictional merchant archetypes drive the personalization: starter retail, remote maker, grower retail, food & beverage operator, power seller, and services. Switching personas recomposes the dashboard.

## Running locally

```bash
npm install
npm run dev    # http://localhost:5173
npm test
npm run build
```

## Status

Concept prototype, shared for discussion. Not a product, not affiliated with any commerce platform.
