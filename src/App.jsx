import { useEffect, useMemo, useState } from 'react';
import { ControlPanel } from './components/ControlPanel.jsx';
import { MapCanvas } from './components/MapCanvas.jsx';
import { StatsPanel } from './components/StatsPanel.jsx';
import { Timeline } from './components/Timeline.jsx';
import { fetchJson, filterMatches, getAvailableDates, getAvailableMaps } from './lib/dataApi.js';
import { useAppStore } from './store.js';

const synthetic = new URLSearchParams(window.location.search).get('demo') === 'synthetic';
const dataRoot = synthetic ? '/synthetic-data' : '/data';

export default function App() {
  const [index, setIndex] = useState([]);
  const [summary, setSummary] = useState(null);
  const [match, setMatch] = useState(null);
  const [heatmap, setHeatmap] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: null });

  const {
    selectedMap,
    selectedDate,
    selectedMatchId,
    isPlaying,
    playbackSpeed,
    setCurrentTimeMs,
    setIsPlaying,
    setSelectedMatchId,
  } = useAppStore();

  useEffect(() => {
    let cancelled = false;

    async function loadIndex() {
      try {
        setStatus({ loading: true, error: null });

        const [indexData, summaryData] = await Promise.all([
          fetchJson(`${dataRoot}/index.json`),
          fetchJson(`${dataRoot}/summary.json`).catch(() => null),
        ]);

        if (!cancelled) {
          setIndex(indexData);
          setSummary(summaryData);
          setStatus({ loading: false, error: null });
        }
      } catch (error) {
        if (!cancelled) {
          setStatus({ loading: false, error: error.message });
        }
      }
    }

    loadIndex();

    return () => {
      cancelled = true;
    };
  }, []);

  const dates = useMemo(() => getAvailableDates(index), [index]);
  const maps = useMemo(() => getAvailableMaps(index), [index]);

  const filteredMatches = useMemo(
    () => filterMatches(index, { mapId: selectedMap, date: selectedDate }),
    [index, selectedMap, selectedDate],
  );

  const selectedMatchIndex = useMemo(
    () => index.find((item) => item.match_id === selectedMatchId) ?? null,
    [index, selectedMatchId],
  );

  useEffect(() => {
    if (status.loading) return;

    const selectedStillVisible = filteredMatches.some(
      (item) => item.match_id === selectedMatchId,
    );

    if ((!selectedMatchId || !selectedStillVisible) && filteredMatches.length > 0) {
      setSelectedMatchId(filteredMatches[0].match_id);
    } else if (filteredMatches.length === 0 && selectedMatchId) {
      setSelectedMatchId(null);
    }
  }, [status.loading, selectedMatchId, filteredMatches, setSelectedMatchId]);



  useEffect(() => {
    let cancelled = false;

    async function loadMatch() {
      if (!selectedMatchIndex) {
        setMatch(null);
        return;
      }

      setMatch(null);
      setIsPlaying(false);
      try {
        setStatus((prev) => ({ ...prev, error: null }));

        const payload = await fetchJson(`${dataRoot}/matches/${selectedMatchIndex.data_file}`);

        if (!cancelled) {
          setMatch(payload);
          setCurrentTimeMs(0);
          setIsPlaying(false);
        }
      } catch (error) {
        if (!cancelled) {
          setMatch(null);
          setStatus((prev) => ({ ...prev, error: error.message }));
        }
      }
    }

    loadMatch();

    return () => {
      cancelled = true;
    };
  }, [selectedMatchIndex, setCurrentTimeMs, setIsPlaying]);

  const activeMapId = match?.meta?.map_id ?? (selectedMap !== 'all' ? selectedMap : maps[0]);

  useEffect(() => {
    let cancelled = false;

    async function loadHeatmap() {
      if (!activeMapId) {
        setHeatmap(null);
        return;
      }

      setHeatmap(null);
      try {
        const payload = await fetchJson(`${dataRoot}/heatmaps/${activeMapId}.json`);
        if (!cancelled) {
          setHeatmap(payload);
        }
      } catch {
        if (!cancelled) {
          setHeatmap(null);
        }
      }
    }

    loadHeatmap();

    return () => {
      cancelled = true;
    };
  }, [activeMapId]);

  useEffect(() => {
    if (!isPlaying || !match) {
      return undefined;
    }

    let rafId;
    let last = performance.now();
    const duration = Number(match.meta.duration_ms) || 0;

    function tick(now) {
      const delta = now - last;
      last = now;

      const current = useAppStore.getState().currentTimeMs;
      const next = Math.min(duration, current + delta * playbackSpeed);

      setCurrentTimeMs(next);

      if (next >= duration) {
        setIsPlaying(false);
        return;
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [isPlaying, match, playbackSpeed, setCurrentTimeMs, setIsPlaying]);

  return (
    <div className="app-shell">
      <ControlPanel
        index={index}
        matches={filteredMatches}
        dates={dates}
        maps={maps}
        selectedMatch={selectedMatchIndex}
      />

      <main className="workspace">
        {synthetic && <div className="notice">Synthetic demo — fictional player paths and events. <a href="/">Original dataset</a></div>}
        {!synthetic && <div className="notice"><a href="?demo=synthetic">Open synthetic demo</a></div>}
        {status.error && <div className="notice error">{status.error}</div>}

        {status.loading && <div className="notice">Loading generated data…</div>}

        {!status.loading && index.length === 0 && (
          <div className="notice warn">
            No generated data yet. Run{' '}
            <code>
              {synthetic ? 'python scripts/generate_synthetic.py && python scripts/preprocess.py --input-root .demo-input --output-root public/synthetic-data --timestamp-unit ms --timeline-scale ms' : 'python scripts/preprocess.py --input-root player_data --output-root public/data --timestamp-unit auto'}
            </code>
            .
          </div>
        )}

        <MapCanvas match={match} fallbackMapId={activeMapId} heatmap={heatmap} />
        <Timeline match={match} />
      </main>

      <StatsPanel match={match} selectedMatchIndex={selectedMatchIndex} heatmap={heatmap} />
    </div>
  );
}