"""Regression tests for the public build's file boundaries; synthetic files only."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from build_site import copy_public_source, add_page_measurement


class PublicSourceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.source = self.root / 'Upload_1'
        self.source.mkdir()
        self.output = self.root / 'preview'
        self.output.mkdir()

    def test_analytics_preserves_restrictive_csp(self):
        page = '<html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; connect-src \'self\'"></head><body></body></html>'
        result = add_page_measurement(page)
        self.assertIn("default-src 'none'; script-src 'self' https://www.googletagmanager.com; connect-src 'self'", result)
        self.assertIn('<script defer src="/measurement-client.js?v=2"></script>', result)
        self.assertNotIn('<script async src="https://', result)
        self.assertNotIn('frame-src', result)

    def test_analytics_adds_local_script_to_reading_page(self):
        page = '<html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\'"></head></html>'
        result = add_page_measurement(page)
        self.assertIn("style-src 'self'; script-src 'self' https://www.googletagmanager.com", result)
        self.assertIn('connect-src https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com', result)

    def test_expected_public_page_is_copied(self):
        lesson = self.source / 'feedback' / 'index.html'
        lesson.parent.mkdir(parents=True)
        lesson.write_text('synthetic public page')
        copy_public_source(self.source, self.output)
        self.assertEqual((self.output / 'feedback/index.html').read_text(), 'synthetic public page')

    def test_exact_model_render_allowlist(self):
        images = self.source / 'images'
        images.mkdir()
        for name in ('p02.webp', 'p03.webp', 'p07.webp', 'p10-assembly.webp'):
            (images / name).write_bytes(b'synthetic image fixture')
        copy_public_source(self.source, self.output)
        self.assertEqual(len(list((self.output / 'images').glob('*.webp'))), 4)
        (images / 'unreviewed.webp').write_bytes(b'not approved')
        other = self.root / 'second-output'
        other.mkdir()
        with self.assertRaisesRegex(ValueError, 'Unexpected file'):
            copy_public_source(self.source, other)

    def test_workspace_script_boundary(self):
        (self.source / 'workspace-tools.js').write_text('synthetic workspace fixture')
        copy_public_source(self.source, self.output)
        self.assertTrue((self.output / 'workspace-tools.js').is_file())
        (self.source / 'workspace-notes.json').write_text('{}')
        target = self.root / 'second-output'
        target.mkdir()
        with self.assertRaisesRegex(ValueError, 'Unexpected file'):
            copy_public_source(self.source, target)

    def test_support_page_allowlist(self):
        for name in ('privacy/index.html', 'terms/index.html', 'feedback/index.html', 'feedback/copy.js'):
            path = self.source / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('synthetic support fixture')
        copy_public_source(self.source, self.output)
        self.assertTrue((self.output / 'privacy/index.html').is_file())
        self.assertTrue((self.output / 'terms/index.html').is_file())
        self.assertTrue((self.output / 'feedback/copy.js').is_file())
        (self.source / 'feedback/private.json').write_text('{}')
        target = self.root / 'second-output'
        target.mkdir()
        with self.assertRaisesRegex(ValueError, 'Unexpected file'):
            copy_public_source(self.source, target)

    def test_unexpected_file_is_rejected(self):
        (self.source / 'workbench-progress-test.json').write_text('{}')
        with self.assertRaisesRegex(ValueError, 'Unexpected file'):
            copy_public_source(self.source, self.output)
        self.assertEqual(list(self.output.iterdir()), [])

    def test_retired_assets_are_not_published_and_unexpected_files_fail(self):
        lab = self.source / 'learn' / 'advanced-modeling-lab'
        lab.mkdir(parents=True)
        (lab / 'swept-elbow-a.step').write_text('synthetic public CAD')
        (lab / 'sensor-enclosure-c.step').write_text('synthetic public CAD')
        (lab / 'sensor-enclosure-section.svg').write_text('synthetic public drawing')
        (lab / 'guide-slide-assembly.step').write_text('synthetic public assembly')
        old_lesson=self.source/'learn/l01/index.html'
        old_lesson.parent.mkdir(parents=True)
        old_lesson.write_text('retired page')
        (self.source/'app.js').write_text('retired code')
        copy_public_source(self.source, self.output)
        self.assertFalse((self.output/'learn/l01/index.html').exists())
        self.assertFalse((self.output/'app.js').exists())
        self.assertFalse((self.output / 'learn/advanced-modeling-lab/swept-elbow-a.step').exists())
        self.assertFalse((self.output / 'learn/advanced-modeling-lab/sensor-enclosure-c.step').exists())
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
