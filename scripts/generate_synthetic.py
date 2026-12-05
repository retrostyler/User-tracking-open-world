"""Generate deterministic fictional telemetry, separate from the original dataset."""
from pathlib import Path
import argparse
import math
import pandas as pd
from preprocess_lib.config import MAP_CONFIG

def generate(root):
    root=Path(root)
    folder=root/"February_10"
    folder.mkdir(parents=True,exist_ok=True)
    for map_id,cfg in MAP_CONFIG.items():
        for match in range(2):
            rows=[]
            for bot in (False,True):
                uid="synthetic-bot" if bot else "00000000-0000-4000-8000-000000000001"
                for step in range(12):
                    phase=step/11*math.pi*2
                    x=cfg["origin_x"]+cfg["scale"]*(0.5+0.28*math.cos(phase+int(bot)))
                    z=cfg["origin_z"]+cfg["scale"]*(0.5+0.28*math.sin(phase+match))
                    rows.append({"user_id":uid,"match_id":f"synthetic-{map_id}-{match}.nakama-0",
                                 "map_id":map_id,"x":x,"y":0.0,"z":z,"ts":step*5000,
                                 "event":"BotPosition" if bot else "Position"})
                    if not bot and step in (3,8):
                        rows.append({**rows[-1],"event":"Loot" if step==3 else "Kill"})
            pd.DataFrame(rows).to_parquet(folder/f"synthetic-{map_id}-{match}.nakama-0",index=False)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output",default=".demo-input")
    generate(p.parse_args().output)
