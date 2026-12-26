"""Regression tests for the public build's file boundaries; synthetic files only."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from build_site import copy_public_source


class PublicSourceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.source = self.root / 'Upload_1'
        self.source.mkdir()
        self.output = self.root / 'preview'
        self.output.mkdir()

    def test_expected_public_page_is_copied(self):
        lesson = self.source / 'learn' / 'l01' / 'index.html'
        lesson.parent.mkdir(parents=True)
        lesson.write_text('synthetic public page')
        copy_public_source(self.source, self.output)
        self.assertEqual((self.output / 'learn/l01/index.html').read_text(), 'synthetic public page')

    def test_unexpected_file_is_rejected(self):
        (self.source / 'workbench-progress-test.json').write_text('{}')
        with self.assertRaisesRegex(ValueError, 'Unexpected file'):
            copy_public_source(self.source, self.output)
        self.assertEqual(list(self.output.iterdir()), [])

    def test_lab_assets_allowlist_is_exact(self):
        lab = self.source / 'learn' / 'advanced-modeling-lab'
        lab.mkdir(parents=True)
        (lab / 'swept-elbow-a.step').write_text('synthetic public CAD')
        (lab / 'sensor-enclosure-c.step').write_text('synthetic public CAD')
        (lab / 'sensor-enclosure-section.svg').write_text('synthetic public drawing')
        (lab / 'guide-slide-assembly.step').write_text('synthetic public assembly')
        copy_public_source(self.source, self.output)
        self.assertTrue((self.output / 'learn/advanced-modeling-lab/swept-elbow-a.step').is_file())
        self.assertTrue((self.output / 'learn/advanced-modeling-lab/sensor-enclosure-c.step').is_file())
        (lab / 'guide-slide-private.step').write_text('synthetic unapproved CAD')
        target = self.root / 'other'
        target.mkdir()
        with self.assertRaisesRegex(ValueError, 'Unexpected file'):
            copy_public_source(self.source, target)

    def test_symlink_cannot_publish_file_outside_source(self):
        outside = self.root / 'synthetic-private.txt'
        outside.write_text('synthetic private test data')
        (self.source / 'index.html').symlink_to(outside)
        with self.assertRaisesRegex(ValueError, 'Symlink'):
            copy_public_source(self.source, self.output)
        self.assertEqual(list(self.output.iterdir()), [])


if __name__ == '__main__':
    unittest.main()
