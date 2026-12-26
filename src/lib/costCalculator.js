/**
 * CloudWise — Pure Cost Calculation Engine
 * All rates and parameters come strictly from src/config/cloudConfig.js.
 */

import { RATE_CARD, SYSTEM_PARAMS } from "@/config/cloudConfig";

export function roundCurrency(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

/**
 * Ensures we always work with a 24-element array of non-negative RPS values.
 */
export function normalizeTrafficCurve(trafficCurve) {
  const hours = SYSTEM_PARAMS.hoursPerDay;
  if (!Array.isArray(trafficCurve) || trafficCurve.length === 0) {
    return Array(hours).fill(0);
  }

  return Array.from({ length: hours }, (_, hour) => {
    const raw = Number(trafficCurve[hour]);
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  });
}

/**
 * Core scaling formula from ABES Cloud rate card:
 *   Instances needed = Math.ceil(rps / (capacity * targetUtilisation)), never below minInstances
 */
export function instancesNeeded(rps, capacityRps) {
  const safeRps = Math.max(0, Number(rps) || 0);
  const effectiveCapacity = capacityRps * SYSTEM_PARAMS.targetUtilisation;

  if (!Number.isFinite(effectiveCapacity) || effectiveCapacity <= 0) {
    return SYSTEM_PARAMS.minInstances;
  }

  const needed = Math.ceil(safeRps / effectiveCapacity);
  return Math.max(SYSTEM_PARAMS.minInstances, needed);
}

/**
 * Summary statistics for a 24-hour RPS curve.
 */
export function analyzeTrafficCurve(trafficCurve) {
  const curve = normalizeTrafficCurve(trafficCurve);
  const peakRps = Math.max(...curve);
  const minRps = Math.min(...curve);
  const totalRps = curve.reduce((sum, rps) => sum + rps, 0);
  const avgRps = totalRps / curve.length;
  const peakToAvgRatio = avgRps > 0 ? peakRps / avgRps : 1;

  let shape = "steady";
  if (peakToAvgRatio >= 2.5) {
    shape = "highly-spiky";
  } else if (peakToAvgRatio >= 1.8) {
    shape = "spiky";
  } else if (peakToAvgRatio >= 1.35) {
    shape = "moderate";
  }

  return {
    curve,
    peakRps: roundCurrency(peakRps),
    minRps: roundCurrency(minRps),
    avgRps: roundCurrency(avgRps),
    peakToAvgRatio: roundCurrency(peakToAvgRatio),
    shape,
  };
}

export function calculateStorageCost(storageGb) {
  const safeGb = Math.max(0, Number(storageGb) || 0);
  return roundCurrency(safeGb * RATE_CARD.storage.monthlyPerGb);
}

export function calculateTransferCost(dataOutGb) {
  const safeGb = Math.max(0, Number(dataOutGb) || 0);
  return roundCurrency(safeGb * RATE_CARD.dataTransferOut.perGb);
}

/**
 * On-Demand IaaS monthly cost for a specific VM size ("small" | "medium" | "large").
 * Uses 24-hour elastic scaling multiplied over a 30-day (720-hour) month.
 */
export function calculateOnDemandIaas(input, vmSize = "medium") {
  const vm = RATE_CARD.iaas[vmSize] || RATE_CARD.iaas.medium;
  const curve = normalizeTrafficCurve(input.trafficCurve);
  const hourlyInstances = curve.map((rps) =>
    instancesNeeded(rps, vm.capacityRps)
  );

  const dailyInstanceHours = hourlyInstances.reduce((sum, count) => sum + count, 0);
  const monthlyInstanceHours = dailyInstanceHours * SYSTEM_PARAMS.daysPerMonth;
  const peakInstances = Math.max(...hourlyInstances);

  const compute = roundCurrency(monthlyInstanceHours * vm.hourlyRate);
  const fixedPeakCompute = roundCurrency(
    peakInstances * SYSTEM_PARAMS.hoursPerMonth * vm.hourlyRate
  );
  const storage = calculateStorageCost(input.storageGb);
  const transfer = calculateTransferCost(input.dataOutGb);

  return {
    id: `iaas-on-demand-${vm.id}`,
    modelKey: "onDemandIaas",
    label: `On-Demand ${vm.label}`,
    serviceModel: "IaaS",
    vmSize: vm.id,
    vmLabel: vm.label,
    hourlyRate: vm.hourlyRate,
    capacityRps: vm.capacityRps,
    peakInstances,
    hourlyInstances,
    dailyInstanceHours,
    monthlyInstanceHours,
    fixedPeakCompute,
    compute,
    storage,
    transfer,
    total: roundCurrency(compute + storage + transfer),
    notes: `${vm.vcpu} vCPU, ${vm.ramGb} GB RAM at ₹${vm.hourlyRate}/hr, scaled elastically over 30 days.`,
  };
}

/**
 * Reserved IaaS monthly cost for a specific VM size.
 * 40% discount off on-demand hourly rate, billed for all 720 hours at peak capacity.
 */
export function calculateReservedIaas(input, vmSize = "medium") {
  const vm = RATE_CARD.iaas[vmSize] || RATE_CARD.iaas.medium;
  const curve = normalizeTrafficCurve(input.trafficCurve);
  const peakInstances = Math.max(
    ...curve.map((rps) => instancesNeeded(rps, vm.capacityRps))
  );

  const discountedRate =
    vm.hourlyRate * (1 - RATE_CARD.reservedIaas.discountRate);
  const billedHours =
    peakInstances * RATE_CARD.reservedIaas.billedHoursPerMonth;

  const compute = roundCurrency(billedHours * discountedRate);
  const storage = calculateStorageCost(input.storageGb);
  const transfer = calculateTransferCost(input.dataOutGb);

  return {
    id: `iaas-reserved-${vm.id}`,
    modelKey: "reservedIaas",
    label: `Reserved ${vm.label}`,
    serviceModel: "IaaS",
    vmSize: vm.id,
    vmLabel: vm.label,
    hourlyRate: roundCurrency(discountedRate),
    discountRate: RATE_CARD.reservedIaas.discountRate,
    capacityRps: vm.capacityRps,
    peakInstances,
    monthlyInstanceHours: billedHours,
    compute,
    storage,
    transfer,
    total: roundCurrency(compute + storage + transfer),
    notes: `${Math.round(
      RATE_CARD.reservedIaas.discountRate * 100
    )}% off (₹${roundCurrency(discountedRate)}/hr), billed for all ${
      RATE_CARD.reservedIaas.billedHoursPerMonth
    } hours/month for ${peakInstances} peak instance(s).`,
  };
}

/**
 * PaaS monthly cost — managed app instances scaled 1 at a time over 30 days.
 */
export function calculatePaas(input) {
  const paas = RATE_CARD.paas;
  const curve = normalizeTrafficCurve(input.trafficCurve);
  const hourlyInstances = curve.map((rps) =>
    instancesNeeded(rps, paas.capacityRps)
  );

  const dailyInstanceHours = hourlyInstances.reduce((sum, count) => sum + count, 0);
  const monthlyInstanceHours = dailyInstanceHours * SYSTEM_PARAMS.daysPerMonth;
  const peakInstances = Math.max(...hourlyInstances);

  const compute = roundCurrency(monthlyInstanceHours * paas.hourlyRate);
  const fixedPeakCompute = roundCurrency(
    peakInstances * SYSTEM_PARAMS.hoursPerMonth * paas.hourlyRate
  );
  const storage = calculateStorageCost(input.storageGb);
  const transfer = calculateTransferCost(input.dataOutGb);

  return {
    id: "paas",
    modelKey: "paas",
    label: paas.label,
    serviceModel: "PaaS",
    hourlyRate: paas.hourlyRate,
    capacityRps: paas.capacityRps,
    peakInstances,
    hourlyInstances,
    dailyInstanceHours,
    monthlyInstanceHours,
    fixedPeakCompute,
    compute,
    storage,
    transfer,
    total: roundCurrency(compute + storage + transfer),
    notes: `Managed instance at ₹${paas.hourlyRate}/hr (${paas.capacityRps} req/s), auto-scaled 1 instance at a time.`,
  };
}

/**
 * SaaS monthly cost — flat per-user subscription with unlimited capacity.
 * Storage and egress are bundled in the subscription (₹0 separately).
 */
export function calculateSaas(input) {
  const saas = RATE_CARD.saas;
  const users = Math.max(0, Math.floor(Number(input.users) || 0));
  const compute = roundCurrency(users * saas.monthlyPerUser);
  const storage = 0;
  const transfer = 0;

  return {
    id: "saas",
    modelKey: "saas",
    label: saas.label,
    serviceModel: "SaaS",
    users,
    capacityRps: saas.capacityRps,
    compute,
    storage,
    transfer,
    total: roundCurrency(compute + storage + transfer),
    notes: `${users} user(s) × ₹${saas.monthlyPerUser}/user/month. Unlimited capacity; storage & transfer bundled.`,
  };
}

/**
 * On-Premise monthly amortized cost (= VM Large).
 * Upfront cost spread over 36 months + monthly power & upkeep per server.
 * Storage and local campus transfer are covered by owned hardware/LAN (₹0 metered).
 */
export function calculateOnPremise(input) {
  const onPrem = RATE_CARD.onPremise;
  const curve = normalizeTrafficCurve(input.trafficCurve);
  const peakInstances = Math.max(
    ...curve.map((rps) => instancesNeeded(rps, onPrem.capacityRps))
  );

  const monthlyHardwarePerServer =
    onPrem.upfrontCostPerServer / onPrem.amortizationMonths;
  const monthlyPerServer =
    monthlyHardwarePerServer + onPrem.monthlyPowerAndUpkeepPerServer;

  const monthlyHardwareCost = roundCurrency(
    peakInstances * monthlyHardwarePerServer
  );
  const monthlyPowerAndUpkeep = roundCurrency(
    peakInstances * onPrem.monthlyPowerAndUpkeepPerServer
  );
  const compute = roundCurrency(peakInstances * monthlyPerServer);
  const upfrontTotal = peakInstances * onPrem.upfrontCostPerServer;
  const storage = 0;
  const transfer = 0;

  return {
    id: "on-premise",
    modelKey: "onPremise",
    label: onPrem.label,
    serviceModel: "On-Premise",
    serversNeeded: peakInstances,
    capacityRps: onPrem.capacityRps,
    upfrontTotal,
    monthlyHardwareCost,
    monthlyPowerAndUpkeep,
    amortizationMonths: onPrem.amortizationMonths,
    compute,
    storage,
    transfer,
    total: roundCurrency(compute + storage + transfer),
    notes: `${peakInstances} server(s): ₹${onPrem.upfrontCostPerServer.toLocaleString(
      "en-IN"
    )} amortized over ${onPrem.amortizationMonths} months + ₹${onPrem.monthlyPowerAndUpkeepPerServer.toLocaleString(
      "en-IN"
    )}/mo power & upkeep each. Local disk & campus LAN included.`,
  };
}

/**
 * Computes all 5 comparison models (plus all 3 VM sizes for On-Demand & Reserved IaaS).
 */
export function calculateAllMonthlyCosts(input) {
  const traffic = analyzeTrafficCurve(input.trafficCurve);
  const normalizedInput = {
    users: Math.max(0, Math.floor(Number(input.users) || 0)),
    storageGb: Math.max(0, Number(input.storageGb) || 0),
    dataOutGb: Math.max(0, Number(input.dataOutGb) || 0),
    trafficCurve: traffic.curve,
  };

  const vmSizes = Object.keys(RATE_CARD.iaas);
  const onDemandVariants = vmSizes.map((size) =>
    calculateOnDemandIaas(normalizedInput, size)
  );
  const reservedVariants = vmSizes.map((size) =>
    calculateReservedIaas(normalizedInput, size)
  );

  const cheapestOnDemandIaas = [...onDemandVariants].sort(
    (a, b) => a.total - b.total
  )[0];
  const cheapestReservedIaas = [...reservedVariants].sort(
    (a, b) => a.total - b.total
  )[0];

  const paas = calculatePaas(normalizedInput);
  const saas = calculateSaas(normalizedInput);
  const onPremise = calculateOnPremise(normalizedInput);

  const models = [
    cheapestOnDemandIaas,
    cheapestReservedIaas,
    paas,
    saas,
    onPremise,
  ];

  const cheapestOverall = [...models].sort((a, b) => a.total - b.total)[0];

  return {
    traffic,
    storageGb: normalizedInput.storageGb,
    dataOutGb: normalizedInput.dataOutGb,
    users: normalizedInput.users,
    onDemandIaas: cheapestOnDemandIaas,
    reservedIaas: cheapestReservedIaas,
    paas,
    saas,
    onPremise,
    iaasVariants: {
      onDemand: onDemandVariants,
      reserved: reservedVariants,
    },
    models,
    cheapestOverall,
  };
}
