"""Synthetic tests for pipeline/build_extra_hazards.py. No official archive is needed.

Skipped as a whole when Shapely is not importable, so check that they really ran:

PYTHONPATH=../gis-topology-qa python3 -m unittest discover -s tests/pipeline \\
    -p "test_build_extra_hazards.py" -v
"""

import copy
import json
import struct
import sys
import tempfile
import unittest
import zipfile
from dataclasses import replace
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))

import build_extra_hazards as extra  # noqa: E402
import build_gis  # noqa: E402

BOUNDS = (140.0, 30.0, 140.04, 30.04)
CRS = {"type": "name", "properties": {"name": "urn:ogc:def:crs:EPSG::6668"}}
PRJ = 'GEOGCS["GCS_JGD_2000",DATUM["D_JGD_2000",SPHEROID["GRS_1980",6378137.0,298.257222101]]]'
NODATA = "-9999.000000000000000"


def square(west, south, east, north):
    return [[west, south], [east, south], [east, north], [west, north], [west, south]]


def cell(column, row, depth, height=1):
    """A synthetic cell of 0.01 degree; (0, 0) is the south-west corner of the bounds."""
    return (
        round(140 + column / 100, 8),
        round(30 + row / 100, 8),
        round(140 + (column + 1) / 100, 8),
        round(30 + (row + height) / 100, 8),
        depth,
    )


SURGE = [
    # Eight cells of rank 1 around one of rank 4.
    *(cell(i, j, "0.010000000000000") for i in range(3) for j in range(3) if (i, j) != (1, 1)),
    cell(1, 1, "1.500000000000000"),
    # Touches the block above only at a corner and reaches beyond the northern bound.
    cell(3, 3, "0.299999999999999", height=2),
    cell(3, 2, "0.300000000000000"),
    cell(3, 1, "0.009000000000000"),
    cell(3, 0, NODATA),
    # Shares only an edge with the bounds, then far away.
    cell(-1, 0, "7.000000000000000"),
    cell(50, 50, "2.000000000000000"),
]
SURGE_RANK_COUNTS = {1: 9, 2: 1, 4: 1, 6: 1}


