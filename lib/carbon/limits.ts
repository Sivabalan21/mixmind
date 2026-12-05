// New York State Buy Clean Concrete GWP limits (mandatory since Jan 1, 2025), kg CO2e per CUBIC YARD.
// Limits are set at 150% of NRMCA Eastern-region averages, so regional average = limit / 1.5.
// Source: NYS OGS Buy Clean Concrete Guidelines (updated July 2025).

export interface LimitTier {
  min_psi: number;
  max_psi: number;
  label: string;
  limit: number;
}

export const NYS_LIMITS: LimitTier[] = [
  { min_psi: 0, max_psi: 2500, label: "0-2500 psi", limit: 275 },
  { min_psi: 2501, max_psi: 3000, label: "2501-3000 psi", limit: 302 },
  { min_psi: 3001, max_psi: 4000, label: "3001-4000 psi", limit: 360 },
  { min_psi: 4001, max_psi: 5000, label: "4001-5000 psi", limit: 434 },
  { min_psi: 5001, max_psi: 6000, label: "5001-6000 psi", limit: 458 },
  { min_psi: 6001, max_psi: 8000, label: "6001-8000 psi", limit: 541 },
];

export function tierFor(strength_psi: number): LimitTier {
  const s = Math.max(0, Math.round(strength_psi));
  return NYS_LIMITS.find((t) => s >= t.min_psi && s <= t.max_psi) ?? NYS_LIMITS[NYS_LIMITS.length - 1];
}
