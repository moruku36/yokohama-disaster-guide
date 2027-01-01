/**
 * Synthetic shapes in open ocean (around 140E 30N). They are not hazard data and describe no
 * real place. Expected values were written from the shapes, before any run of the lookup.
 */
import type { RiskStatus } from "../../src/domain/schema.ts";

type Ring = [number, number][];

function square(west: number, south: number, east: number, north: number): Ring {
  return [
    [west, south],
    [east, south],
    [east, north],
    [west, north],
    [west, south],
  ];
}

export const SYNTHETIC_BOUNDS = [140, 30, 140.1, 30.1] as const;

export const SYNTHETIC_FEATURES = [
  {
    id: "with-hole",
    rank: 2,
    geometry: {
      type: "Polygon",
      coordinates: [
        square(140.02, 30.02, 140.04, 30.04),
        square(140.027, 30.027, 140.033, 30.033),
      ],
    },
  },
  {
    id: "two-parts",
    rank: 3,
    geometry: {
      type: "MultiPolygon",
      coordinates: [
        [square(140.06, 30.02, 140.07, 30.03)],
        [square(140.08, 30.02, 140.09, 30.03)],
      ],
    },
  },
  {
    id: "overlap-inner",
    rank: 1,
    geometry: { type: "Polygon", coordinates: [square(140.02, 30.06, 140.04, 30.08)] },
  },
  {
    id: "overlap-outer",
    rank: 4,
    geometry: { type: "Polygon", coordinates: [square(140.01, 30.05, 140.05, 30.09)] },
  },
];

type Case = {
  name: string;
  lon: number;
  lat: number;
  uncertaintyM: number;
  status: RiskStatus;
  /** Feature ids in source order. */
  ids: string[];
  ranks: number[];
};

// At latitude 30.03, 0.0001 degrees of longitude is about 9.6 m.
export const SYNTHETIC_CASES: Case[] = [
  {
    name: "inside a polygon",
    lon: 140.0235,
    lat: 30.0235,
    uncertaintyM: 0,
    status: "inside",
    ids: ["with-hole"],
    ranks: [2],
  },
  {
    name: "centre of a hole",
    lon: 140.03,
    lat: 30.03,
    uncertaintyM: 0,
    status: "coverage_unknown",
    ids: [],
    ranks: [],
  },
  {
    name: "on the edge of a hole",
    lon: 140.027,
    lat: 30.03,
    uncertaintyM: 0,
    status: "boundary_uncertain",
    ids: ["with-hole"],
    ranks: [],
  },
  {
    name: "on an outer vertex",
    lon: 140.02,
    lat: 30.02,
    uncertaintyM: 0,
    status: "boundary_uncertain",
    ids: ["with-hole"],
    ranks: [],
  },
  {
    name: "on an outer edge",
    lon: 140.02,
    lat: 30.025,
    uncertaintyM: 0,
    status: "boundary_uncertain",
    ids: ["with-hole"],
    ranks: [],
  },
  {
    name: "about 20 m outside",
    lon: 140.01979,
    lat: 30.03,
    uncertaintyM: 0,
    status: "boundary_uncertain",
    ids: ["with-hole"],
    ranks: [],
  },
  {
    name: "about 20 m inside",
    lon: 140.02021,
    lat: 30.025,
    uncertaintyM: 0,
    status: "boundary_uncertain",
    ids: ["with-hole"],
    ranks: [],
  },
  {
    name: "about 50 m outside with an exact position",
    lon: 140.01948,
    lat: 30.03,
    uncertaintyM: 0,
    status: "coverage_unknown",
    ids: [],
    ranks: [],
  },
  {
    name: "about 50 m outside with a 25 m position error",
    lon: 140.01948,
    lat: 30.03,
    uncertaintyM: 25,
    status: "boundary_uncertain",
    ids: ["with-hole"],
    ranks: [],
  },
  {
    name: "second part of a MultiPolygon",
    lon: 140.085,
    lat: 30.025,
    uncertaintyM: 0,
    status: "inside",
    ids: ["two-parts"],
    ranks: [3],
  },
  {
    name: "gap between MultiPolygon parts",
    lon: 140.075,
    lat: 30.025,
    uncertaintyM: 0,
    status: "coverage_unknown",
    ids: [],
    ranks: [],
  },
  {
    name: "two overlapping areas",
    lon: 140.03,
    lat: 30.07,
    uncertaintyM: 0,
    status: "inside",
    ids: ["overlap-inner", "overlap-outer"],
    ranks: [1, 4],
  },
  {
    name: "boundary of one area inside another",
    lon: 140.02,
    lat: 30.07,
    uncertaintyM: 0,
    status: "boundary_uncertain",
    ids: ["overlap-inner"],
    ranks: [],
  },
  {
    name: "inside the work bounds without a polygon",
    lon: 140.07,
    lat: 30.07,
    uncertaintyM: 0,
    status: "coverage_unknown",
    ids: [],
    ranks: [],
  },
  {
    name: "outside the work bounds",
    lon: 140.2,
    lat: 30.05,
    uncertaintyM: 0,
    status: "coverage_unknown",
    ids: [],
    ranks: [],
  },
];
