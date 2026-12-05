import json
import sys
import tempfile
import unittest
from pathlib import Path
import pandas as pd

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from generate_synthetic import generate
from preprocess_lib.io import PreprocessStats,safe_match_filename
from preprocess_lib.pipeline import load_all_data,prepare_dataframe,write_outputs
from preprocess_lib.builders import downsample_path
from preprocess_lib.timestamps import timestamp_to_ms
from preprocess_lib.timeline import add_relative_match_time

class PipelineTests(unittest.TestCase):
    def test_explicit_short_match(self):
        data=pd.DataFrame({"match_id":["a","a"],"ts_ms":[0,500]})
        out,_,_=add_relative_match_time(data,"ms")
        self.assertEqual(out.ts_rel_ms.tolist(),[0,500])

    def test_seconds_conversion(self):
        out,_=timestamp_to_ms(pd.Series([0,1.5]),"s")
        self.assertEqual(out.tolist(),[0,1500])

    def test_nonfinite(self):
        with self.assertRaises(ValueError): timestamp_to_ms(pd.Series([float("inf")]),"ms")

    def test_downsample_preserves_endpoint(self):
        points=[[i,i,i] for i in range(100)]
        sample=downsample_path(points,7)
        self.assertEqual(len(sample),7)
        self.assertEqual(sample[0],points[0])
        self.assertEqual(sample[-1],points[-1])

    def test_filename(self):
        with self.assertRaises(ValueError): safe_match_filename("../other")
        self.assertEqual(safe_match_filename("sample.nakama-0"),"sample.json")

    def test_fixture_end_to_end(self):
        with tempfile.TemporaryDirectory() as tmp:
            raw=Path(tmp)/"raw"
            output=Path(tmp)/"out"
            generate(raw)
            stats=PreprocessStats()
            data=load_all_data(raw,stats)
            frame,_=prepare_dataframe(data,"ms",stats,"ms")
            index=write_outputs(frame,output,32,8)
            self.assertEqual(len(index),6)
            self.assertEqual(stats.rows_read,156)
            self.assertEqual(stats.out_of_bounds_rows,0)
            self.assertEqual(sum(m["rows"] for m in index),156)
            for m in index:
                self.assertEqual(m["duration_ms"],55000)
                self.assertEqual((m["humans"],m["bots"]),(1,1))
                payload=json.loads((output/"matches"/m["data_file"]).read_text())
                self.assertEqual(payload["meta"]["match_id"],m["match_id"])
                self.assertTrue(all(len(p["path"])<=8 for p in payload["players"]))
            for path in (output/"heatmaps").glob("*.json"):
                h=json.loads(path.read_text())
                self.assertEqual(h["totals"]["traffic"],48)
                self.assertEqual(h["totals"]["loot"],2)
