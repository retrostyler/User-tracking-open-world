# Player Journey Visualizer

An interactive game telemetry analytics tool that transforms LILA BLACK player and bot event data into match replays and spatial visualizations. Built with React and a Python preprocessing pipeline.

**[Explore the hosted demo](https://user-tracking-open-world.netlify.app/)**

## Problem and approach

Raw gameplay telemetry is difficult to interpret as a table of events. The visualizer makes it easier to explore player behavior in context by combining temporal replay, map overlays and event filters. It is intended as an exploratory analytics tool, not a validated player-behavior prediction model.

## What you can explore

- Replay match movement on game minimaps using a timeline.
- Separate human and bot activity with filters.
- Inspect kill, death, loot and storm event markers.
- Use spatial heatmaps to identify concentrations of activity.

## Architecture

```mermaid
flowchart LR
    A[Player telemetry / Parquet] --> B[Python preprocessing]
    B --> C[Processed data in public/data]
    C --> D[React visualizer]
    D --> E[Replay, filters and heatmaps]
```

| Layer | Technology |
| --- | --- |
| Interface | React, Vite, Zustand |
| Data preprocessing | Python, pandas, NumPy, PyArrow |
| Visualization | Match timeline, map overlays and event markers |

## Reproduce with fictional telemetry

```bash
npm ci
pip install -r requirements.txt
python scripts/generate_synthetic.py
python scripts/preprocess.py --input-root .demo-input --output-root public/synthetic-data --timestamp-unit ms --timeline-scale ms
npm run dev
```

Open `http://localhost:5173/?demo=synthetic`. The fixture generator creates six fictional matches on the existing map calibrations; it does not read the original dataset. A generated fictional dataset is checked in under `public/synthetic-data`, so the demo also works with just `npm ci` and `npm run dev`. Regenerate it for pipeline experiments; the original dataset is not modified. Use the ordinary route for the original dataset only when you have permission. Map artwork rights are separate from telemetry rights.

## Run locally with authorized original data

Prerequisites: Node.js, npm, Python and authorized access to the input telemetry data.

```bash
npm ci
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python scripts/preprocess.py --input-root player_data --output-root public/data --timestamp-unit auto --timeline-scale auto
npm run dev
```

On Windows PowerShell, activate the virtual environment with `.\.venv\Scripts\Activate.ps1` from the repository root.

To create and preview a production build:

```bash
npm run build
npm run preview
```

## Validation

Run `python -m unittest discover -s tests -v` and `node --test tests/*.test.mjs`. CI generates synthetic Parquet fixtures, runs preprocessing, checks output consistency and builds the React app. For new datasets, use explicit timestamp units and `--timeline-scale ms` to avoid the historical heuristic. `--timeline-scale seconds-like` is only for confirmed misencoded deltas. Unreadable inputs fail by default; use `--allow-partial` only after reviewing the exclusions.

## Limitations

The analysis depends on input coverage, timestamp units and map coordinate accuracy. Heatmaps describe observed activity; they do not establish causal relationships or predict future behavior. Use only telemetry that you are authorized to process or publish.
