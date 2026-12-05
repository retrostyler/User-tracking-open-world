# Player Journey Visualizer

A React and Python engineering demo for spatial and temporal telemetry analysis. The current application uses **six fictional matches, 156 generated event rows and original schematic backgrounds**. No real player telemetry or original map artwork is included in the current application tree.

## Run

```bash
npm ci
npm run dev
```

Open http://localhost:5173/. Filter by scenario and match, replay paths, compare human/bot markers and explore event and traffic heatmaps. All scenarios are fictional; the internal map keys are retained for pipeline compatibility.

## Regenerate fixtures

```bash
pip install -r requirements.txt
python scripts/generate_synthetic.py
python scripts/preprocess.py --input-root .demo-input --output-root public/synthetic-data --timestamp-unit ms --timeline-scale ms
```

The source pipeline reads Parquet files, normalizes timestamps, converts world coordinates to a 1024-pixel canvas, samples movement paths, aggregates heatmaps and exports static JSON. React, Vite and Zustand provide the replay controls. The schematic grid backgrounds are original, generated for this demonstration; they do not depict the actual game maps.

## Validation

```bash
python -m unittest discover -s tests -v
node --test tests/*.test.mjs
npm run build
node scripts/check_public_build.mjs
```

CI regenerates fixtures, compares them with bundled files and checks the public build for unexpected assets. The analysis is illustrative, not a player behavior prediction model.

## Data provenance and historical versions

The original dataset and map artwork were removed from the current branch tree because redistribution permission has not been established. Earlier Git commits, other refs, forks, caches and any previously hosted deployment may still contain these assets. This change does **not** purge Git history or establish redistribution rights. Keep the repository private until the owner has verified permission or completed a separate clean-history publication and removed unauthorized copies where possible. Do not deploy historical versions or upload third-party source data without permission.

See [architecture](ARCHITECTURE.md) and [data provenance](DATA_PROVENANCE.md).
