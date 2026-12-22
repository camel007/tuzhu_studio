"""Split the regenerated STEP by module, retaining assembly coordinates and original labels."""
from pathlib import Path
import build123d as bd
directory=Path(__file__).resolve().parents[1]/'STEP'
tree=bd.import_step(directory.parent/'assemblies'/'turbo_fan.step')
parts=directory/'modules'
parts.mkdir(parents=True,exist_ok=True)
assert len(tree.children)==14
for i,module in enumerate(tree.children,1):
    assert module.label.startswith(f'{i:02d}_')
    name=parts/(module.label+'.step')
    module.parent=None
    bd.export_step(module,name)
    copy=bd.import_step(name)
    assert len(copy.solids())==len(module.solids()) and copy.is_valid
    assert abs(sum(s.volume for s in module.solids())-sum(s.volume for s in copy.solids()))<.01
    print(name.name,len(copy.solids()),'OK',flush=True)
