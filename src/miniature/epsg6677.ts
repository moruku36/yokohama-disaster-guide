/**
 * Copied from Small Yokohama (MIT, Copyright (c) 2026 moruku36), `epsg6677.ts` at commit
 * 6e9a9a65b315308448135c542dc5e978ba5ceb38. Only the forward conversion is kept; its constants and
 * formulas are unchanged. Licence text: public/data/miniature/LICENSE.
 *
 * JGD2011 / Japan Plane Rectangular CS IX (EPSG:6677), returned as metres east and north, using the
 * Kawase (2011) / Karney-Kruger series on the GRS80 ellipsoid.
 */
const GRS80_A = 6378137.0;
const GRS80_INV_F = 298.257222101;
const GRS80_F = 1.0 / GRS80_INV_F;
const M0 = 0.9999;

const DEG_TO_RAD = Math.PI / 180.0;

const PHI0_RAD = 36.0 * DEG_TO_RAD;
const LAMBDA0_RAD = (139.0 + 50.0 / 60.0) * DEG_TO_RAD;

const N = GRS80_F / (2.0 - GRS80_F);
const N2 = N * N;
const N3 = N2 * N;
const N4 = N3 * N;
const N5 = N4 * N;

const A0 = 1.0 + N2 / 4.0 + N4 / 64.0;
const A1 = -1.5 * (N - N3 / 8.0 - N5 / 64.0);
const A2 = (15.0 / 16.0) * (N2 - N4 / 4.0);
const A3 = (-35.0 / 48.0) * (N3 - (5.0 / 16.0) * N5);
const A4 = (315.0 / 512.0) * N4;
const A5 = (-693.0 / 1280.0) * N5;

const A_BAR = ((M0 * GRS80_A) / (1.0 + N)) * A0;
const S_PHI0 =
  ((M0 * GRS80_A) / (1.0 + N)) *
  (A0 * PHI0_RAD +
    A1 * Math.sin(2.0 * PHI0_RAD) +
    A2 * Math.sin(4.0 * PHI0_RAD) +
    A3 * Math.sin(6.0 * PHI0_RAD) +
    A4 * Math.sin(8.0 * PHI0_RAD) +
    A5 * Math.sin(10.0 * PHI0_RAD));

const ALPHA = [
  0,
  0.5 * N - (2.0 / 3.0) * N2 + (5.0 / 16.0) * N3 + (41.0 / 180.0) * N4 - (127.0 / 288.0) * N5,
  (13.0 / 48.0) * N2 - (3.0 / 5.0) * N3 + (557.0 / 1440.0) * N4 + (281.0 / 630.0) * N5,
  (61.0 / 240.0) * N3 - (103.0 / 140.0) * N4 + (15061.0 / 26880.0) * N5,
  (49561.0 / 161280.0) * N4 - (179.0 / 168.0) * N5,
  (34729.0 / 80640.0) * N5,
] as const;

const TWO_SQRT_N_OVER_1_PLUS_N = (2.0 * Math.sqrt(N)) / (1.0 + N);

export function wgs84ToEpsg6677(lon: number, lat: number): { easting: number; northing: number } {
  const phi = lat * DEG_TO_RAD;
  const dLambda = lon * DEG_TO_RAD - LAMBDA0_RAD;
  const sinPhi = Math.sin(phi);

  const t = Math.sinh(
    Math.atanh(sinPhi) - TWO_SQRT_N_OVER_1_PLUS_N * Math.atanh(TWO_SQRT_N_OVER_1_PLUS_N * sinPhi),
  );
  const tBar = Math.sqrt(1.0 + t * t);

  const xiPrime = Math.atan2(t, Math.cos(dLambda));
  const etaPrime = Math.atanh(Math.sin(dLambda) / tBar);

  let xi = xiPrime;
  let eta = etaPrime;
  for (let j = 1; j <= 5; j++) {
    const a = ALPHA[j]!;
    const argXi = 2.0 * j * xiPrime;
    const argEta = 2.0 * j * etaPrime;
    xi += a * Math.sin(argXi) * Math.cosh(argEta);
    eta += a * Math.cos(argXi) * Math.sinh(argEta);
  }

  return {
    easting: A_BAR * eta,
    northing: A_BAR * xi - S_PHI0,
  };
}
