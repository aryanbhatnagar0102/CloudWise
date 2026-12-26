/**
 * CloudWise — Bonus Calculators (Pure Functions)
 * 1. Cloud vs On-Premise Break-Even Analysis
 * 2. Mixed Plan Optimizer (Reserved base + On-Demand peak)
 *
 * All rates come strictly from src/config/cloudConfig.js.
 */

import { RATE_CARD, SYSTEM_PARAMS } from "@/config/cloudConfig";
import {
  calculateStorageCost,
  calculateTransferCost,
  instancesNeeded,
  normalizeTrafficCurve,
  roundCurrency,
} from "@/lib/costCalculator";

/**
 * Computes month-by-month cumulative spend for On-Premise vs Cloud.
 *
 * On-Premise cumulative cash flow at month m:
 *   upfrontTotal + m * monthlyPowerAndUpkeep
 * Cloud cumulative cash flow at month m:
 *   m * cloudMonthlyTotal
 */
export function calculateBreakEven(
  costSummary,
  { cloudModelKey = "onDemandIaas", horizonMonths = 48 } = {}
) {
  const onPrem = costSummary.onPremise;
  const cloudModel = costSummary[cloudModelKey] || costSummary.onDemandIaas;

  const upfrontTotal = onPrem.upfrontTotal;
  const onPremMonthlyRunning = onPrem.monthlyPowerAndUpkeep;
  const cloudMonthlyTotal = cloudModel.total;
  const monthlyDiff = cloudMonthlyTotal - onPremMonthlyRunning;

  const exactBreakEvenMonth =
    monthlyDiff > 0 ? roundCurrency(upfrontTotal / monthlyDiff) : null;
  const breakEvenMonth =
    exactBreakEvenMonth !== null ? Math.ceil(exactBreakEvenMonth) : null;

  const points = [];
  for (let month = 0; month <= horizonMonths; month++) {
    const onPremCumulative = roundCurrency(
      upfrontTotal + month * onPremMonthlyRunning
    );
    const cloudCumulative = roundCurrency(month * cloudMonthlyTotal);
    const netDiff = roundCurrency(cloudCumulative - onPremCumulative);

    points.push({
      month,
      onPremCumulative,
      cloudCumulative,
      netSavingsWithOnPrem: netDiff,
    });
  }

  const finalPoint = points[points.length - 1];

  return {
    cloudModelKey,
    cloudLabel: cloudModel.label,
    cloudMonthlyTotal,
    onPremServers: onPrem.serversNeeded,
    upfrontTotal,
    onPremMonthlyRunning,
    horizonMonths,
    exactBreakEvenMonth,
    breakEvenMonth,
    breaksEvenInHorizon:
      exactBreakEvenMonth !== null && exactBreakEvenMonth <= horizonMonths,
    finalOnPremCumulative: finalPoint.onPremCumulative,
    finalCloudCumulative: finalPoint.cloudCumulative,
    finalNetSavingsWithOnPrem: finalPoint.netSavingsWithOnPrem,
    points,
  };
}

/**
 * Evaluates every mix of `reservedCount` base instances + on-demand burst instances
 * (from 0 reserved up to peakInstances reserved) to find the cheapest monthly plan.
 */
export function calculateMixedPlan(input, vmSize = "medium") {
  const vm = RATE_CARD.iaas[vmSize] || RATE_CARD.iaas.medium;
  const curve = normalizeTrafficCurve(input.trafficCurve);
  const hourlyInstances = curve.map((rps) =>
    instancesNeeded(rps, vm.capacityRps)
  );
  const peakInstances = Math.max(...hourlyInstances);

  const reservedHourlyRate =
    vm.hourlyRate * (1 - RATE_CARD.reservedIaas.discountRate);
  const storage = calculateStorageCost(input.storageGb);
  const transfer = calculateTransferCost(input.dataOutGb);

  const options = [];
  for (let reservedCount = 0; reservedCount <= peakInstances; reservedCount++) {
    const maxOnDemandCount = Math.max(0, peakInstances - reservedCount);
    const dailyOnDemandHours = hourlyInstances.reduce(
      (sum, needed) => sum + Math.max(0, needed - reservedCount),
      0
    );
    const monthlyOnDemandHours =
      dailyOnDemandHours * SYSTEM_PARAMS.daysPerMonth;
    const monthlyReservedHours =
      reservedCount * RATE_CARD.reservedIaas.billedHoursPerMonth;

    const reservedCompute = roundCurrency(
      monthlyReservedHours * reservedHourlyRate
    );
    const onDemandCompute = roundCurrency(monthlyOnDemandHours * vm.hourlyRate);
    const totalCompute = roundCurrency(reservedCompute + onDemandCompute);
    const total = roundCurrency(totalCompute + storage + transfer);

    options.push({
      reservedCount,
      maxOnDemandCount,
      monthlyReservedHours,
      monthlyOnDemandHours,
      reservedCompute,
      onDemandCompute,
      totalCompute,
      storage,
      transfer,
      total,
    });
  }

  const optimal = [...options].sort((a, b) => a.total - b.total)[0];
  const pureOnDemand = options[0];
  const pureReserved = options[options.length - 1];

  return {
    vmSize: vm.id,
    vmLabel: vm.label,
    hourlyRate: vm.hourlyRate,
    reservedHourlyRate: roundCurrency(reservedHourlyRate),
    discountRate: RATE_CARD.reservedIaas.discountRate,
    capacityRps: vm.capacityRps,
    peakInstances,
    options,
    optimal,
    pureOnDemand,
    pureReserved,
    savingsVsOnDemand: roundCurrency(pureOnDemand.total - optimal.total),
    savingsVsReserved: roundCurrency(pureReserved.total - optimal.total),
  };
}
