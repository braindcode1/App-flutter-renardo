"""Rendering-only derivative of a GLB: preserve all geometry, materials, nodes,
rig and the requested original clip(s) exactly. Omits unrendered clips to
avoid importing 600 action slots and OOM on a shared render computer.
Do not distribute this as the 150-animation model.
"""
from pathlib import Path
import sys
from sculpt_groom_integrated_cinema_v17_family import GLB
if __name__=='__main__':
 inp,out,*names=sys.argv[1:];a=GLB(inp);a.g['animations']=[x for x in a.g['animations'] if x['name'] in names];assert len(a.g['animations'])==len(names);a.save(out)
