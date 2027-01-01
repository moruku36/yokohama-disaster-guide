#!/usr/bin/env python3
"""Build the version-pinned GIS files for the Yokohama guide map MVP.

Input : two MLIT archives that were downloaded beforehand and live OUTSIDE the repository.
        data/audit/flood-topology-audit.json   pinned list of invalid source polygons
Output: data/lookup/flood-lookup.json      every source polygon, used by the server lookup
        public/data/flood-render.geojson   valid polygons overlapping the work bounds, display only
        public/data/admin-render.geojson   ward outlines overlapping the work bounds, display only
        data/manifest/release.json         provenance, hashes, demo coordinates

Only the Python standard library is used. No network access. Coordinates are copied from the
source without simplification, clipping, snapping, or datum conversion. Anything unexpected
stops the build; nothing is repaired silently. Polygons that the audit found invalid stay in the
lookup with a `topologyIssue` mark, so the server can refuse to answer near them.

    python3 -I pipeline/build_gis.py --flood-zip A31a.zip --admin-zip N03.zip --out-root .
    python3 -I pipeline/build_gis.py ... --check     # rebuild in memory and compare only
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import sys
import zipfile
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path

PIPELINE_VERSION = "2"
PROJECT_NAME = "yokohama-disaster-guide"

TOPOLOGY_AUDIT_PATH = "data/audit/flood-topology-audit.json"
# The release whose lookup file was audited. Rebuilding that file reproduces the audited hash.
AUDITED_RELEASE = "gis-8188b068ec1d"

LOOKUP_PATH = "data/lookup/flood-lookup.json"
FLOOD_RENDER_PATH = "public/data/flood-render.geojson"
ADMIN_RENDER_PATH = "public/data/admin-render.geojson"
MANIFEST_PATH = "data/manifest/release.json"

FLOOD_DATASET_ID = "mlit-a31a-24-14-1400010001"
ADMIN_DATASET_ID = "mlit-n03-20260101-14"
FLOOD_MEMBER = "A31a-20-24_14_1400010001_10.geojson"
ADMIN_MEMBER = "N03-20260101_14.geojson"
RIVER_CODE = "1400010001"
RIVER_NAME = "帷子川"
MANAGER_NAME = "神奈川県"
CITY_NAME = "横浜市"
SOURCE_EPSG = "6668"
RETRIEVED_AT = "2027-01-01"

# https://nlftp.mlit.go.jp/ksj/gml/codelist/water_depth_code.xlsx  [min, max) in metres
DEPTH_RANKS: dict[int, tuple[float, float | None]] = {
    1: (0, 0.5),
    2: (0.5, 3),
    3: (3, 5),
    4: (5, 10),
    5: (10, 20),
    6: (20, None),
}
RANK_SOURCE_URL = "https://nlftp.mlit.go.jp/ksj/gml/codelist/water_depth_code.xlsx"
RANK_SOURCE_SHA256 = "6d2d0ea50cdf5909b9729d92d18139c4f054e6384c5929f1b74694aef37ba700"

MAX_MEMBER_BYTES = 300 * 1024 * 1024
EARTH_RADIUS_M = 6371008.8
JAPAN_EXTENT = (122.0, 20.0, 154.0, 46.0)

# Demo coordinates keep more distance than the lookup's 30 m margin so that the two
# independent distance implementations cannot disagree because of rounding.
DEMO_GRID_M = 50.0
DEMO_CLEARANCE_M = 45.0
DEMO_CLEARANCE_CAP_M = 100.0
LABEL_GRID_M = 200.0
LABEL_CLEARANCE_M = 150.0
LABEL_CLEARANCE_CAP_M = 500.0


class PipelineError(Exception):
    """The input is not what this pipeline was verified against."""


@dataclass(frozen=True)
class Pins:
    """Values fixed before the build. A mismatch stops the build."""

    flood_sha256: str
    admin_sha256: str
    topology_audit_sha256: str
    flood_feature_count: int
    render_rank_counts: dict[int, int]
    render_excluded_count: int
    bounds: tuple[float, float, float, float]


RELEASE_PINS = Pins(
    flood_sha256="bc693b1d4c738bf4452e8b68847ae1818dc29594588a62f4db78b5fd53f7bc9a",
    admin_sha256="27ab5aa2982fc6fe81e9c0b08ca75d18177e8228527b2e602ce803e681e7e561",
    topology_audit_sha256="5572695fcbc1f63e3b6b6389a318dce7f7c9f8d409fe450ebb9c9cd1d57c35b6",
    flood_feature_count=3458,
    # 918 polygons overlap the bounds; 40 of them (32 of rank 1, 8 of rank 2) are invalid.
    render_rank_counts={1: 555, 2: 241, 3: 76, 4: 6},
    render_excluded_count=40,
    bounds=(139.60, 35.425, 139.675, 35.485),
)


# --- input ---------------------------------------------------------------------------------


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def decode_member_name(info: zipfile.ZipInfo) -> str:
    """zipfile decodes names without the UTF-8 flag as CP437; these archives use CP932."""
    if info.flag_bits & 0x800:
        return info.filename
    try:
        return info.filename.encode("cp437").decode("cp932")
    except UnicodeError:
        return info.filename


def read_geojson_member(archive: Path, expected_sha256: str, basename: str) -> tuple[dict, str]:
    """Return the parsed GeoJSON and its decoded path. Never extracts files to disk."""
    if not archive.is_file():
        raise PipelineError(f"archive not found: {archive}")
    actual = sha256_file(archive)
    if actual != expected_sha256:
        raise PipelineError(f"SHA-256 mismatch for {archive.name}: {actual}")
    try:
        with zipfile.ZipFile(archive) as bundle:
            matches = [i for i in bundle.infolist() if i.filename.endswith(basename)]
            if len(matches) != 1:
                raise PipelineError(f"expected exactly one {basename}, found {len(matches)}")
            info = matches[0]
            if info.file_size > MAX_MEMBER_BYTES:
                raise PipelineError(f"{basename} is unexpectedly large: {info.file_size} bytes")
            raw = bundle.read(info)
    except zipfile.BadZipFile as error:
        raise PipelineError(f"unreadable archive {archive.name}: {error}") from error

    def reject_constant(value: str) -> None:
        raise PipelineError(f"{basename} contains a non-finite number: {value}")

    try:
        data = json.loads(raw.decode("utf-8-sig"), parse_constant=reject_constant)
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise PipelineError(f"{basename} is not valid UTF-8 JSON: {error}") from error

    if not isinstance(data, dict) or data.get("type") != "FeatureCollection":
        raise PipelineError(f"{basename} is not a FeatureCollection")
    if not isinstance(data.get("features"), list) or not data["features"]:
        raise PipelineError(f"{basename} has no features")
    require_crs(data, basename)
    return data, decode_member_name(info)


def require_crs(data: dict, basename: str) -> None:
    """Read the declared CRS. A missing or different CRS is never guessed."""
    crs = data.get("crs")
    name = crs.get("properties", {}).get("name") if isinstance(crs, dict) else None
    if not isinstance(name, str) or not re.search(rf"EPSG:+{SOURCE_EPSG}$", name):
        raise PipelineError(f"{basename} must declare EPSG:{SOURCE_EPSG}, found {name!r}")


# --- geometry ------------------------------------------------------------------------------


def parse_geometry(geometry: object, where: str) -> dict:
    """Validate structure and return {type, coordinates} with the source coordinates unchanged."""
    if not isinstance(geometry, dict):
        raise PipelineError(f"{where}: geometry is missing")
    kind, coordinates = geometry.get("type"), geometry.get("coordinates")
    if kind == "Polygon":
        polygons = [coordinates]
    elif kind == "MultiPolygon" and isinstance(coordinates, list) and coordinates:
        polygons = coordinates
    else:
        raise PipelineError(f"{where}: unsupported geometry {kind!r}")
    for polygon in polygons:
        if not isinstance(polygon, list) or not polygon:
            raise PipelineError(f"{where}: polygon without rings")
        for ring in polygon:
            check_ring(ring, where)
    return {"type": kind, "coordinates": coordinates}


def check_ring(ring: object, where: str) -> None:
    if not isinstance(ring, list) or len(ring) < 4:
        raise PipelineError(f"{where}: ring has fewer than 4 positions")
    west, south, east, north = JAPAN_EXTENT
    for position in ring:
        if (
            not isinstance(position, list)
            or len(position) != 2
            or any(isinstance(v, bool) or not isinstance(v, (int, float)) for v in position)
            or not (west <= position[0] <= east and south <= position[1] <= north)
        ):
            raise PipelineError(f"{where}: invalid position {position!r}")
    if ring[0] != ring[-1]:
        raise PipelineError(f"{where}: ring is not closed")
    if len({tuple(position) for position in ring}) < 3:
        raise PipelineError(f"{where}: ring has fewer than 3 distinct positions")


def polygons_of(geometry: dict) -> list:
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    return geometry["coordinates"]


def rings_of(geometry: dict) -> list:
    return [ring for polygon in polygons_of(geometry) for ring in polygon]


def bbox_of(geometry: dict) -> tuple[float, float, float, float]:
    positions = [p for ring in rings_of(geometry) for p in ring]
    lons = [p[0] for p in positions]
    lats = [p[1] for p in positions]
    return min(lons), min(lats), max(lons), max(lats)


def bboxes_overlap(a: tuple, b: tuple) -> bool:
    return a[0] <= b[2] and a[2] >= b[0] and a[1] <= b[3] and a[3] >= b[1]


def point_in_ring(lon: float, lat: float, ring: list) -> bool:
    inside = False
    previous = ring[-1]
    for current in ring:
        if (current[1] > lat) != (previous[1] > lat):
            crossing = (previous[0] - current[0]) * (lat - current[1]) / (
                previous[1] - current[1]
            ) + current[0]
            if lon < crossing:
                inside = not inside
        previous = current
    return inside


def point_in_geometry(lon: float, lat: float, geometry: dict) -> bool:
    return any(
        point_in_ring(lon, lat, polygon[0])
        and not any(point_in_ring(lon, lat, hole) for hole in polygon[1:])
        for polygon in polygons_of(geometry)
    )


class LocalPlane:
    """Equirectangular metres around the work bounds. Used only to choose demo and label points."""

    def __init__(self, bounds: tuple):
        self.lon0 = (bounds[0] + bounds[2]) / 2
        self.lat0 = (bounds[1] + bounds[3]) / 2
        self.ky = EARTH_RADIUS_M * math.pi / 180
        self.kx = self.ky * math.cos(math.radians(self.lat0))

    def xy(self, lon: float, lat: float) -> tuple[float, float]:
        return (lon - self.lon0) * self.kx, (lat - self.lat0) * self.ky

    def grid(self, bounds: tuple, step_m: float, inset_m: float) -> list[tuple[float, float]]:
        min_x, min_y = self.xy(bounds[0], bounds[1])
        max_x, max_y = self.xy(bounds[2], bounds[3])
        columns = max(0, int((max_x - min_x - 2 * inset_m) // step_m) + 1)
        rows = max(0, int((max_y - min_y - 2 * inset_m) // step_m) + 1)
        return [
            (
                round(self.lon0 + (min_x + inset_m + c * step_m) / self.kx, 6),
                round(self.lat0 + (min_y + inset_m + r * step_m) / self.ky, 6),
            )
            for r in range(rows)
            for c in range(columns)
        ]


class SegmentIndex:
    """Distance to the nearest ring segment, capped at the cell size."""

    def __init__(self, cell_m: float):
        self.cell_m = cell_m
        self.cells: dict[tuple[int, int], list] = defaultdict(list)

    def add_geometry(self, geometry: dict, plane: LocalPlane) -> None:
        for ring in rings_of(geometry):
            points = [plane.xy(p[0], p[1]) for p in ring]
            for (ax, ay), (bx, by) in zip(points, points[1:]):
                for cx in range(self._cell(min(ax, bx)), self._cell(max(ax, bx)) + 1):
                    for cy in range(self._cell(min(ay, by)), self._cell(max(ay, by)) + 1):
                        self.cells[(cx, cy)].append((ax, ay, bx, by))

    def clearance(self, x: float, y: float) -> float:
        best = self.cell_m
        cell_x, cell_y = self._cell(x), self._cell(y)
        for cx in range(cell_x - 1, cell_x + 2):
            for cy in range(cell_y - 1, cell_y + 2):
                for ax, ay, bx, by in self.cells.get((cx, cy), ()):
                    dx, dy = bx - ax, by - ay
                    length2 = dx * dx + dy * dy
                    t = ((x - ax) * dx + (y - ay) * dy) / length2 if length2 else 0.0
                    t = min(1.0, max(0.0, t))
                    best = min(best, math.hypot(x - ax - t * dx, y - ay - t * dy))
        return best

    def _cell(self, value: float) -> int:
        return math.floor(value / self.cell_m)


# --- datasets ------------------------------------------------------------------------------


def parse_flood(data: dict, pins: Pins) -> list[dict]:
    if len(data["features"]) != pins.flood_feature_count:
        raise PipelineError(
            f"expected {pins.flood_feature_count} flood features, found {len(data['features'])}"
        )
    features = []
    for index, source in enumerate(data["features"]):
        where = f"flood feature {index}"
        properties = source.get("properties") or {}
        if str(properties.get("A31a_201")) != RIVER_CODE:
            raise PipelineError(f"{where}: unexpected river code {properties.get('A31a_201')!r}")
        if RIVER_NAME not in str(properties.get("A31a_202")):
            raise PipelineError(f"{where}: unexpected river name {properties.get('A31a_202')!r}")
        if MANAGER_NAME not in str(properties.get("A31a_204")):
            raise PipelineError(f"{where}: unexpected manager {properties.get('A31a_204')!r}")
        rank = properties.get("A31a_205")
        if isinstance(rank, bool) or not isinstance(rank, int) or rank not in DEPTH_RANKS:
            raise PipelineError(f"{where}: unknown depth rank {rank!r}")
        features.append(
            {
                "type": "Feature",
                "id": f"{FLOOD_MEMBER.removesuffix('.geojson')}:{index:05d}",
                "properties": {"rank": rank},
                "geometry": parse_geometry(source.get("geometry"), where),
            }
        )
    return features


def audited_lookup_sha256(flood: list[dict]) -> str:
    """Hash of the lookup file as it was when the topology audit ran, before any marks."""
    return sha256_bytes(encode_collection(AUDITED_RELEASE, FLOOD_DATASET_ID, flood))


def read_topology_audit(content: bytes, flood: list[dict], pins: Pins) -> dict:
    """Accept only the pinned audit, and only for exactly the geometry it was made from."""
    actual = sha256_bytes(content)
    if actual != pins.topology_audit_sha256:
        raise PipelineError(f"SHA-256 mismatch for the topology audit: {actual}")
    audit = json.loads(content)
    if audit["sourceArchiveSha256"] != pins.flood_sha256:
        raise PipelineError("the topology audit belongs to another source archive")
    if audit["featureCount"] != len(flood):
        raise PipelineError(f"the topology audit covers {audit['featureCount']} features")
    if audit["auditedOriginalLookupSha256"] != audited_lookup_sha256(flood):
        raise PipelineError("the topology audit was made from different geometry")
    known = {feature["id"] for feature in flood}
    seen = set()
    for entry in audit["invalid"]:
        if entry["id"] not in known:
            raise PipelineError(f"the topology audit names an unknown feature: {entry['id']}")
        if entry["id"] in seen:
            raise PipelineError(f"the topology audit repeats a feature: {entry['id']}")
        if not entry["reason"]:
            raise PipelineError(f"the topology audit gives no reason for {entry['id']}")
        seen.add(entry["id"])
    return audit


def mark_topology(flood: list[dict], audit: dict) -> list[dict]:
    """Attach the audit result to each feature. Geometry and order stay unchanged."""
    reasons = {entry["id"]: entry["reason"] for entry in audit["invalid"]}
    return [
        {
            **feature,
            "properties": {**feature["properties"], "topologyIssue": reasons.get(feature["id"])},
        }
        for feature in flood
    ]


def parse_admin(data: dict, bounds: tuple) -> list[dict]:
    features = []
    for index, source in enumerate(data["features"]):
        properties = source.get("properties") or {}
        if properties.get("N03_004") != CITY_NAME:
            continue
        where = f"admin feature {index}"
        geometry = parse_geometry(source.get("geometry"), where)
        if not bboxes_overlap(bbox_of(geometry), bounds):
            continue
        name, code = properties.get("N03_005"), str(properties.get("N03_007"))
        if not isinstance(name, str) or not name or not re.fullmatch(r"\d{5}", code):
            raise PipelineError(f"{where}: missing ward name or code ({name!r}, {code!r})")
        features.append(
            {
                "type": "Feature",
                "id": f"{ADMIN_MEMBER.removesuffix('.geojson')}:{index:05d}",
                "properties": {"wardCode": code, "wardName": name},
                "geometry": geometry,
            }
        )
    if not features:
        raise PipelineError("no Yokohama ward polygon overlaps the work bounds")
    return features


def find_ward_labels(admin: list[dict], bounds: tuple) -> list[dict]:
    """Place each ward name well inside the visible part of that ward. Display only."""
    plane = LocalPlane(bounds)
    min_x, min_y = plane.xy(bounds[0], bounds[1])
    max_x, max_y = plane.xy(bounds[2], bounds[3])
    wards: dict[str, list[dict]] = defaultdict(list)
    for feature in admin:
        wards[feature["properties"]["wardCode"]].append(feature)

    grid = plane.grid(bounds, LABEL_GRID_M, LABEL_GRID_M)
    labels = []
    for code in sorted(wards):
        index = SegmentIndex(LABEL_CLEARANCE_CAP_M)
        boxes = []
        for feature in wards[code]:
            index.add_geometry(feature["geometry"], plane)
            boxes.append((bbox_of(feature["geometry"]), feature["geometry"]))
        inside = [
            (lon, lat)
            for lon, lat in grid
            if any(
                bboxes_overlap(box, (lon, lat, lon, lat)) and point_in_geometry(lon, lat, geometry)
                for box, geometry in boxes
            )
        ]
        if not inside:
            continue
        mean_x, mean_y = plane.xy(
            sum(p[0] for p in inside) / len(inside), sum(p[1] for p in inside) / len(inside)
        )
        ranked = []
        for lon, lat in inside:
            x, y = plane.xy(lon, lat)
            clearance = min(index.clearance(x, y), x - min_x, max_x - x, y - min_y, max_y - y)
            ranked.append(
                (-round(clearance, 1), round(math.hypot(x - mean_x, y - mean_y), 1), lat, lon)
            )
        best = min(ranked)
        if -best[0] >= LABEL_CLEARANCE_M:
            name = wards[code][0]["properties"]["wardName"]
            labels.append({"wardCode": code, "wardName": name, "lon": best[3], "lat": best[2]})
    return labels


def find_demo_points(flood: list[dict], admin: list[dict], bounds: tuple) -> list[dict]:
    """Derive demo coordinates from the source geometry. They are not named places.

    Every kind except `outside_bounds` is left out when no point qualifies.
    """
    plane = LocalPlane(bounds)
    index = SegmentIndex(DEMO_CLEARANCE_CAP_M)
    boxes = []
    invalid_boxes = []
    for feature in flood:
        box = bbox_of(feature["geometry"])
        if feature["properties"]["topologyIssue"] is not None:
            invalid_boxes.append(box)
        if bboxes_overlap(box, bounds):
            index.add_geometry(feature["geometry"], plane)
            boxes.append((box, feature))

    def near_quarantine(lon: float, lat: float) -> bool:
        reach_x, reach_y = DEMO_CLEARANCE_M / plane.kx, DEMO_CLEARANCE_M / plane.ky
        around = (lon - reach_x, lat - reach_y, lon + reach_x, lat + reach_y)
        return any(bboxes_overlap(box, around) for box in invalid_boxes)

    best_by_rank: dict[int, tuple] = {}
    unmatched = []
    # The inset keeps polygons that do not overlap the bounds farther away than the cap.
    for lon, lat in plane.grid(bounds, DEMO_GRID_M, DEMO_CLEARANCE_CAP_M):
        x, y = plane.xy(lon, lat)
        clearance = index.clearance(x, y)
        if clearance < DEMO_CLEARANCE_M or near_quarantine(lon, lat):
            continue
        containing = [
            feature
            for box, feature in boxes
            if bboxes_overlap(box, (lon, lat, lon, lat))
            and point_in_geometry(lon, lat, feature["geometry"])
        ]
        centre_distance = round(math.hypot(x, y), 1)
        if not containing:
            unmatched.append((centre_distance, lat, lon, clearance))
        elif len(containing) == 1:
            rank = containing[0]["properties"]["rank"]
            candidate = (-round(clearance, 1), centre_distance, lat, lon, containing[0])
            if rank not in best_by_rank or candidate[:4] < best_by_rank[rank][:4]:
                best_by_rank[rank] = candidate

    points: list[dict] = []

    def add(kind: str, lon: float, lat: float, rank: int | None, clearance: float | None) -> None:
        points.append(
            {
                "id": f"demo-{len(points) + 1}",
                "kind": kind,
                "lon": lon,
                "lat": lat,
                "expectedRank": rank,
                "clearanceM": clearance,
            }
        )

    inside = sorted(best_by_rank.items(), key=lambda item: item[1][:4])[:2]
    for rank, (negative_clearance, _, lat, lon, _) in inside:
        add("inside", lon, lat, rank, -negative_clearance)

    quarantined = []
    for west, south, east, north in invalid_boxes:
        lon, lat = round((west + east) / 2, 6), round((south + north) / 2, 6)
        if bboxes_overlap((lon, lat, lon, lat), bounds):
            quarantined.append((round(math.hypot(*plane.xy(lon, lat)), 1), lat, lon))
    if quarantined:
        _, lat, lon = min(quarantined)
        add("quarantined", lon, lat, None, None)

    boundary_sources = [item[1][4] for item in inside] + [feature for _, feature in boxes]
    vertex = next(
        (
            position
            for feature in boundary_sources
            if feature["properties"]["topologyIssue"] is None
            for position in rings_of(feature["geometry"])[0]
            if bboxes_overlap(tuple(position) * 2, bounds) and not near_quarantine(*position)
        ),
        None,
    )
    if vertex is not None:
        add("boundary", vertex[0], vertex[1], None, 0.0)

    for _, lat, lon, clearance in sorted(unmatched):
        if any(point_in_geometry(lon, lat, feature["geometry"]) for feature in admin):
            add("no_polygon", lon, lat, None, round(clearance, 1))
            break

    add("outside_bounds", round(bounds[0] - 0.01, 6), round(plane.lat0, 6), None, None)
    return points


# --- output --------------------------------------------------------------------------------


def encode_json(value: object, *, pretty: bool = False) -> bytes:
    options = {"indent": 2} if pretty else {"separators": (",", ":")}
    return (json.dumps(value, ensure_ascii=False, allow_nan=False, **options) + "\n").encode()


def encode_collection(
    release: str, dataset_id: str, features: list[dict], **extra: object
) -> bytes:
    return encode_json(
        {
            "type": "FeatureCollection",
            "dataRelease": release,
            "datasetId": dataset_id,
            **extra,
            "features": features,
        }
    )


def release_id(pins: Pins) -> str:
    """Identify the release by its inputs, so output files can carry it without a hash cycle."""
    basis = encode_json(
        [
            PIPELINE_VERSION,
            pins.flood_sha256,
            pins.admin_sha256,
            pins.topology_audit_sha256,
            list(pins.bounds),
        ]
    )
    return f"gis-{sha256_bytes(basis)[:12]}"


def build(
    flood_zip: Path, admin_zip: Path, audit_content: bytes, pins: Pins
) -> dict[str, bytes]:
    """Return every output file as bytes. Nothing is written here."""
    flood_data, flood_path = read_geojson_member(flood_zip, pins.flood_sha256, FLOOD_MEMBER)
    admin_data, admin_path = read_geojson_member(admin_zip, pins.admin_sha256, ADMIN_MEMBER)

    source_flood = parse_flood(flood_data, pins)
    audit = read_topology_audit(audit_content, source_flood, pins)
    flood = mark_topology(source_flood, audit)
    in_bounds = [f for f in flood if bboxes_overlap(bbox_of(f["geometry"]), pins.bounds)]
    flood_render = [f for f in in_bounds if f["properties"]["topologyIssue"] is None]
    excluded_count = len(in_bounds) - len(flood_render)
    if excluded_count != pins.render_excluded_count:
        raise PipelineError(f"unexpected invalid polygons in the work bounds: {excluded_count}")
    rank_counts = Counter(f["properties"]["rank"] for f in flood_render)
    if dict(rank_counts) != pins.render_rank_counts:
        raise PipelineError(f"unexpected rank counts in the work bounds: {dict(rank_counts)}")
    admin = parse_admin(admin_data, pins.bounds)

    release = release_id(pins)
    outputs = {
        LOOKUP_PATH: encode_collection(release, FLOOD_DATASET_ID, flood),
        FLOOD_RENDER_PATH: encode_collection(release, FLOOD_DATASET_ID, flood_render),
        ADMIN_RENDER_PATH: encode_collection(
            release, ADMIN_DATASET_ID, admin, labels=find_ward_labels(admin, pins.bounds)
        ),
    }
    counts = {
        LOOKUP_PATH: len(flood),
        FLOOD_RENDER_PATH: len(flood_render),
        ADMIN_RENDER_PATH: len(admin),
    }
    manifest = {
        "schemaVersion": 1,
        "dataRelease": release,
        "workBounds": list(pins.bounds),
        "datasets": [
            flood_dataset(pins, flood_path),
            admin_dataset(pins, admin_path),
        ],
        "depthRanks": {
            "sourceUrl": RANK_SOURCE_URL,
            "sourceSha256": RANK_SOURCE_SHA256,
            "ranks": [
                {"rank": rank, "minM": low, "maxM": high}
                for rank, (low, high) in DEPTH_RANKS.items()
            ],
            "countsInRender": {str(rank): rank_counts[rank] for rank in sorted(rank_counts)},
        },
        "topologyAudit": {
            "path": TOPOLOGY_AUDIT_PATH,
            "sha256": pins.topology_audit_sha256,
            "validator": audit["validator"],
            "auditedOriginalLookupSha256": audit["auditedOriginalLookupSha256"],
            "featureCount": audit["featureCount"],
            "invalidFeatureCount": len(audit["invalid"]),
            "excludedFromRender": excluded_count,
        },
        "demoPoints": find_demo_points(flood, admin, pins.bounds),
        "outputs": [
            {
                "path": path,
                "sha256": sha256_bytes(content),
                "bytes": len(content),
                "featureCount": counts[path],
            }
            for path, content in outputs.items()
        ],
    }
    outputs[MANIFEST_PATH] = encode_json(manifest, pretty=True)
    return outputs


def flood_dataset(pins: Pins, member_path: str) -> dict:
    page = "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31a-2024.html"
    return {
        "datasetId": FLOOD_DATASET_ID,
        "role": "flood",
        "title": "国土数値情報 洪水浸水想定区域（河川単位）データ 帷子川",
        "publisher": "国土交通省",
        "version": "2024年度",
        "dataAsOf": None,
        "retrievedAt": RETRIEVED_AT,
        "sourceUrl": page,
        "downloadUrl": "https://nlftp.mlit.go.jp/ksj/gml/data/A31a/A31a-24/A31a-24_14_10_GEOJSON.zip",
        "sourceSha256": pins.flood_sha256,
        "sourceMember": member_path,
        "sourceCrs": f"EPSG:{SOURCE_EPSG}",
        "scenario": "maximum_assumed",
        "coverageNote": "収録範囲の根拠を確認していないため、区域がない地点は「情報なし」として扱う。",
        "attribution": f"「国土数値情報（洪水浸水想定区域データ）」（国土交通省）（{page}）を加工して作成",
        "processingNote": "頂点の簡略化・切断・座標変換なし。lookupは全地物（形状が不正な地物に印を付加）、renderは作業範囲と外接矩形が重なる地物から形状が不正なものを除外。",
        **license_fields(),
    }


def admin_dataset(pins: Pins, member_path: str) -> dict:
    page = "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html"
    return {
        "datasetId": ADMIN_DATASET_ID,
        "role": "admin",
        "title": "国土数値情報 行政区域データ 神奈川県",
        "publisher": "国土交通省",
        "version": "2026-01-01",
        "dataAsOf": "2026-01-01",
        "retrievedAt": RETRIEVED_AT,
        "sourceUrl": page,
        "downloadUrl": "https://nlftp.mlit.go.jp/ksj/gml/data/N03/N03-2026/N03-20260101_14_GML.zip",
        "sourceSha256": pins.admin_sha256,
        "sourceMember": member_path,
        "sourceCrs": f"EPSG:{SOURCE_EPSG}",
        "scenario": None,
        "coverageNote": "背景表示だけに使う。災害の判定には使わない。",
        "attribution": f"「国土数値情報（行政区域データ）」（国土交通省）（{page}）を加工して作成",
        "processingNote": "横浜市のうち作業範囲と外接矩形が重なる地物を抽出。頂点の簡略化・切断・座標変換なし。",
        **license_fields(),
    }


def license_fields() -> dict:
    return {
        "licenseStatus": "confirmed",
        "licenseName": "CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.ja",
        "termsUrl": "https://nlftp.mlit.go.jp/ksj/other/agreement_01.html",
    }


def require_output_root(root: Path, archives: list[Path]) -> Path:
    resolved = root.resolve()
    try:
        package = json.loads((resolved / "package.json").read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise PipelineError(f"--out-root is not the project root: {resolved}") from error
    if package.get("name") != PROJECT_NAME:
        raise PipelineError(f"--out-root is not {PROJECT_NAME}: {resolved}")
    for archive in archives:
        if archive.resolve().is_relative_to(resolved):
            raise PipelineError(f"keep the raw archive outside the repository: {archive}")
    return resolved


def write_outputs(root: Path, outputs: dict[str, bytes]) -> None:
    """Replace files atomically. The manifest goes last, so a partial run fails its hash check."""
    for relative, content in outputs.items():
        target = root / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        temporary = target.with_name(f".{target.name}.tmp")
        temporary.write_bytes(content)
        os.replace(temporary, target)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build the pinned GIS files for the map MVP.")
    parser.add_argument("--flood-zip", type=Path, required=True)
    parser.add_argument("--admin-zip", type=Path, required=True)
    parser.add_argument("--out-root", type=Path, required=True)
    parser.add_argument("--check", action="store_true", help="compare with existing files only")
    args = parser.parse_args(argv)

    try:
        root = require_output_root(args.out_root, [args.flood_zip, args.admin_zip])
        try:
            audit_content = (root / TOPOLOGY_AUDIT_PATH).read_bytes()
        except OSError as error:
            raise PipelineError(f"cannot read {TOPOLOGY_AUDIT_PATH}: {error}") from error
        outputs = build(args.flood_zip, args.admin_zip, audit_content, RELEASE_PINS)
        if args.check:
            stale = [
                path
                for path, content in outputs.items()
                if not (root / path).is_file() or (root / path).read_bytes() != content
            ]
            if stale:
                raise PipelineError("files differ from a fresh build: " + ", ".join(stale))
        else:
            write_outputs(root, outputs)
    except PipelineError as error:
        print(f"GIS build stopped: {error}", file=sys.stderr)
        return 1

    manifest = json.loads(outputs[MANIFEST_PATH])
    print(f"{'verified' if args.check else 'wrote'} {manifest['dataRelease']}")
    for dataset in manifest["datasets"]:
        print(f"  source {dataset['sourceMember']}")
    for output in manifest["outputs"]:
        print(f"  {output['path']}: {output['featureCount']} features, {output['bytes']} bytes")
    audit = manifest["topologyAudit"]
    print(
        f"  invalid source polygons: {audit['invalidFeatureCount']} of {audit['featureCount']},"
        f" {audit['excludedFromRender']} excluded from the map"
    )
    for point in manifest["demoPoints"]:
        print(f"  {point['id']} {point['kind']} rank={point['expectedRank']}")
    if not any(point["kind"] == "inside" for point in manifest["demoPoints"]):
        print("  note: no unquarantined interior is wide enough for an 'inside' demo point")
    return 0


if __name__ == "__main__":
    sys.exit(main())
