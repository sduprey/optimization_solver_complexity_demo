export interface ForecastParams {
  fluEpidemicIndex: number; // 0..10 (winter flu wave)
  weatherShock: number; // 0..10 (rain/cold spike)
  rosterFatigue: number; // 0..10 (accumulated overtime/late shifts)
  standbyCostEur: number; // cost of 1 reserve driver/day (€180..€400)
  cancellationCostEur: number; // penalty per uncovered driver shift (€600..€2200)
}

export interface ForecastDay {
  dayIndex: number;
  label: string;
  dow: string;
  p10: number;
  p50: number; // median forecast absences (out of 120-driver depot)
  p80: number;
  p95: number;
  naiveReserve: number; // staffed at P50 mean
  optimalReserve: number; // Newsvendor optimal quantile R*
  naiveExpectedCost: number;
  optimalExpectedCost: number;
  naiveExpectedCancels: number;
  optimalExpectedCancels: number;
}

export interface FeatureAttribution {
  name: string;
  impactDrivers: number;
  sharePct: number;
  color: string;
}

export interface AbsenceForecastResult {
  days: ForecastDay[];
  criticalFractile: number; // c_cancel / (c_cancel + c_standby)
  totalNaiveCost: number;
  totalOptimalCost: number;
  totalSavingsEur: number;
  preventedCancellations: number;
  peakP95Absences: number;
  recommendedTramAbsences: number; // scaled 0..3 for DS #1 Tram Rostering handoff!
  featureAttributions: FeatureAttribution[];
  solveTimeMs: number;
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Typical transit absence day-of-week multiplier (Monday & Friday spikes)
const DOW_EFFECT = [1.8, 0.3, 0.1, 0.4, 1.4, 0.9, 0.7];

// Normal inverse CDF (Acklam / rational approximation) for exact Newsvendor critical fractile
function normInv(p: number): number {
  const clamped = Math.max(0.001, Math.min(0.999, p));
  // Beasley-Springer-Moro approximation
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.383577518672690e2, -3.066479806614716e1, 2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0,
    -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0,
    3.754408661907416e0,
  ];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  if (clamped < pLow) {
    const q = Math.sqrt(-2 * Math.log(clamped));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (clamped <= pHigh) {
    const q = clamped - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - clamped));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

function normPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

function normCdf(z: number): number {
  // Abramowitz-Stegun 7.1.26
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.sqrt(2);
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

/**
 * Exact expected shortfall E[max(0, A - R)] for A ~ N(mu, sigma^2):
 * sigma * (phi(z) - z * (1 - Phi(z))), where z = (R - mu) / sigma
 */
function expectedShortfall(R: number, mu: number, sigma: number): number {
  const s = Math.max(0.2, sigma);
  const z = (R - mu) / s;
  return s * (normPdf(z) - z * (1 - normCdf(z)));
}

export function solveAbsenceForecast(params: ForecastParams): AbsenceForecastResult {
  const t0 = performance.now();
  const cS = params.standbyCostEur;
  const cU = params.cancellationCostEur;
  // Newsvendor exact critical fractile: P(A <= R*) = c_cancel / (c_cancel + c_standby)
  const criticalFractile = cU / Math.max(1, cU + cS);

  const days: ForecastDay[] = [];
  let totalNaiveCost = 0;
  let totalOptimalCost = 0;
  let totalNaiveCancels = 0;
  let totalOptCancels = 0;
  let peakP95 = 0;

  const baseRate = 4.2; // baseline daily absences out of 120-driver depot

  for (let d = 0; d < 14; d++) {
    const dowIdx = d % 7;
    // Epidemic wave peaks around days 5-9
    const waveShape = 0.65 + 0.55 * Math.exp(-Math.pow((d - 7) / 4.2, 2));
    const fluAdd = params.fluEpidemicIndex * 0.72 * waveShape;
    // Weather shock peaks days 3-6
    const weatherShape = 0.4 + 0.8 * Math.exp(-Math.pow((d - 4) / 2.8, 2));
    const weatherAdd = params.weatherShock * 0.48 * weatherShape;
    // Fatigue ramps gradually over the 2-week horizon
    const fatigueAdd = params.rosterFatigue * 0.34 * (0.75 + 0.04 * d);
    const dowAdd = DOW_EFFECT[dowIdx];

    const mu = baseRate + fluAdd + weatherAdd + fatigueAdd + dowAdd;
    // Conformal uncertainty grows with horizon + epidemic/weather volatility
    const sigma =
      1.35 + 0.07 * d + 0.14 * params.fluEpidemicIndex + 0.11 * params.weatherShock;

    const p10 = Math.max(0, mu + normInv(0.1) * sigma);
    const p50 = mu;
    const p80 = mu + normInv(0.8) * sigma;
    const p95 = mu + normInv(0.95) * sigma;
    if (p95 > peakP95) peakP95 = p95;

    const naiveReserve = Math.round(p50);
    // Exact discrete Newsvendor search around quantile
    const optCont = mu + normInv(criticalFractile) * sigma;
    const candLo = Math.max(0, Math.floor(optCont));
    const candHi = candLo + 1;
    // Gross form of the net Newsvendor cost: c_s R + (c_s + c_u) E[(A-R)+] = C_net(R) + c_s*mu.
    // The penalty must be c_s + c_u (not c_u) for the optimum to sit at the fractile c_u/(c_u+c_s).
    const costAt = (R: number) => cS * R + (cS + cU) * expectedShortfall(R, mu, sigma);
    const optimalReserve = costAt(candLo) <= costAt(candHi) ? candLo : candHi;

    const naiveCancels = expectedShortfall(naiveReserve, mu, sigma);
    const optCancels = expectedShortfall(optimalReserve, mu, sigma);
    const naiveCost = costAt(naiveReserve);
    const optCost = costAt(optimalReserve);

    totalNaiveCost += naiveCost;
    totalOptimalCost += optCost;
    totalNaiveCancels += naiveCancels;
    totalOptCancels += optCancels;

    days.push({
      dayIndex: d,
      label: `D${d + 1}`,
      dow: DAY_NAMES[dowIdx],
      p10,
      p50,
      p80,
      p95,
      naiveReserve,
      optimalReserve,
      naiveExpectedCost: naiveCost,
      optimalExpectedCost: optCost,
      naiveExpectedCancels: naiveCancels,
      optimalExpectedCancels: optCancels,
    });
  }

  // Average SHAP-style feature attributions across the 14-day window
  const avgFlu = params.fluEpidemicIndex * 0.72 * 0.92;
  const avgWeather = params.weatherShock * 0.48 * 0.72;
  const avgFatigue = params.rosterFatigue * 0.34 * 1.01;
  const avgDow = 0.8;
  const totalAttr = baseRate + avgFlu + avgWeather + avgFatigue + avgDow;

  const featureAttributions: FeatureAttribution[] = [
    {
      name: 'Baseline Structural Rate',
      impactDrivers: baseRate,
      sharePct: (baseRate / totalAttr) * 100,
      color: '#64748b',
    },
    {
      name: 'Flu / Seasonal Epidemic Wave',
      impactDrivers: avgFlu,
      sharePct: (avgFlu / totalAttr) * 100,
      color: '#f43f5e',
    },
    {
      name: 'Weather Cold / Rain Shock',
      impactDrivers: avgWeather,
      sharePct: (avgWeather / totalAttr) * 100,
      color: '#38bdf8',
    },
    {
      name: 'Roster Fatigue (Late→Early)',
      impactDrivers: avgFatigue,
      sharePct: (avgFatigue / totalAttr) * 100,
      color: '#f59e0b',
    },
    {
      name: 'Day-of-Week (Mon/Fri Peak)',
      impactDrivers: avgDow,
      sharePct: (avgDow / totalAttr) * 100,
      color: '#a855f7',
    },
  ];

  // Scale depot peak P95 risk (out of 120 drivers) down to our 10-driver Tram Line (0..3 absent drivers)
  const recommendedTramAbsences = Math.min(3, Math.max(0, Math.round((peakP95 / 120) * 10)));

  return {
    days,
    criticalFractile,
    totalNaiveCost,
    totalOptimalCost,
    totalSavingsEur: Math.max(0, totalNaiveCost - totalOptimalCost),
    preventedCancellations: Math.max(0, totalNaiveCancels - totalOptCancels),
    peakP95Absences: peakP95,
    recommendedTramAbsences,
    featureAttributions,
    solveTimeMs: performance.now() - t0,
  };
}
