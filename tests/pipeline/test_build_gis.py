"""Synthetic tests for pipeline/build_gis.py. No MLIT archive is needed.

python3 -m unittest discover -s tests/pipeline -v
"""

import copy
import importlib.util
import json
import sys
import tempfile
import unittest
import zipfile
from dataclasses import replace
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))

import audit_topology  # noqa: E402
import build_gis  # noqa: E402

BOUNDS = (140.0, 30.0, 140.04, 30.04)
CRS = {"type": "name", "properties": {"name": "urn:ogc:def:crs:EPSG::6668"}}


def square(west, south, east, north):
    return [[west, south], [east, south], [east, north], [west, north], [west, south]]


def flood_feature(rank, *rings):
    return {
        "type": "Feature",
        "properties": {
            "A31a_201": "1400010001",
            "A31a_202": "帷子川",
            "A31a_203": "14",
            "A31a_204": "神奈川県",
            "A31a_205": rank,
        },
        "geometry": {"type": "Polygon", "coordinates": list(rings)},
    }


# Synthetic shapes in open ocean. The third one lies outside the bounds.
FLOOD = {
    "type": "FeatureCollection",
    "crs": CRS,
    "features": [
        flood_feature(
            2, square(140.01, 30.01, 140.02, 30.02), square(140.014, 30.014, 140.016, 30.016)
        ),
        flood_feature(1, square(140.025, 30.01, 140.03, 30.02)),
        flood_feature(4, square(140.06, 30.06, 140.07, 30.07)),
    ],
}
ADMIN = {
    "type": "FeatureCollection",
    "crs": CRS,
    "features": [
        {
            "type": "Feature",
            "properties": {"N03_004": city, "N03_005": ward, "N03_007": code},
            "geometry": {"type": "Polygon", "coordinates": [ring]},
        }
        for city, ward, code, ring in [
            ("横浜市", "架空区", "14199", square(139.99, 29.99, 140.05, 30.05)),
            ("横浜市", "架空遠方区", "14198", square(141.0, 31.0, 141.1, 31.1)),
            ("架空市", "架空区", "14999", square(139.99, 29.99, 140.05, 30.05)),
        ]
    ],
}


def feature_id(index):
    return f"A31a-20-24_14_1400010001_10:{index:05d}"


def invalid_entry(index):
    return {"id": feature_id(index), "reason": "Ring Self-intersection"}


class BuildTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name)

    def archive(self, name, member, data):
        path = self.directory / name
        with zipfile.ZipFile(path, "w") as bundle:
            bundle.writestr(f"folder/{member}", json.dumps(data, ensure_ascii=False))
        return path

    def build(self, flood=FLOOD, admin=ADMIN, invalid=(), audit_overrides=None, **pin_overrides):
        """Build with a synthetic audit. Each fixture pins its own; the release pins stay fixed."""
        flood_zip = self.archive("flood.zip", build_gis.FLOOD_MEMBER, flood)
        admin_zip = self.archive("admin.zip", build_gis.ADMIN_MEMBER, admin)
        pins = build_gis.Pins(
            flood_sha256=build_gis.sha256_file(flood_zip),
            admin_sha256=build_gis.sha256_file(admin_zip),
            topology_audit_sha256="",
            flood_feature_count=len(flood["features"]),
            render_rank_counts={1: 1, 2: 1},
            render_excluded_count=0,
            bounds=BOUNDS,
        )
        audit = {
            "sourceArchiveSha256": pins.flood_sha256,
            "auditedOriginalLookupSha256": build_gis.audited_lookup_sha256(
                build_gis.parse_flood(flood, pins)
            ),
            "featureCount": len(flood["features"]),
            "validator": "synthetic",
            "invalid": list(invalid),
            **(audit_overrides or {}),
        }
        content = build_gis.encode_json(audit)
        pins = replace(
            pins, **{"topology_audit_sha256": build_gis.sha256_bytes(content), **pin_overrides}
        )
        return build_gis.build(flood_zip, admin_zip, content, pins)

    def assert_stops(self, pattern, **arguments):
        with self.assertRaisesRegex(build_gis.PipelineError, pattern):
            self.build(**arguments)

    def test_keeps_every_polygon_and_coordinate_in_the_lookup(self):
        lookup = json.loads(self.build()[build_gis.LOOKUP_PATH])
        self.assertEqual(
            [feature["geometry"] for feature in lookup["features"]],
            [feature["geometry"] for feature in FLOOD["features"]],
        )
        self.assertEqual([f["properties"]["rank"] for f in lookup["features"]], [2, 1, 4])
        self.assertEqual(len({feature["id"] for feature in lookup["features"]}), 3)

    def test_render_files_hold_only_overlapping_features(self):
        outputs = self.build()
        flood = json.loads(outputs[build_gis.FLOOD_RENDER_PATH])
        admin = json.loads(outputs[build_gis.ADMIN_RENDER_PATH])
        self.assertEqual([f["properties"]["rank"] for f in flood["features"]], [2, 1])
        self.assertEqual([f["properties"]["wardName"] for f in admin["features"]], ["架空区"])
        self.assertEqual([label["wardName"] for label in admin["labels"]], ["架空区"])

    def test_manifest_hashes_match_the_outputs(self):
        outputs = self.build()
        manifest = json.loads(outputs[build_gis.MANIFEST_PATH])
        self.assertEqual(len(manifest["outputs"]), 3)
        for entry in manifest["outputs"]:
            content = outputs[entry["path"]]
            self.assertEqual(entry["sha256"], build_gis.sha256_bytes(content))
            self.assertEqual(entry["bytes"], len(content))

    def test_same_input_gives_identical_bytes(self):
        self.assertEqual(self.build(), self.build())

    def test_demo_points_come_from_the_geometry(self):
        manifest = json.loads(self.build()[build_gis.MANIFEST_PATH])
        points = manifest["demoPoints"]
        self.assertEqual(
            [point["kind"] for point in points],
            ["inside", "inside", "boundary", "no_polygon", "outside_bounds"],
        )
        ranks = {feature["properties"]["A31a_205"]: feature for feature in FLOOD["features"]}
        for point in points[:2]:
            geometry = ranks[point["expectedRank"]]["geometry"]
            self.assertTrue(build_gis.point_in_geometry(point["lon"], point["lat"], geometry))
            self.assertGreaterEqual(point["clearanceM"], build_gis.DEMO_CLEARANCE_M)
        for feature in FLOOD["features"]:
            self.assertFalse(
                build_gis.point_in_geometry(
                    points[3]["lon"], points[3]["lat"], feature["geometry"]
                )
            )

    def test_invalid_polygon_stays_in_the_lookup_but_leaves_the_map(self):
        outputs = self.build(
            invalid=[invalid_entry(0)], render_rank_counts={1: 1}, render_excluded_count=1
        )
        lookup = json.loads(outputs[build_gis.LOOKUP_PATH])
        self.assertEqual(
            [feature["geometry"] for feature in lookup["features"]],
            [feature["geometry"] for feature in FLOOD["features"]],
        )
        self.assertEqual(
            [feature["properties"]["topologyIssue"] for feature in lookup["features"]],
            ["Ring Self-intersection", None, None],
        )
        render = json.loads(outputs[build_gis.FLOOD_RENDER_PATH])
        self.assertEqual([feature["id"] for feature in render["features"]], [feature_id(1)])
        manifest = json.loads(outputs[build_gis.MANIFEST_PATH])
        self.assertEqual(manifest["topologyAudit"]["invalidFeatureCount"], 1)
        self.assertEqual(manifest["topologyAudit"]["excludedFromRender"], 1)

        points = {point["kind"]: point for point in manifest["demoPoints"]}
        self.assertEqual(
            list(points), ["inside", "quarantined", "boundary", "no_polygon", "outside_bounds"]
        )
        self.assertEqual(points["inside"]["expectedRank"], 1)
        self.assertIsNone(points["quarantined"]["expectedRank"])
        for kind, point in points.items():
            in_box = 140.01 <= point["lon"] <= 140.02 and 30.01 <= point["lat"] <= 30.02
            self.assertEqual(in_box, kind == "quarantined", kind)

    def test_invalid_polygon_outside_the_bounds_is_marked_without_changing_the_map(self):
        outputs = self.build(invalid=[invalid_entry(2)])
        lookup = json.loads(outputs[build_gis.LOOKUP_PATH])
        self.assertIsNotNone(lookup["features"][2]["properties"]["topologyIssue"])
        manifest = json.loads(outputs[build_gis.MANIFEST_PATH])
        self.assertEqual(manifest["topologyAudit"]["excludedFromRender"], 0)

    def test_the_audit_is_part_of_the_release_identity(self):
        releases = {
            json.loads(self.build(invalid=invalid)[build_gis.MANIFEST_PATH])["dataRelease"]
            for invalid in ([], [invalid_entry(2)])
        }
        self.assertEqual(len(releases), 2)

    def test_stops_when_the_audit_is_not_the_pinned_one_for_this_source(self):
        cases = {
            "SHA-256 mismatch for the topology audit": {"topology_audit_sha256": "0" * 64},
            "another source archive": {"audit_overrides": {"sourceArchiveSha256": "0" * 64}},
            "covers 4 features": {"audit_overrides": {"featureCount": 4}},
            "different geometry": {"audit_overrides": {"auditedOriginalLookupSha256": "0" * 64}},
            "unknown feature": {"invalid": [invalid_entry(3)]},
            "repeats a feature": {"invalid": [invalid_entry(2), invalid_entry(2)]},
            "gives no reason": {"invalid": [{"id": feature_id(2), "reason": ""}]},
            "unexpected invalid polygons": {"invalid": [invalid_entry(0)]},
        }
        for message, arguments in cases.items():
            with self.subTest(message=message):
                self.assert_stops(message, **arguments)

    def test_the_committed_audit_is_the_pinned_one(self):
        content = (ROOT / build_gis.TOPOLOGY_AUDIT_PATH).read_bytes()
        pins = build_gis.RELEASE_PINS
        self.assertEqual(build_gis.sha256_bytes(content), pins.topology_audit_sha256)
        audit = json.loads(content)
        self.assertEqual(audit["sourceArchiveSha256"], pins.flood_sha256)
        self.assertEqual(audit["featureCount"], pins.flood_feature_count)
        self.assertEqual(len({entry["id"] for entry in audit["invalid"]}), 81)
        # audit_topology.py writes this format, so --check can compare bytes.
        self.assertEqual(build_gis.encode_json(audit, pretty=True), content)

    @unittest.skipUnless(importlib.util.find_spec("shapely"), "Shapely is only for the audit")
    def test_audit_script_finds_a_ring_that_touches_itself(self):
        pinched = [[0, 0], [4, 0], [4, 4], [2, 4], [1, 2], [3, 2], [2, 4], [0, 4], [0, 0]]
        features = [
            {"id": "valid", "geometry": FLOOD["features"][0]["geometry"]},
            {"id": "pinched", "geometry": {"type": "Polygon", "coordinates": [pinched]}},
        ]
        self.assertEqual(
            audit_topology.find_invalid(features),
            [{"id": "pinched", "reason": "Ring Self-intersection"}],
        )

    def test_containment_respects_holes(self):
        geometry = FLOOD["features"][0]["geometry"]
        self.assertTrue(build_gis.point_in_geometry(140.012, 30.012, geometry))
        self.assertFalse(build_gis.point_in_geometry(140.015, 30.015, geometry))

    def test_stops_on_hash_mismatch(self):
        self.assert_stops("SHA-256 mismatch", flood_sha256="0" * 64)

    def test_stops_on_unexpected_counts(self):
        self.assert_stops("expected 4 flood features", flood_feature_count=4)
        self.assert_stops("unexpected rank counts", render_rank_counts={1: 2})

    def test_stops_on_unknown_rank(self):
        for rank in (0, 7, "2", None, True):
            flood = copy.deepcopy(FLOOD)
            flood["features"][0]["properties"]["A31a_205"] = rank
            with self.subTest(rank=rank):
                self.assert_stops("unknown depth rank", flood=flood)

    def test_stops_on_another_river(self):
        flood = copy.deepcopy(FLOOD)
        flood["features"][1]["properties"]["A31a_201"] = "1400010002"
        self.assert_stops("unexpected river code", flood=flood)

    def test_stops_on_missing_or_different_crs(self):
        for crs in (None, {"type": "name", "properties": {"name": "urn:ogc:def:crs:EPSG::4326"}}):
            with self.subTest(crs=crs):
                self.assert_stops("must declare EPSG:6668", flood={**FLOOD, "crs": crs})

    def test_stops_on_invalid_geometry(self):
        ring = square(140.01, 30.01, 140.02, 30.02)
        bad_coordinates = {
            "not closed": [ring[:-1] + [[140.011, 30.011]]],
            "fewer than 4": [ring[:3]],
            "fewer than 3 distinct": [[ring[0], ring[1], ring[1], ring[0]]],
            "invalid position": [[[30.01, 140.01], *ring[1:]]],
            "without rings": [],
        }
        for message, coordinates in bad_coordinates.items():
            flood = copy.deepcopy(FLOOD)
            flood["features"][0]["geometry"]["coordinates"] = coordinates
            with self.subTest(message=message):
                self.assert_stops(message, flood=flood)

    def test_stops_when_the_member_is_missing_or_ambiguous(self):
        path = self.directory / "other.zip"
        for count in (0, 2):
            with zipfile.ZipFile(path, "w") as bundle:
                bundle.writestr("readme.txt", "x")
                for index in range(count):
                    bundle.writestr(f"{index}/{build_gis.FLOOD_MEMBER}", "{}")
            with self.subTest(count=count), self.assertRaisesRegex(
                build_gis.PipelineError, f"found {count}"
            ):
                build_gis.read_geojson_member(
                    path, build_gis.sha256_file(path), build_gis.FLOOD_MEMBER
                )

    def test_refuses_a_wrong_root_or_an_archive_inside_the_repository(self):
        with self.assertRaisesRegex(build_gis.PipelineError, "not the project root"):
            build_gis.require_output_root(self.directory, [])
        (self.directory / "package.json").write_text(
            json.dumps({"name": build_gis.PROJECT_NAME}), encoding="utf-8"
        )
        with self.assertRaisesRegex(build_gis.PipelineError, "outside the repository"):
            build_gis.require_output_root(self.directory, [self.directory / "flood.zip"])


if __name__ == "__main__":
    unittest.main()
