#!/usr/bin/env python3
"""Build the display-only storm surge, tsunami and landslide layers for the Yokohama guide.

Input : three official archives that were downloaded beforehand and live OUTSIDE the repository.
Output: public/data/extra-hazards/storm-surge.geojson   one feature per depth rank
        public/data/extra-hazards/tsunami.geojson       one feature per source polygon
        public/data/extra-hazards/landslide.geojson     one feature per source polygon
        public/data/extra-hazards/manifest.json         provenance, legends, counts, hashes

The layers are pictures, not lookups: nothing here supports an answer for a single point.
Each hazard has its own file and its own legend. Ranks of different hazards are not comparable.

Nothing is simplified, filled, snapped to a neighbour or repaired. Valid polygons that cross the
work bounds are clipped and the clip is checked by a second implementation. Invalid polygons are
not drawn; their bounding boxes go to the `quarantine` member of the same file. Storm surge cells
are merged on an integer grid and the written file is read back and compared cell by cell.
Any difference from the pinned input stops the build. No network access.

Shapely 2.0.7 and the NumPy it needs must be importable. `python3 -I` would ignore PYTHONPATH.

    PYTHONPATH=../gis-topology-qa python3 pipeline/build_extra_hazards.py \\
        --input-dir ../gis-extra --out-root .
    PYTHONPATH=../gis-topology-qa python3 pipeline/build_extra_hazards.py \\
        --input-dir ../gis-extra --out-root . --check
"""

from __future__ import annotations

import argparse
import io
import json
import re
import struct
import sys
import zipfile
from bisect import bisect_right
from collections import Counter
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Callable, Iterable

sys.path.insert(0, str(Path(__file__).resolve().parent))

import build_gis  # noqa: E402
from build_gis import PipelineError  # noqa: E402

try:
    import numpy as np
    import shapely
    from shapely.geometry import MultiPolygon, shape
    from shapely.geometry.polygon import orient
except ImportError:  # the synthetic tests skip themselves, main() reports it
    np = shapely = None

PIPELINE_VERSION = "1"
REQUIRED_SHAPELY = "2.0.7"
RETRIEVED_AT = "2027-01-01"

OUTPUT_DIR = "public/data/extra-hazards"
MANIFEST_PATH = f"{OUTPUT_DIR}/manifest.json"
MAX_OUTPUT_BYTES = 12 * 1024 * 1024

SURGE_ARCHIVE = "kanagawa-tokyo-bay-surge-depth.zip"
SURGE_STEM = "最大浸水深(m)"
SURGE_DATASET_ID = "kanagawa-surge-tokyo-bay-202402"
TSUNAMI_ARCHIVE = "A40-20_14_GML.zip"
TSUNAMI_MEMBER = "A40-20_14.geojson"
TSUNAMI_DATASET_ID = "mlit-a40-20-14"
LANDSLIDE_ARCHIVE = "A33-25_14_GEOJSON.zip"
LANDSLIDE_MEMBER = "A33-25_14Polygon.geojson"
LANDSLIDE_DATASET_ID = "mlit-a33-25-14"

# Lower limits of the official storm surge legend in metres. Each rank is [min, next min).
SURGE_THRESHOLDS = ("0.01", "0.3", "0.5", "1", "3", "5", "10")
SURGE_LIMITS = tuple(Decimal(text) for text in SURGE_THRESHOLDS)
SURGE_NODATA = Decimal("-9999")
SURGE_FIELD = (b"field_2", b"N", 24, 15)

# A40_003 exactly as written in the source: (class, min, max) in metres.
TSUNAMI_CLASSES = (
    ("0.01m以上 〜 0.3m未満", 0.01, 0.3),
    ("0.3m以上 〜 1m未満", 0.3, 1),
    ("1m以上 〜 2m未満", 1, 2),
    ("2m以上 〜 3m未満", 2, 3),
    ("3m以上 〜 4m未満", 3, 4),
    ("4m以上 〜 5m未満", 4, 5),
    ("5m以上 〜 10m未満", 5, 10),
    ("10m以上 〜 20m未満", 10, 20),
    ("20m以上", 20, None),
)
TSUNAMI_RANKS = {label: rank for rank, (label, _, _) in enumerate(TSUNAMI_CLASSES, start=1)}

LANDSLIDE_CATEGORIES = {
    1: "土砂災害警戒区域（指定済）",
    2: "土砂災害特別警戒区域（指定済）",
}
# Codes that exist in the source but must not occur inside the work bounds.
LANDSLIDE_PRE_DESIGNATION = (3, 4)
LANDSLIDE_PHENOMENA = {1: "急傾斜地の崩壊", 2: "土石流", 3: "地すべり"}

# Storm surge coordinates are handled as integers of 1e-8 degree (about 1 mm).
UNITS_PER_DEGREE = 10**8
# Grid lines closer than this (about 0.1 m) would mean that one edge was written in two ways.
MIN_LINE_SPACING_UNITS = 100

# About 0.001 m2 and 0.1 mm. They only absorb floating point noise of the clip.
CLIP_AREA_TOLERANCE_DEG2 = 1e-13
CLIP_EDGE_TOLERANCE_DEG = 1e-9
# About 0.01 m2. Smaller overlaps of neighbouring polygons are treated as shared edges.
OVERLAP_TOLERANCE_DEG2 = 1e-12

SHP_POLYGON = 5
SHP_RECORD_HEADER = struct.Struct(">2i")
SHP_RECORD_BOX = struct.Struct("<i4d")
SHP_RECTANGLE = struct.Struct("<i4d2ii10d")
MAX_RECORD_WORDS = 8 * 1024 * 1024


