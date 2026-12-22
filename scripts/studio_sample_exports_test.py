"""Check sample exports in a scratch copy without loading the CAD engine."""
import runpy
import shutil
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch


class SampleExportsTest(unittest.TestCase):
    def test_rebuilds_the_shipped_parts_assembly_and_print_files(self):
        self.check_exports('phone-stand', {
            'phone_stand': ('parts/phone_stand.step',),
            'phone_placeholder': ('parts/phone_placeholder.step',),
            'phone_stand_portrait': ('assemblies/phone_stand_portrait.step',),
            'phone_stand_print': ('parts/phone_stand_print.stl', 'parts/phone_stand_print.3mf'),
        })

    def test_rebuilds_the_fan_and_its_animated_preview(self):
        self.check_exports('turbo-fan-p1s', {
            'turbo_fan': ('assemblies/turbo_fan.step', 'GLB/P1S.glb'),
        })

    def check_exports(self, sample_name, expected):
        sample = Path(__file__).resolve().parents[1] / 'studio-sample' / sample_name
        with tempfile.TemporaryDirectory() as folder:
            project = Path(folder).resolve() / sample.name
            shutil.copytree(sample, project)
            modules = {name: types.ModuleType(name) for name in ('cad', *expected)}
            for name in expected:
                setattr(modules[name], name, name)
            if 'turbo_fan' in modules:
                modules['turbo_fan'].turbo_fan = lambda: 'turbo_fan'

            def export(model, *paths, **options):
                for path in paths:
                    self.assertIn(path.relative_to(project).as_posix(), expected[model])
                    if path.suffix == '.step':
                        self.assertFalse(options)
                    if path.suffix == '.glb':
                        self.assertEqual(options, {'tolerance': 0.024, 'angle': 7})
                    self.assertTrue(path.is_file(), path)
                    path.write_text(model)

            modules['cad'].model = types.SimpleNamespace(export=export)
            with patch.dict(sys.modules, modules), patch.object(sys, 'path', sys.path.copy()):
                runpy.run_path(str(project / 'exports.py'), run_name='__main__')
            for model, paths in expected.items():
                for path in paths:
                    self.assertEqual((project / path).read_text(), model)


if __name__ == '__main__':
    unittest.main()
