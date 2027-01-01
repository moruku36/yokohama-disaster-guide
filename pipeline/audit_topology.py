#!/usr/bin/env python3
"""Reproduce data/audit/flood-topology-audit.json with Shapely. Not needed to build or run the app.

Every original polygon is tested with is_valid, exactly as it appears in the pinned MLIT archive.
Nothing is repaired. The result is evidence that pipeline/build_gis.py pins by SHA-256.

    python3 -m venv ../gis-audit-venv        # Shapely 2.0.7 needs a Python it has a wheel for
    ../gis-audit-venv/bin/pip install shapely==2.0.7
    ../gis-audit-venv/bin/python -I pipeline/audit_topology.py \\
        --flood-zip ../gis-input/A31a-24_14_10_GEOJSON.zip --check data/audit/flood-topology-audit.json

Another Shapely or GEOS version changes the "validator" field, so --check reports a difference.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

# `python3 -I` leaves the script directory out of the import path.
sys.path.insert(0, str(Path(__file__).resolve().parent))

import build_gis  # noqa: E402


def find_invalid(features: list[dict]) -> list[dict]:
    from shapely.geometry import shape
    from shapely.validation import explain_validity

    invalid = []
    for feature in features:
        geometry = shape(feature["geometry"])
        if not geometry.is_valid:
            # "Ring Self-intersection[139.6 35.4]" -> the reason without its coordinate
            reason = explain_validity(geometry).split("[")[0].strip()
            invalid.append({"id": feature["id"], "reason": reason})
    return invalid


def run_audit(flood_zip: Path, pins: build_gis.Pins) -> bytes:
    import shapely

    data, _ = build_gis.read_geojson_member(flood_zip, pins.flood_sha256, build_gis.FLOOD_MEMBER)
    features = build_gis.parse_flood(data, pins)
    return build_gis.encode_json(
        {
            "sourceArchiveSha256": pins.flood_sha256,
            "auditedOriginalLookupSha256": build_gis.audited_lookup_sha256(features),
            "featureCount": len(features),
            "validator": f"Shapely {shapely.__version__} / GEOS {shapely.geos_version_string}",
            "invalid": find_invalid(features),
        },
        pretty=True,
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audit the topology of the pinned flood polygons.")
    parser.add_argument("--flood-zip", type=Path, required=True)
    target = parser.add_mutually_exclusive_group(required=True)
    target.add_argument("--check", type=Path, help="compare with an existing audit file")
    target.add_argument("--out", type=Path, help="write a new audit file")
    args = parser.parse_args(argv)

    try:
        content = run_audit(args.flood_zip, build_gis.RELEASE_PINS)
    except build_gis.PipelineError as error:
        print(f"audit stopped: {error}", file=sys.stderr)
        return 1
    if args.out:
        args.out.write_bytes(content)
    elif args.check.read_bytes() != content:
        print(f"audit differs from {args.check}", file=sys.stderr)
        return 1
    print(f"{'wrote' if args.out else 'verified'} audit {build_gis.sha256_bytes(content)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