@dataclass(frozen=True)
class Pins:
    """Values fixed before the build. A mismatch stops the build."""

    surge_sha256: str
    surge_records: int
    surge_rank_counts: dict[int, int]
    tsunami_sha256: str
    tsunami_records: int
    tsunami_bbox_records: int
    tsunami_bbox_invalid: int
    landslide_sha256: str
    landslide_records: int
    landslide_category_counts: dict[int, int]
    bounds: tuple[float, float, float, float]


RELEASE_PINS = Pins(
    surge_sha256="803352557da9a35dd8c816747bec537aed3a947ba59c822da4539d1d9c0929e4",
    surge_records=4133894,
    # Cells whose box meets the work bounds, including cells that only touch them.
    surge_rank_counts={1: 57145, 2: 46470, 3: 162788, 4: 299946, 5: 5058, 6: 1158},
    tsunami_sha256="6b3192e4ed4f8f28d057e4738ecc0d2e7bef232d6adc3022f2d6aec8375f7479",
    tsunami_records=66965,
    tsunami_bbox_records=6510,
    tsunami_bbox_invalid=170,
    landslide_sha256="654e7f967c43aebc89510a4ec1230e02e0bece4395c2e044609b0f3fafdeb726",
    landslide_records=71108,
    landslide_category_counts={1: 877, 2: 696},
    bounds=build_gis.RELEASE_PINS.bounds,
)


@dataclass
class Layer:
    """One hazard, ready to be written."""

    hazard: str
    dataset_id: str
    features: list[dict]
    metadata: dict
    quarantine: list[dict] = field(default_factory=list)
    verify: Callable[[bytes], None] | None = None

    @property
    def path(self) -> str:
        return f"{OUTPUT_DIR}/{self.hazard}.geojson"


# --- input ---------------------------------------------------------------------------------


def decode_member_name(info: zipfile.ZipInfo) -> str:
    """Names without the UTF-8 flag arrive as CP437. They are UTF-8 or CP932 in practice."""
    if info.flag_bits & 0x800:
        return info.filename
    try:
        raw = info.filename.encode("cp437")
    except UnicodeError:
        return info.filename
    for encoding in ("utf-8", "cp932"):
        try:
            return raw.decode(encoding)
        except UnicodeError:
            continue
    return info.filename


def find_member(bundle: zipfile.ZipFile, basename: str) -> tuple[zipfile.ZipInfo, str]:
    matches = []
    for info in bundle.infolist():
        name = decode_member_name(info).replace("\\", "/")
        if name.rsplit("/", 1)[-1] == basename:
            matches.append((info, name))
    if len(matches) != 1:
        raise PipelineError(f"expected exactly one {basename}, found {len(matches)}")
    return matches[0]


def read_exact(stream: io.BufferedIOBase, size: int, what: str) -> bytes:
    data = stream.read(size)
    if len(data) != size:
        raise PipelineError(f"{what} ends early")
    return data


# --- storm surge: shapefile ------------------------------------------------------------------


@dataclass
class SurgeCells:
    """Positive cells clipped to the work bounds, as (record, rank, west, south, east, north)."""

    member: str
    cells: list[tuple[int, int, int, int, int, int]] = field(default_factory=list)
    rank_counts: Counter = field(default_factory=Counter)
    nodata: int = 0
    below_minimum: int = 0
    touching_only: int = 0
    max_displacement: float = 0.0

    def units(self, value: float) -> int:
        result = round(value * UNITS_PER_DEGREE)
        self.max_displacement = max(
            self.max_displacement, abs(value - result / UNITS_PER_DEGREE)
        )
        return result


def classify_depth(value: Decimal) -> int | None:
    """Rank 1-7, 0 for a depth below the legend, None for no data. Decimal keeps limits exact."""
    if value == SURGE_NODATA:
        return None
    if not value.is_finite() or value < 0:
        raise PipelineError(f"unexpected storm surge depth {value}")
    return bisect_right(SURGE_LIMITS, value)


def bounds_in_units(bounds: tuple) -> tuple[int, int, int, int]:
    result = []
    for value in bounds:
        scaled = Decimal(str(value)) * UNITS_PER_DEGREE
        if scaled != int(scaled):
            raise PipelineError(f"work bound {value} has more than 8 decimals")
        result.append(int(scaled))
    return tuple(result)


def read_shp_header(stream: io.BufferedIOBase, member_size: int) -> None:
    header = read_exact(stream, 100, "shp header")
    code, words = struct.unpack(">i", header[:4])[0], struct.unpack(">i", header[24:28])[0]
    version, shape_type = struct.unpack("<2i", header[28:36])
    if (code, version, shape_type) != (9994, 1000, SHP_POLYGON):
        raise PipelineError(f"unexpected shp header {(code, version, shape_type)}")
    if words * 2 != member_size:
        raise PipelineError(f"shp declares {words * 2} bytes, found {member_size}")


def read_dbf_header(stream: io.BufferedIOBase, expected_records: int) -> tuple[int, slice]:
    """Return the record length and where the depth text is inside a record."""
    head = read_exact(stream, 32, "dbf header")
    records = struct.unpack("<I", head[4:8])[0]
    header_length, record_length = struct.unpack("<2H", head[8:12])
    if records != expected_records:
        raise PipelineError(f"expected {expected_records} dbf records, found {records}")
    if header_length < 65:
        raise PipelineError(f"dbf header is too short: {header_length}")
    descriptors = read_exact(stream, header_length - 32, "dbf header")
    offset, found = 1, []
    for position in range(0, len(descriptors) - 31, 32):
        item = descriptors[position : position + 32]
        if item[0] == 0x0D:
            break
        name, width = item[:11].split(b"\0")[0], item[16]
        if name == SURGE_FIELD[0]:
            if (name, item[11:12], width, item[17]) != SURGE_FIELD:
                raise PipelineError(f"unexpected definition of {name!r} in the dbf")
            found.append(slice(offset, offset + width))
        offset += width
    if len(found) != 1 or offset != record_length:
        raise PipelineError("unexpected dbf fields")
    return record_length, found[0]