def shapefile(cells):
    records = b""
    for number, (west, south, east, north, _) in enumerate(cells, start=1):
        ring = [v for point in square(west, south, east, north) for v in point]
        content = struct.pack("<i4d2ii10d", 5, west, south, east, north, 1, 5, 0, *ring)
        records += struct.pack(">2i", number, len(content) // 2) + content
    header = struct.pack(">7i", 9994, 0, 0, 0, 0, 0, (100 + len(records)) // 2)
    return header + struct.pack("<2i8d", 1000, 5, *[0.0] * 8) + records


def dbf(cells, width=24):
    def descriptor(name, size, decimals):
        return struct.pack("<11sc4xBB14x", name, b"N", size, decimals)

    fields = descriptor(b"field_1", 10, 0) + descriptor(b"field_2", width, 15) + b"\r"
    header = struct.pack("<4BI2H20x", 3, 124, 2, 1, len(cells), 32 + len(fields), 11 + width)
    rows = b"".join(b" " + b"0".rjust(10) + row[4].encode().rjust(width) for row in cells)
    return header + fields + rows + b"\x1a"


def tsunami_feature(rank, *rings):
    return {
        "type": "Feature",
        "properties": {"A40_001": "架空県", "A40_003": extra.TSUNAMI_CLASSES[rank - 1][0]},
        "geometry": {"type": "Polygon", "coordinates": list(rings)},
    }


BOWTIE = [[140.02, 30.02], [140.03, 30.03], [140.03, 30.02], [140.02, 30.03], [140.02, 30.02]]
# Opens to the east: only its two arms are inside the bounds.
COMB = [
    [140.035, 30.0],
    [140.05, 30.0],
    [140.05, 30.03],
    [140.035, 30.03],
    [140.035, 30.02],
    [140.045, 30.02],
    [140.045, 30.01],
    [140.035, 30.01],
    [140.035, 30.0],
]
TSUNAMI = {
    "type": "FeatureCollection",
    "crs": CRS,
    "features": [
        tsunami_feature(
            9, square(140.01, 30.01, 140.02, 30.02), square(140.012, 30.012, 140.014, 30.014)
        ),
        tsunami_feature(2, COMB),
        tsunami_feature(3, BOWTIE),
        tsunami_feature(1, square(139.99, 30.0, 140.0, 30.01)),
        tsunami_feature(1, square(141.0, 31.0, 141.1, 31.1)),
    ],
}


def landslide_feature(category, phenomenon, ring):
    return {
        "type": "Feature",
        "properties": {"A33_001": phenomenon, "A33_002": category},
        "geometry": {"type": "Polygon", "coordinates": [ring]},
    }


LANDSLIDE = {
    "type": "FeatureCollection",
    "crs": CRS,
    "features": [
        landslide_feature(2, 1, square(140.012, 30.012, 140.018, 30.018)),
        landslide_feature("1", "2", square(140.01, 30.01, 140.02, 30.02)),
        landslide_feature(3, 3, square(141.0, 31.0, 141.1, 31.1)),
    ],
}


@unittest.skipUnless(extra.shapely, "Shapely and NumPy are needed")
class ExtraHazardTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name)

    def pins(self, surge=SURGE, tsunami=TSUNAMI, landslide=LANDSLIDE, prj=PRJ, width=24, **changes):
        """Write the three archives and pin what was written."""
        with zipfile.ZipFile(self.directory / extra.SURGE_ARCHIVE, "w") as bundle:
            stem = f"高潮浸水想定区域図（浸水深）/{extra.SURGE_STEM}"
            bundle.writestr(f"{stem}.shp", shapefile(surge))
            bundle.writestr(f"{stem}.dbf", dbf(surge, width))
            bundle.writestr(f"{stem}.prj", prj)
        for name, member, data in (
            (extra.TSUNAMI_ARCHIVE, extra.TSUNAMI_MEMBER, tsunami),
            (extra.LANDSLIDE_ARCHIVE, extra.LANDSLIDE_MEMBER, landslide),
        ):
            with zipfile.ZipFile(self.directory / name, "w") as bundle:
                bundle.writestr(f"folder/{member}", json.dumps(data, ensure_ascii=False))
        pins = extra.Pins(
            surge_sha256=build_gis.sha256_file(self.directory / extra.SURGE_ARCHIVE),
            surge_records=len(surge),
            surge_rank_counts=SURGE_RANK_COUNTS,
            tsunami_sha256=build_gis.sha256_file(self.directory / extra.TSUNAMI_ARCHIVE),
            tsunami_records=len(tsunami["features"]),
            tsunami_bbox_records=4,
            tsunami_bbox_invalid=1,
            landslide_sha256=build_gis.sha256_file(self.directory / extra.LANDSLIDE_ARCHIVE),
            landslide_records=len(landslide["features"]),
            landslide_category_counts={1: 1, 2: 1},
            bounds=BOUNDS,
        )
        return replace(pins, **changes)

    def build(self, **arguments):
        return extra.build(self.directory, self.pins(**arguments))

    def layer(self, hazard, **arguments):
        return json.loads(self.build(**arguments)[f"{extra.OUTPUT_DIR}/{hazard}.geojson"])

    def assert_stops(self, pattern, **arguments):
        with self.assertRaisesRegex(build_gis.PipelineError, pattern):
            self.build(**arguments)

    def counts(self, hazard):
        manifest = json.loads(self.build()[extra.MANIFEST_PATH])
        return next(d for d in manifest["datasets"] if d["hazard"] == hazard)["counts"]

    # --- storm surge

    def test_depth_limits_are_exact(self):
        cases = {
            "-9999.000000000000000": None,
            "0": 0,
            "0.009999999999999": 0,
            "0.01": 1,
            "0.299999999999999": 1,
            "0.300000000000000": 2,
            "0.5": 3,
            "0.999999999999999": 3,
            "1": 4,
            "3": 5,
            "5": 6,
            "9.999999999999999": 6,
            "10": 7,
        }
        for text, rank in cases.items():
            with self.subTest(text=text):
                self.assertEqual(extra.classify_depth(Decimal(text)), rank)
        for text in ("-1", "NaN", "Infinity"):
            with self.subTest(text=text), self.assertRaises(build_gis.PipelineError):
                extra.classify_depth(Decimal(text))

    def test_surge_cells_are_merged_exactly(self):
        features = self.layer("storm-surge")["features"]
        self.assertEqual([f["properties"]["rank"] for f in features], [1, 2, 4])
        hole = [[140.01, 30.01], [140.01, 30.02], [140.02, 30.02], [140.02, 30.01], [140.01, 30.01]]
        self.assertEqual(
            [f["geometry"]["coordinates"] for f in features],
            [
                # The hole stays, the corner contact stays two polygons, the bound cuts at 30.04.
                [
                    [square(140.0, 30.0, 140.03, 30.03), hole],
                    [square(140.03, 30.03, 140.04, 30.04)],
                ],
                [[square(140.03, 30.02, 140.04, 30.03)]],
                [[square(140.01, 30.01, 140.02, 30.02)]],
            ],
        )
        self.assertEqual(features[0]["properties"]["sourceRecordCount"], 9)

    def test_surge_counts_keep_what_is_not_drawn(self):
        counts = self.counts("storm-surge")
        self.assertEqual(counts["bboxPositiveByRank"], {"1": 9, "2": 1, "4": 1, "6": 1})
        for key, value in {
            "sourceRecords": 15,
            "bboxRecords": 14,
            "bboxNodata": 1,
            "bboxBelowMinimum": 1,
            "withoutAreaInBounds": 1,
            "recordsInOutput": 11,
            "dissolvedPolygons": 4,
        }.items():
            with self.subTest(key=key):
                self.assertEqual(counts[key], value)

    def test_changed_surge_output_is_detected(self):
        pins = self.pins()
        layer = extra.build_surge(self.directory / extra.SURGE_ARCHIVE, pins)
        good = json.loads(extra.encode_layer("test", layer))
        layer.verify(json.dumps(good).encode())

        filled = copy.deepcopy(good)
        filled["features"][0]["geometry"]["coordinates"][0].pop()
        missing = copy.deepcopy(good)
        missing["features"].pop()
        swapped = copy.deepcopy(good)
        swapped["features"][1]["properties"]["rank"] = 3
        moved = copy.deepcopy(good)
        moved["features"][1]["geometry"]["coordinates"][0][0][1][0] = 140.0401
        for name, data in {
            "filled": filled, "missing": missing, "swapped": swapped, "moved": moved
        }.items():
            with self.subTest(name=name), self.assertRaises(build_gis.PipelineError):
                layer.verify(json.dumps(data).encode())

    def test_surge_stops_on_overlapping_or_nearly_aligned_cells(self):
        self.assert_stops("overlaps another cell", surge=[*SURGE[:-1], cell(0, 0, "0.1")],
                          surge_rank_counts={**SURGE_RANK_COUNTS, 1: 10})
        west, south, east, north, depth = SURGE[0]
        self.assert_stops(
            "almost coincide", surge=[(west, south, east + 3e-8, north, depth), *SURGE[1:]]
        )

    def test_surge_stops_on_unexpected_files(self):
        self.assert_stops("JGD2000", prj=PRJ.replace("2000", "2011"))
        self.assert_stops("JGD2000", prj=f"PROJCS[{PRJ}]")
        self.assert_stops("unexpected definition", width=23)
        self.assert_stops("expected 16 dbf records", surge_records=16)
        self.assert_stops("rank counts", surge_rank_counts={1: 1})
        self.assert_stops("SHA-256 mismatch", surge_sha256="0" * 64)

    def test_only_rectangles_are_accepted(self):
        ring = [140.0, 30.0, 140.01, 30.0, 140.01, 30.01, 140.0, 30.01, 140.0, 30.0]
        box = (140.0, 30.0, 140.01, 30.01)
        good = struct.pack("<i4d2ii10d", 5, *box, 1, 5, 0, *ring)
        result = extra.SurgeCells("test")
        self.assertEqual(
            extra.parse_rectangle(good, result, "x"),
            (14000000000, 3000000000, 14001000000, 3001000000),
        )
        slanted = [*ring[:4], 140.009, 30.01, *ring[6:]]
        crossed = [*ring[:2], *ring[4:6], *ring[2:4], *ring[6:]]
        for name, content in {
            "slanted": struct.pack("<i4d2ii10d", 5, *box, 1, 5, 0, *slanted),
            "crossed": struct.pack("<i4d2ii10d", 5, *box, 1, 5, 0, *crossed),
            "two parts": struct.pack("<i4d2ii10d", 5, *box, 2, 5, 0, *ring),
            "longer": good + b"\0" * 16,
        }.items():
            with self.subTest(name=name), self.assertRaises(build_gis.PipelineError):
                extra.parse_rectangle(content, result, "x")

    def test_member_names_without_the_utf8_flag(self):
        for encoding in ("cp932", "utf-8"):
            info = zipfile.ZipInfo("浸水深.shp".encode(encoding).decode("cp437"))
            with self.subTest(encoding=encoding):
                self.assertEqual(extra.decode_member_name(info), "浸水深.shp")

    # --- tsunami

    def test_tsunami_is_clipped_and_never_repaired(self):
        layer = self.layer("tsunami")
        features = {f["id"]: f for f in layer["features"]}
        self.assertEqual(list(features), ["A40-20_14:00001", "A40-20_14:00000"])
        whole = features["A40-20_14:00000"]
        self.assertEqual(whole["properties"], {"rank": 9, "clipped": False})
        self.assertEqual(whole["geometry"], TSUNAMI["features"][0]["geometry"])

        comb = features["A40-20_14:00001"]
        self.assertEqual(comb["properties"], {"rank": 2, "clipped": True})
        self.assertEqual(comb["geometry"]["type"], "MultiPolygon")
        boxes = sorted(
            build_gis.bbox_of({"type": "Polygon", "coordinates": polygon})
            for polygon in comb["geometry"]["coordinates"]
        )
        for actual, expected in zip(
            boxes, [(140.035, 30.0, 140.04, 30.01), (140.035, 30.02, 140.04, 30.03)]
        ):
            for a, b in zip(actual, expected):
                self.assertAlmostEqual(a, b, places=9)

    def test_invalid_tsunami_polygons_are_visible_but_separate(self):
        quarantine = self.layer("tsunami")["quarantine"]["features"]
        self.assertEqual(len(quarantine), 1)
        self.assertEqual(quarantine[0]["id"], "A40-20_14:00002")
        self.assertEqual(
            quarantine[0]["properties"],
            {"status": "quarantined", "reason": "Self-intersection", "sourceRank": 3},
        )
        self.assertEqual(
            quarantine[0]["geometry"]["coordinates"], [square(140.02, 30.02, 140.03, 30.03)]
        )
        counts = self.counts("tsunami")
        self.assertEqual(counts["bboxValid"], 3)
        self.assertEqual(counts["bboxInvalid"], 1)
        self.assertEqual(counts["withoutAreaInBounds"], 1)
        self.assertEqual(counts["overlappingPairsOfDifferentRank"], 0)

    def test_overlap_of_different_tsunami_ranks_is_reported(self):
        def feature(rank, ring):
            return {"properties": {"rank": rank}, "geometry": {"type": "Polygon", "coordinates": [ring]}}

        base = feature(1, square(0, 0, 2, 2))
        self.assertEqual(extra.count_rank_overlaps([base, feature(2, square(1, 1, 3, 3))]), 1)
        self.assertEqual(extra.count_rank_overlaps([base, feature(1, square(1, 1, 3, 3))]), 0)
        self.assertEqual(extra.count_rank_overlaps([base, feature(2, square(2, 0, 3, 2))]), 0)

    def test_tsunami_stops_on_unknown_class_or_counts(self):
        data = copy.deepcopy(TSUNAMI)
        data["features"][4]["properties"]["A40_003"] = "0.3m以上 \uff5e 1m未満"  # not U+301C
        self.assert_stops("unknown tsunami class", tsunami=data)
        self.assert_stops("tsunami records in the work bounds", tsunami_bbox_records=3)
        self.assert_stops("invalid tsunami polygons", tsunami_bbox_invalid=0)
        self.assert_stops("expected 6 records", tsunami_records=6)

    def test_independent_clip_area_handles_concave_rings(self):
        self.assertAlmostEqual(extra.clipped_ring_area(COMB, BOUNDS), 2 * 0.005 * 0.01, places=12)
        outside = square(141.0, 31.0, 141.1, 31.1)
        self.assertEqual(extra.clipped_ring_area(outside, BOUNDS), 0.0)

    # --- landslide

    def test_special_warning_zones_are_painted_last(self):
        features = self.layer("landslide")["features"]
        self.assertEqual(
            [f["properties"] for f in features],
            [
                {"category": 1, "phenomenon": 2, "clipped": False},
                {"category": 2, "phenomenon": 1, "clipped": False},
            ],
        )

    def test_landslide_stops_on_pre_designation_in_the_bounds_or_unknown_codes(self):
        data = copy.deepcopy(LANDSLIDE)
        data["features"][0]["properties"]["A33_002"] = 4
        self.assert_stops("unexpected landslide categories", landslide=data)
        self.assert_stops(
            "unexpected landslide categories",
            landslide=data,
            landslide_category_counts={1: 1, 4: 1},
        )
        for value in (5, "", None, True):
            data["features"][0]["properties"]["A33_002"] = value
            with self.subTest(value=value):
                self.assert_stops("unknown A33_002", landslide=data)

    # --- manifest

    def test_manifest_matches_the_files_and_the_build_is_deterministic(self):
        # Build twice from the same archives: writing them again could change their timestamps.
        pins = self.pins()
        outputs = extra.build(self.directory, pins)
        self.assertEqual(outputs, extra.build(self.directory, pins))
        self.assertEqual(list(outputs)[-1], extra.MANIFEST_PATH)
        manifest = json.loads(outputs[extra.MANIFEST_PATH])
        self.assertEqual(
            [d["hazard"] for d in manifest["datasets"]], ["storm-surge", "tsunami", "landslide"]
        )
        for dataset in manifest["datasets"]:
            output = dataset["output"]
            content = outputs[output["path"]]
            layer = json.loads(content)
            with self.subTest(hazard=dataset["hazard"]):
                self.assertEqual(output["sha256"], build_gis.sha256_bytes(content))
                self.assertEqual(output["bytes"], len(content))
                self.assertEqual(output["featureCount"], len(layer["features"]))
                self.assertEqual(layer["dataRelease"], manifest["dataRelease"])
                legend = {item[dataset["legendProperty"]] for item in dataset["legend"]}
                for feature in layer["features"]:
                    self.assertIn(feature["properties"][dataset["legendProperty"]], legend)

    def test_too_large_output_stops(self):
        original = extra.MAX_OUTPUT_BYTES
        self.addCleanup(setattr, extra, "MAX_OUTPUT_BYTES", original)
        extra.MAX_OUTPUT_BYTES = 100
        self.assert_stops("the limit is 100")


if __name__ == "__main__":
    unittest.main()
