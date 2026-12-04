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

## Run locally

Prerequisites: Node.js, npm, Python and authorized access to the input telemetry data.

```bash
npm install
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python scripts/preprocess.py --input-root player_data --output-root public/data --timestamp-unit ms
npm run dev
```

On Windows PowerShell, activate the virtual environment with `\.venv\Scripts\Activate.ps1` (or `.\.venv\Scripts\Activate.ps1` from the repository root).

To create and preview a production build:

```bash
npm run build
npm run preview
```

## Limitations

The analysis depends on input coverage, timestamp units and map coordinate accuracy. Heatmaps describe observed activity; they do not establish causal relationships or predict future behavior. Use only telemetry that you are authorized to process or publish.