def parse_rectangle(content: bytes, result: SurgeCells, where: str) -> tuple[int, int, int, int]:
    """Accept one closed, axis-aligned, single-ring rectangle and nothing else."""
    if len(content) != SHP_RECTANGLE.size:
        raise PipelineError(f"{where}: not a single-ring rectangle")
    values = SHP_RECTANGLE.unpack(content)
    parts, points, first = values[5:8]
    west, south, east, north = (result.units(v) for v in values[1:5])
    ring = [(result.units(x), result.units(y)) for x, y in zip(values[8::2], values[9::2])]
    corners = {(west, south), (east, south), (east, north), (west, north)}
    if (
        (parts, points, first) != (1, 5, 0)
        or not (west < east and south < north)
        or ring[0] != ring[4]
        or set(ring) != corners
        or any((a[0] == b[0]) == (a[1] == b[1]) for a, b in zip(ring, ring[1:]))
    ):
        raise PipelineError(f"{where}: not an axis-aligned rectangle")
    return west, south, east, north


def read_surge_cells(archive: Path, pins: Pins) -> SurgeCells:
    """Stream the shp and dbf side by side. Record boxes outside the bounds are skipped."""
    if not archive.is_file():
        raise PipelineError(f"archive not found: {archive}")
    actual = build_gis.sha256_file(archive)
    if actual != pins.surge_sha256:
        raise PipelineError(f"SHA-256 mismatch for {archive.name}: {actual}")
    try:
        with zipfile.ZipFile(archive) as bundle:
            prj_info, _ = find_member(bundle, f"{SURGE_STEM}.prj")
            prj = bundle.read(prj_info).decode("ascii", "replace").strip()
            if not prj.startswith("GEOGCS") or not re.search(r"JGD[_ ]?2000", prj):
                raise PipelineError(f"the prj must be geographic JGD2000, found {prj[:80]!r}")
            shp_info, member = find_member(bundle, f"{SURGE_STEM}.shp")
            dbf_info, _ = find_member(bundle, f"{SURGE_STEM}.dbf")
            with bundle.open(shp_info) as raw_shp, bundle.open(dbf_info) as raw_dbf:
                shp = io.BufferedReader(raw_shp, 1024 * 1024)
                dbf = io.BufferedReader(raw_dbf, 1024 * 1024)
                read_shp_header(shp, shp_info.file_size)
                return read_surge_records(shp, dbf, SurgeCells(member), pins)
    except zipfile.BadZipFile as error:
        raise PipelineError(f"unreadable archive {archive.name}: {error}") from error


def read_surge_records(
    shp: io.BufferedIOBase, dbf: io.BufferedIOBase, result: SurgeCells, pins: Pins
) -> SurgeCells:
    record_length, depth_slice = read_dbf_header(dbf, pins.surge_records)
    limits = bounds_in_units(pins.bounds)
    for index in range(pins.surge_records):
        where = f"storm surge record {index}"
        number, words = SHP_RECORD_HEADER.unpack(read_exact(shp, 8, "shp"))
        if number != index + 1 or not SHP_RECORD_BOX.size <= words * 2 <= MAX_RECORD_WORDS * 2:
            raise PipelineError(f"{where}: unexpected record header {(number, words)}")
        content = read_exact(shp, words * 2, "shp")
        row = read_exact(dbf, record_length, "dbf")
        shape_type, *box = SHP_RECORD_BOX.unpack_from(content)
        if shape_type != SHP_POLYGON:
            raise PipelineError(f"{where}: unexpected shape type {shape_type}")
        if row[:1] != b" ":
            raise PipelineError(f"{where}: the dbf row is marked as deleted")
        if not build_gis.bboxes_overlap(box, pins.bounds):
            continue

        try:
            rank = classify_depth(Decimal(row[depth_slice].decode("ascii").strip()))
        except (InvalidOperation, UnicodeDecodeError) as error:
            raise PipelineError(f"{where}: unreadable depth {row[depth_slice]!r}") from error
        west, south, east, north = parse_rectangle(content, result, where)
        if rank is None:
            result.nodata += 1
            continue
        if rank == 0:
            result.below_minimum += 1
            continue
        result.rank_counts[rank] += 1
        west, south = max(west, limits[0]), max(south, limits[1])
        east, north = min(east, limits[2]), min(north, limits[3])
        if west >= east or south >= north:
            result.touching_only += 1
            continue
        result.cells.append((index, rank, west, south, east, north))

    # Reading to the end also makes zipfile compare the CRC.
    if shp.read(1) != b"" or dbf.read(2) not in (b"", b"\x1a"):
        raise PipelineError("the storm surge files hold more data than declared")
    if dict(result.rank_counts) != pins.surge_rank_counts:
        raise PipelineError(f"unexpected storm surge rank counts: {dict(result.rank_counts)}")
    return result


# --- storm surge: exact merge ------------------------------------------------------------------


@dataclass
class Grid:
    """Every distinct edge position, and the rank of each field between them (0 = no cell)."""

    xs: list[int]
    ys: list[int]
    ranks: object  # numpy array [row, column]


def build_grid(cells: list[tuple]) -> Grid:
    xs = sorted({x for cell in cells for x in (cell[2], cell[4])})
    ys = sorted({y for cell in cells for y in (cell[3], cell[5])})
    for lines in (xs, ys):
        for a, b in zip(lines, lines[1:]):
            if b - a < MIN_LINE_SPACING_UNITS:
                raise PipelineError(f"storm surge grid lines almost coincide: {a} and {b}")
    column = {x: i for i, x in enumerate(xs)}
    row = {y: j for j, y in enumerate(ys)}
    ranks = np.zeros((max(0, len(ys) - 1), max(0, len(xs) - 1)), dtype=np.uint8)
    for index, rank, west, south, east, north in cells:
        block = ranks[row[south] : row[north], column[west] : column[east]]
        if block.any():
            raise PipelineError(f"storm surge record {index} overlaps another cell")
        block[...] = rank
    return Grid(xs, ys, ranks)


