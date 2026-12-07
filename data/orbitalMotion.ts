// Approximate sidereal periods in Earth days; not an ephemeris.
export const orbitalDays: Record<string, number> = {
  mercury: 87.969, venus: 224.701, earth: 365.256, mars: 686.98,
  jupiter: 4332.59, saturn: 10759.22, uranus: 30688.5, neptune: 60182,
  moon: 27.322, phobos: .31891, deimos: 1.26244,
  io: 1.76914, europa: 3.55118, ganymede: 7.15455, callisto: 16.689,
  mimas: .94242, enceladus: 1.37022, tethys: 1.8878, dione: 2.73692,
  rhea: 4.51821, titan: 15.9454, iapetus: 79.3215,
  miranda: 1.41348, ariel: 2.52038, umbriel: 4.14418, titania: 8.70587,
  oberon: 13.4632, triton: -5.87685,
};
// Negative values indicate retrograde axial rotation.
export const rotationDays: Record<string, number> = {
  sun: 25.38, mercury: 58.646, venus: -243.025, earth: .99727,
  mars: 1.02596, jupiter: .41354, saturn: .444, uranus: -.71833, neptune: .67125,
};
export function angularRate(periodDays: number) {
  return 2 * Math.PI / periodDays;
}

export const REALTIME_DAYS_PER_SECOND = 1 / 86400;
