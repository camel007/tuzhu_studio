# /// script
# dependencies = ["cad[build123d]"]
# ///
"""Rebuild the fan assembly and its animated preview with `cad run exports.py`."""

import sys
from pathlib import Path

from cad import model

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "assemblies"))

from turbo_fan import turbo_fan  # noqa: E402

if __name__ == "__main__":
    assembly = turbo_fan()
    model.export(assembly, ROOT / "assemblies/turbo_fan.step")
    model.export(assembly, ROOT / "GLB/P1S.glb", tolerance=0.024, angle=7)