def grid_runs(mask) -> list[tuple[int, int, int, int]]:
    """Cover the mask with (column0, column1, row0, row1): row runs, then equal runs stacked."""
    runs, open_runs = [], {}
    for j, line in enumerate(mask):
        steps = np.diff(np.concatenate(([0], line.astype(np.int8), [0])))
        current = set(
            zip(np.flatnonzero(steps == 1).tolist(), np.flatnonzero(steps == -1).tolist())
        )
        for run in [run for run in open_runs if run not in current]:
            runs.append((*run, open_runs.pop(run), j))
        for run in current:
            open_runs.setdefault(run, j)
    runs.extend((*run, start, len(mask)) for run, start in open_runs.items())
    return sorted(runs)


def signed_area2(points: list[tuple]) -> float:
    """Twice the signed area of an open ring. Exact for integers."""
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(points, points[1:] + points[:1]))


def canonical_ring(points: list[tuple[int, int]], counter_clockwise: bool) -> list[tuple[int, int]]:
    """Drop points in the middle of a straight edge, then fix direction and start. Lossless."""
    ring = points[:-1]
    corners = [
        b
        for a, b, c in zip(ring[-1:] + ring[:-1], ring, ring[1:] + ring[:1])
        if not (a[0] == b[0] == c[0] or a[1] == b[1] == c[1])
    ]
    if (signed_area2(corners) > 0) != counter_clockwise:
        corners.reverse()
    start = corners.index(min(corners))
    corners = corners[start:] + corners[:start]
    return corners + corners[:1]


def dissolve(grid: Grid, rank: int) -> list[list[list[tuple[int, int]]]]:
    """Merge all cells of one rank. Returns polygons as rings of integer positions."""
    runs = np.array(grid_runs(grid.ranks == rank))
    # Small integers are exact in double precision, and so are the edges GEOS returns.
    xs = np.array([x - grid.xs[0] for x in grid.xs], dtype=np.float64)
    ys = np.array([y - grid.ys[0] for y in grid.ys], dtype=np.float64)
    boxes = shapely.box(xs[runs[:, 0]], ys[runs[:, 2]], xs[runs[:, 1]], ys[runs[:, 3]])
    union = shapely.union_all(boxes)
    if union.geom_type not in ("Polygon", "MultiPolygon") or not union.is_valid:
        raise PipelineError(f"the storm surge union of rank {rank} is not a valid polygon")

    def positions(ring) -> list[tuple[int, int]]:
        points = []
        for x, y in ring.coords:
            if not (x.is_integer() and y.is_integer()):
                raise PipelineError(f"the storm surge union of rank {rank} moved a vertex")
            points.append((int(x) + grid.xs[0], int(y) + grid.ys[0]))
        return points

    return sorted(
        [canonical_ring(positions(part.exterior), True)]
        + sorted(canonical_ring(positions(hole), False) for hole in part.interiors)
        for part in shapely.get_parts(union)
    )


def polygons_area2(polygons: list) -> int:
    return sum(
        abs(signed_area2(rings[0][:-1])) - sum(abs(signed_area2(hole[:-1])) for hole in rings[1:])
        for rings in polygons
    )


def verify_surge_output(content: bytes, grid: Grid) -> None:
    """Read the written GeoJSON back and require the same rank in every grid field.

    Filling by edge parity does not use GEOS, so it is independent of the merge.
    """
    column = {x / UNITS_PER_DEGREE: i for i, x in enumerate(grid.xs)}
    row = {y / UNITS_PER_DEGREE: j for j, y in enumerate(grid.ys)}
    seen = np.zeros_like(grid.ranks)
    for feature in json.loads(content)["features"]:
        rank = feature["properties"]["rank"]
        parity = np.zeros((len(grid.ys) - 1, len(grid.xs)), dtype=bool)
        for ring in build_gis.rings_of(feature["geometry"]):
            try:
                points = [(column[x], row[y]) for x, y in ring]
            except KeyError as error:
                raise PipelineError(f"storm surge output has an unknown position {error}") from error
            for (i0, j0), (i1, j1) in zip(points, points[1:]):
                if i0 == i1:
                    parity[min(j0, j1) : max(j0, j1), i0] ^= True
                elif j0 != j1:
                    raise PipelineError("storm surge output has a slanted edge")
        filled = np.logical_xor.accumulate(parity, axis=1)
        if filled[:, -1].any() or seen[filled[:, :-1]].any():
            raise PipelineError(f"storm surge output of rank {rank} is open or overlaps")
        seen[filled[:, :-1]] = rank
    if not np.array_equal(seen, grid.ranks):
        raise PipelineError("storm surge output differs from the source cells")


def build_surge(archive: Path, pins: Pins) -> Layer:
    source = read_surge_cells(archive, pins)
    grid = build_grid(source.cells)
    records: dict[int, list[int]] = {}
    areas: Counter = Counter()
    for index, rank, west, south, east, north in source.cells:
        records.setdefault(rank, []).append(index)
        areas[rank] += (east - west) * (north - south)

    features, area_check, polygon_count = [], [], 0
    for rank in sorted(records):
        polygons = dissolve(grid, rank)
        area2 = polygons_area2(polygons)
        if area2 != 2 * areas[rank]:
            raise PipelineError(
                f"storm surge rank {rank}: area {area2} after the merge, {2 * areas[rank]} before"
            )
        polygon_count += len(polygons)
        area_check.append(
            {"rank": rank, "sourceArea": areas[rank], "dissolvedArea": area2 // 2}
        )
        features.append(
            {
                "type": "Feature",
                "id": f"{SURGE_DATASET_ID}:rank-{rank}",
                "properties": {
                    "rank": rank,
                    "sourceRecordCount": len(records[rank]),
                    "sourceRecordsSha256": build_gis.sha256_bytes(
                        "\n".join(map(str, records[rank])).encode()
                    ),
                },
                "geometry": {
                    "type": "MultiPolygon",
                    "coordinates": [
                        [
                            [[x / UNITS_PER_DEGREE, y / UNITS_PER_DEGREE] for x, y in ring]
                            for ring in rings
                        ]
                        for rings in polygons
                    ],
                },
            }
        )

    counts = {
        "sourceRecords": pins.surge_records,
        "bboxRecords": sum(source.rank_counts.values()) + source.nodata + source.below_minimum,
        "bboxPositive": sum(source.rank_counts.values()),
        "bboxPositiveByRank": by_key(source.rank_counts),
        "bboxNodata": source.nodata,
        "bboxBelowMinimum": source.below_minimum,
        "bboxInvalid": 0,
        "withoutAreaInBounds": source.touching_only,
        "recordsInOutput": len(source.cells),
        "dissolvedFeatures": len(features),
        "dissolvedPolygons": polygon_count,
    }
    metadata = {
        **surge_metadata(pins, source.member),
        "counts": counts,
        "mergeCheck": {
            "areaUnit": "1e-16 square degrees, clipped to workBounds",
            "areas": area_check,
            "gridRoundTrip": "identical",
            "maxVertexDisplacementDeg": float(f"{source.max_displacement:.3g}"),
        },
    }
    return Layer(
        "storm-surge",
        SURGE_DATASET_ID,
        features,
        metadata,
        verify=lambda content: verify_surge_output(content, grid),
    )


# --- tsunami and landslide ---------------------------------------------------------------------


def select_records(
    data: dict, expected_records: int, bounds: tuple, read_properties: Callable[[dict, str], dict]
) -> list[tuple[int, dict, dict]]:
    """Check every record and return those whose bounding box meets the work bounds."""
    if len(data["features"]) != expected_records:
        raise PipelineError(f"expected {expected_records} records, found {len(data['features'])}")
    selected = []
    for index, source in enumerate(data["features"]):
        where = f"record {index}"
        if not isinstance(source, dict) or not isinstance(source.get("properties"), dict):
            raise PipelineError(f"{where}: properties are missing")
        properties = read_properties(source["properties"], where)
        geometry = build_gis.parse_geometry(source.get("geometry"), where)
        if build_gis.bboxes_overlap(build_gis.bbox_of(geometry), bounds):
            selected.append((index, properties, geometry))
    return selected


def clipped_ring_area(ring: list, bounds: tuple) -> float:
    """Area of a ring inside the bounds by Sutherland-Hodgman, without GEOS.

    For a concave ring the result can contain edges that run back and forth along the bounds.
    They enclose nothing, so the area stays correct.
    """
    west, south, east, north = bounds
    points = [(x - west, y - south) for x, y in ring[:-1]]
    for axis, limit, side in ((0, 0.0, 1), (0, east - west, -1), (1, 0.0, 1), (1, north - south, -1)):
        kept = []
        for a, b in zip(points[-1:] + points[:-1], points):
            a_inside, b_inside = (a[axis] - limit) * side >= 0, (b[axis] - limit) * side >= 0
            if a_inside != b_inside:
                t = (limit - a[axis]) / (b[axis] - a[axis])
                other = a[1 - axis] + t * (b[1 - axis] - a[1 - axis])
                kept.append((limit, other) if axis == 0 else (other, limit))
            if b_inside:
                kept.append(b)
        points = kept
    return abs(signed_area2(points)) / 2 if points else 0.0


def clip_polygon(polygon, geometry: dict, bounds: tuple, where: str) -> dict | None:
    """Cut a valid polygon at the bounds. None if only its edge or its box meets them."""
    result = shapely.intersection(polygon, shapely.box(*bounds))
    parts = [
        orient(part, 1.0)
        for part in shapely.get_parts(shapely.get_parts(result))
        if part.geom_type == "Polygon" and not part.is_empty
    ]
    expected = sum(
        clipped_ring_area(rings[0], bounds)
        - sum(clipped_ring_area(hole, bounds) for hole in rings[1:])
        for rings in build_gis.polygons_of(geometry)
    )
    if abs(sum(part.area for part in parts) - expected) > CLIP_AREA_TOLERANCE_DEG2:
        raise PipelineError(f"{where}: the two clip implementations disagree")
    if not parts:
        return None
    clipped = parts[0] if len(parts) == 1 else MultiPolygon(parts)
    west, south, east, north = clipped.bounds
    if not clipped.is_valid or max(
        bounds[0] - west, bounds[1] - south, east - bounds[2], north - bounds[3]
    ) > CLIP_EDGE_TOLERANCE_DEG:
        raise PipelineError(f"{where}: the clip result is invalid or leaves the work bounds")
    coordinates = [
        [[list(p) for p in ring.coords] for ring in (part.exterior, *part.interiors)]
        for part in parts
    ]
    if len(parts) == 1:
        return {"type": "Polygon", "coordinates": coordinates[0]}
    return {"type": "MultiPolygon", "coordinates": coordinates}


@dataclass
class Drawn:
    features: list[dict] = field(default_factory=list)
    quarantine: list[dict] = field(default_factory=list)
    clipped: int = 0
    without_area: int = 0


def draw_records(selected: list[tuple[int, dict, dict]], stem: str, bounds: tuple) -> Drawn:
    """Copy, clip or quarantine each selected record. Invalid geometry is never repaired."""
    drawn = Drawn()
    for index, properties, geometry in selected:
        identifier = f"{stem}:{index:05d}"
        polygon = shape(geometry)
        west, south, east, north = build_gis.bbox_of(geometry)
        if not polygon.is_valid:
            box = [[west, south], [east, south], [east, north], [west, north], [west, south]]
            # Other property names, so that a depth style cannot colour a quarantine box.
            source = {f"source{key.capitalize()}": value for key, value in properties.items()}
            reason = shapely.is_valid_reason(polygon).split("[")[0].strip()
            drawn.quarantine.append(
                {
                    "type": "Feature",
                    "id": identifier,
                    "properties": {"status": "quarantined", "reason": reason, **source},
                    "geometry": {"type": "Polygon", "coordinates": [box]},
                }
            )
            continue
        inside = (
            bounds[0] <= west and bounds[1] <= south and east <= bounds[2] and north <= bounds[3]
        )
        result = geometry if inside else clip_polygon(polygon, geometry, bounds, identifier)
        if result is None:
            drawn.without_area += 1
            continue
        drawn.clipped += not inside
        drawn.features.append(
            {
                "type": "Feature",
                "id": identifier,
                "properties": {**properties, "clipped": not inside},
                "geometry": result,
            }
        )
    return drawn


def count_rank_overlaps(features: list[dict]) -> int:
    """Pairs of polygons with different ranks that share an area. Reported, never resolved."""
    if len(features) < 2:
        return 0
    shapes = np.array([shape(feature["geometry"]) for feature in features], dtype=object)
    ranks = np.array([feature["properties"]["rank"] for feature in features])
    left, right = shapely.STRtree(shapes).query(shapes, predicate="intersects")
    pairs = (left < right) & (ranks[left] != ranks[right])
    areas = shapely.area(shapely.intersection(shapes[left[pairs]], shapes[right[pairs]]))
    return int((areas > OVERLAP_TOLERANCE_DEG2).sum())


def record_counts(expected_records: int, selected: list, drawn: Drawn, key: str) -> dict:
    return {
        "sourceRecords": expected_records,
        "bboxRecords": len(selected),
        f"bboxBy{key.capitalize()}": by_key(Counter(item[1][key] for item in selected)),
        "bboxValid": len(selected) - len(drawn.quarantine),
        "bboxInvalid": len(drawn.quarantine),
        "withoutAreaInBounds": drawn.without_area,
        "recordsInOutput": len(drawn.features),
        f"outputBy{key.capitalize()}": by_key(
            Counter(feature["properties"][key] for feature in drawn.features)
        ),
        "clippedInOutput": drawn.clipped,
        "dissolvedFeatures": None,
    }


def read_tsunami_properties(properties: dict, where: str) -> dict:
    label = properties.get("A40_003")
    if not isinstance(label, str) or label not in TSUNAMI_RANKS:
        raise PipelineError(f"{where}: unknown tsunami class {ascii(label)}")
    return {"rank": TSUNAMI_RANKS[label]}


def build_tsunami(archive: Path, pins: Pins) -> Layer:
    data, member = build_gis.read_geojson_member(archive, pins.tsunami_sha256, TSUNAMI_MEMBER)
    selected = select_records(data, pins.tsunami_records, pins.bounds, read_tsunami_properties)
    if len(selected) != pins.tsunami_bbox_records:
        raise PipelineError(f"unexpected tsunami records in the work bounds: {len(selected)}")
    # Deeper ranks come later, so they are painted on top wherever source polygons overlap.
    selected.sort(key=lambda item: (item[1]["rank"], item[0]))
    drawn = draw_records(selected, Path(TSUNAMI_MEMBER).stem, pins.bounds)
    if len(drawn.quarantine) != pins.tsunami_bbox_invalid:
        raise PipelineError(f"unexpected invalid tsunami polygons: {len(drawn.quarantine)}")
    counts = record_counts(pins.tsunami_records, selected, drawn, "rank")
    counts["overlappingPairsOfDifferentRank"] = count_rank_overlaps(drawn.features)
    return Layer(
        "tsunami",
        TSUNAMI_DATASET_ID,
        drawn.features,
        {**tsunami_metadata(pins, member), "counts": counts},
        quarantine=drawn.quarantine,
    )


def read_code(properties: dict, name: str, allowed: Iterable[int], where: str) -> int:
    value = properties.get(name)
    for code in allowed:
        if not isinstance(value, bool) and (value == code or value == str(code)):
            return code
    raise PipelineError(f"{where}: unknown {name} {value!r}")


def read_landslide_properties(properties: dict, where: str) -> dict:
    return {
        "category": read_code(
            properties, "A33_002", (*LANDSLIDE_CATEGORIES, *LANDSLIDE_PRE_DESIGNATION), where
        ),
        "phenomenon": read_code(properties, "A33_001", LANDSLIDE_PHENOMENA, where),
    }


def build_landslide(archive: Path, pins: Pins) -> Layer:
    data, member = build_gis.read_geojson_member(archive, pins.landslide_sha256, LANDSLIDE_MEMBER)
    selected = select_records(data, pins.landslide_records, pins.bounds, read_landslide_properties)
    categories = Counter(item[1]["category"] for item in selected)
    if dict(categories) != pins.landslide_category_counts or not set(categories) <= set(
        LANDSLIDE_CATEGORIES
    ):
        raise PipelineError(f"unexpected landslide categories: {dict(categories)}")
    # Special warning zones lie inside warning zones, so they have to be painted later.
    selected.sort(key=lambda item: (item[1]["category"], item[0]))
    drawn = draw_records(selected, Path(LANDSLIDE_MEMBER).stem, pins.bounds)
    if drawn.quarantine:
        raise PipelineError(f"unexpected invalid landslide polygons: {len(drawn.quarantine)}")
    counts = record_counts(pins.landslide_records, selected, drawn, "category")
    counts["bboxByPhenomenon"] = by_key(Counter(item[1]["phenomenon"] for item in selected))
    return Layer(
        "landslide",
        LANDSLIDE_DATASET_ID,
        drawn.features,
        {**landslide_metadata(pins, member), "counts": counts},
    )


# --- provenance ----------------------------------------------------------------------------------


def by_key(counter: Counter) -> dict[str, int]:
    return {str(key): counter[key] for key in sorted(counter)}


def surge_metadata(pins: Pins, member: str) -> dict:
    page = (
        "https://catalog.opendata.pref.kanagawa.jp/dataset/36a1b06b87a386958396c4e6b0083528"
        "/resource/232d6c25-60c9-4343-ba0b-d024b53a595f"
    )
    legend = []
    for rank, low in enumerate(SURGE_THRESHOLDS, start=1):
        high = SURGE_THRESHOLDS[rank] if rank < len(SURGE_THRESHOLDS) else None
        legend.append(
            {
                "rank": rank,
                "label": f"{low}m以上" + (f"{high}m未満" if high else ""),
                "minM": float(low),
                "maxM": float(high) if high else None,
            }
        )
    return {
        "title": "高潮浸水想定区域図（浸水深） 東京湾沿岸",
        "publisher": "神奈川県",
        "version": "2024年2月",
        "dataAsOf": "2024-02",
        "retrievedAt": RETRIEVED_AT,
        "scenario": "想定最大規模（最大浸水深の包絡）",
        "sourceUrl": page,
        "downloadUrl": None,
        "relatedUrls": ["https://www.pref.kanagawa.jp/documents/48289/shinsuishin2024_8.pdf"],
        "sourceArchive": SURGE_ARCHIVE,
        "sourceSha256": pins.surge_sha256,
        "sourceMember": member,
        "sourceCrs": "JGD2000（地理座標）",
        "crsAlignment": "approximate",
        "crsNote": "JGD2000の経緯度を変換せず、JGD2011の地図に概略で重ねる。差は測定も補正もしていない。",
        "licenseName": "CC BY",
        "licenseUrl": None,
        "termsUrl": page,
        "attribution": f"「高潮浸水想定区域図（浸水深）」（神奈川県）（{page}）を加工して作成",
        "processingNote": (
            "作業範囲で切り取り、同じ区分で隣り合う格子を結合。直線上の不要な点だけを除き、"
            "輪郭の簡略化、隙間の補完、座標変換はしていない。"
        ),
        "legendProperty": "rank",
        "legend": legend,
        "caveats": [
            "場所ごとの最大の浸水深を重ねた想定で、1回の高潮の姿でも、現在の警報や予測でもない。",
            "データなし（-9999）と0.01m未満は描いていない。色がない場所が安全という意味ではない。",
            "測地系の違いにより位置は概略である。地点ごとの判定には使わない。",
        ],
    }


def tsunami_metadata(pins: Pins, member: str) -> dict:
    page = "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A40-2024.html"
    return {
        "title": "国土数値情報 津波浸水想定データ 神奈川県",
        "publisher": "国土交通省",
        "version": "2020年度（令和2年度）",
        "dataAsOf": None,
        "retrievedAt": RETRIEVED_AT,
        "scenario": "津波防災地域づくり法に基づく津波浸水想定",
        "sourceUrl": page,
        "downloadUrl": "https://nlftp.mlit.go.jp/ksj/gml/data/A40/A40-20/A40-20_14_GML.zip",
        "relatedUrls": [],
        "sourceArchive": TSUNAMI_ARCHIVE,
        "sourceSha256": pins.tsunami_sha256,
        "sourceMember": member,
        "sourceCrs": f"EPSG:{build_gis.SOURCE_EPSG}",
        "crsAlignment": "same_datum",
        "crsNote": None,
        "licenseName": "CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.ja",
        "termsUrl": page,
        "attribution": f"「国土数値情報（津波浸水想定データ）」（国土交通省）（{page}）を加工して作成",
        "processingNote": (
            "作業範囲と外接矩形が重なる地物を抽出し、有効な形だけを範囲で切り取った。"
            "不正な形は修復せず、外接矩形をquarantineに分けた。簡略化、結合、座標変換はしていない。"
        ),
        "legendProperty": "rank",
        "legend": [
            {"rank": rank, "label": label, "minM": low, "maxM": high}
            for rank, (label, low, high) in enumerate(TSUNAMI_CLASSES, start=1)
        ],
        "caveats": [
            "神奈川県の最新である2020年度版だけを使い、過去の版は含めていない。",
            "実際の津波はこの想定よりも大きい場合がある。現在の警報や予測ではない。",
            "元データの形が不正な範囲は深さを示さず、quarantineの枠で示す必要がある。",
            "色がない場所が安全という意味ではない。地点ごとの判定には使わない。",
        ],
    }


def landslide_metadata(pins: Pins, member: str) -> dict:
    page = "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A33-2025.html"
    return {
        "title": "国土数値情報 土砂災害警戒区域データ 神奈川県",
        "publisher": "国土交通省",
        "version": "2025年度（令和7年度）",
        "dataAsOf": "2025-06",
        "retrievedAt": RETRIEVED_AT,
        "scenario": None,
        "sourceUrl": page,
        "downloadUrl": "https://nlftp.mlit.go.jp/ksj/gml/data/A33/A33-25/A33-25_14_GEOJSON.zip",
        "relatedUrls": [
            "https://nlftp.mlit.go.jp/ksj/gml/codelist/A33_permision_R7.xlsx",
            "https://nlftp.mlit.go.jp/ksj/gml/codelist/CodeOfZone_A33.html",
            "https://nlftp.mlit.go.jp/ksj/gml/codelist/CodeOfPhenomenon.html",
        ],
        "sourceArchive": LANDSLIDE_ARCHIVE,
        "sourceSha256": pins.landslide_sha256,
        "sourceMember": member,
        "sourceCrs": f"EPSG:{build_gis.SOURCE_EPSG}",
        "crsAlignment": "same_datum",
        "crsNote": None,
        "licenseName": "CC BY 4.0（一部制限）",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.ja",
        "termsUrl": "https://nlftp.mlit.go.jp/ksj/other/agreement_01.html",
        "attribution": f"「国土数値情報（土砂災害警戒区域データ）」（国土交通省）（{page}）を加工して作成",
        "processingNote": (
            "作業範囲と外接矩形が重なる地物を抽出し、範囲で切り取った。"
            "簡略化、結合、座標変換はしていない。"
        ),
        "legendProperty": "category",
        "legend": [
            {"category": code, "label": label} for code, label in LANDSLIDE_CATEGORIES.items()
        ],
        "phenomena": [
            {"phenomenon": code, "label": label} for code, label in LANDSLIDE_PHENOMENA.items()
        ],
        "caveats": [
            "概略の位置を示す参考図で、区域の境界を示すものでも、法的な図書でもない。",
            "重要事項説明や申請など、根拠を示す必要がある資料には使えない。",
            "現在の指定状況とは異なる場合がある。正確な区域は神奈川県の資料で確認する。",
            "特別警戒区域は、今後指定される場合がある。色がない場所が安全という意味ではない。",
        ],
    }


# --- output --------------------------------------------------------------------------------------


def release_id(pins: Pins) -> str:
    basis = build_gis.encode_json(
        [
            PIPELINE_VERSION,
            pins.surge_sha256,
            pins.tsunami_sha256,
            pins.landslide_sha256,
            list(pins.bounds),
        ]
    )
    return f"extra-{build_gis.sha256_bytes(basis)[:12]}"


def encode_layer(release: str, layer: Layer) -> bytes:
    content = build_gis.encode_collection(
        release,
        layer.dataset_id,
        layer.features,
        hazard=layer.hazard,
        displayOnly=True,
        quarantine={"type": "FeatureCollection", "features": layer.quarantine},
    )
    if len(content) > MAX_OUTPUT_BYTES:
        raise PipelineError(
            f"{layer.path} would be {len(content)} bytes, the limit is {MAX_OUTPUT_BYTES}"
        )
    return content


def build(input_dir: Path, pins: Pins) -> dict[str, bytes]:
    """Return every output file as bytes, the manifest last. Nothing is written here."""
    if shapely is None:
        raise PipelineError(f"Shapely {REQUIRED_SHAPELY} and NumPy are not importable")
    release = release_id(pins)
    outputs, datasets = {}, []
    for build_layer, archive in (
        (build_surge, SURGE_ARCHIVE),
        (build_tsunami, TSUNAMI_ARCHIVE),
        (build_landslide, LANDSLIDE_ARCHIVE),
    ):
        try:
            layer = build_layer(input_dir / archive, pins)
            content = encode_layer(release, layer)
            if layer.verify is not None:
                layer.verify(content)
        except PipelineError as error:
            raise PipelineError(f"{archive}: {error}") from error
        outputs[layer.path] = content
        rings = [r for feature in layer.features for r in build_gis.rings_of(feature["geometry"])]
        datasets.append(
            {
                "hazard": layer.hazard,
                "datasetId": layer.dataset_id,
                **layer.metadata,
                "output": {
                    "path": layer.path,
                    "sha256": build_gis.sha256_bytes(content),
                    "bytes": len(content),
                    "featureCount": len(layer.features),
                    "quarantineCount": len(layer.quarantine),
                    "vertexCount": sum(len(ring) for ring in rings),
                },
            }
        )
    manifest = {
        "schemaVersion": 1,
        "dataRelease": release,
        "workBounds": list(pins.bounds),
        "displayOnly": True,
        "note": "災害ごとに別のファイルと凡例を使う。番号が同じでも、災害が違えば意味が違う。",
        "validator": (
            f"Shapely {shapely.__version__} / GEOS {shapely.geos_version_string}"
            f" / NumPy {np.__version__}"
        ),
        "datasets": datasets,
    }
    outputs[MANIFEST_PATH] = build_gis.encode_json(manifest, pretty=True)
    return outputs


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build the display-only extra hazard layers.")
    parser.add_argument("--input-dir", type=Path, required=True)
    parser.add_argument("--out-root", type=Path, required=True)
    parser.add_argument("--check", action="store_true", help="compare with existing files only")
    args = parser.parse_args(argv)

    try:
        if shapely is None or shapely.__version__ != REQUIRED_SHAPELY:
            found = "none" if shapely is None else shapely.__version__
            raise PipelineError(f"Shapely {REQUIRED_SHAPELY} is required, found {found}")
        archives = [
            args.input_dir / name for name in (SURGE_ARCHIVE, TSUNAMI_ARCHIVE, LANDSLIDE_ARCHIVE)
        ]
        root = build_gis.require_output_root(args.out_root, archives)
        outputs = build(args.input_dir, RELEASE_PINS)
        if args.check:
            stale = [
                path
                for path, content in outputs.items()
                if not (root / path).is_file() or (root / path).read_bytes() != content
            ]
            if stale:
                raise PipelineError("files differ from a fresh build: " + ", ".join(stale))
        else:
            build_gis.write_outputs(root, outputs)
    except PipelineError as error:
        print(f"extra hazard build stopped: {error}", file=sys.stderr)
        return 1

    manifest = json.loads(outputs[MANIFEST_PATH])
    print(f"{'verified' if args.check else 'wrote'} {manifest['dataRelease']}")
    print(f"  {manifest['validator']}")
    for dataset in manifest["datasets"]:
        output = dataset["output"]
        print(
            f"  {output['path']}: {output['featureCount']} features, {output['vertexCount']}"
            f" vertices, {output['quarantineCount']} quarantined, {output['bytes']} bytes"
        )
        print(f"    {json.dumps(dataset['counts'], ensure_ascii=False)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
