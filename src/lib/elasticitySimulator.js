/**
 * CloudWise — Pure 24-Hour Elasticity Simulator
 *
 * Compares hourly elastic auto-scaling against fixed peak provisioning,
 * calculating over-provisioning waste %, money saved, and every SLA breach hour
 * caused by the 1-hour scale-up delay (from src/config/cloudConfig.js).
 */

import { RATE_CARD, SYSTEM_PARAMS } from "@/config/cloudConfig";
import {
  instancesNeeded,
  normalizeTrafficCurve,
  roundCurrency,
} from "@/lib/costCalculator";

function formatHour(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

/**
 * Simulates 24 hours of elastic scaling vs fixed peak provisioning.
 *
 * @param {number[]} trafficCurve - 24 hourly RPS values
 * @param {object} [options] - { capacityRps, hourlyRate, label } (defaults to IaaS VM Medium)
 */
export function simulateElasticity(trafficCurve, options = {}) {
  const defaultVm = RATE_CARD.iaas.medium;
  const capacityRps = Number(options.capacityRps) || defaultVm.capacityRps;
  const hourlyRate = Number(options.hourlyRate) || defaultVm.hourlyRate;
  const label = options.label || defaultVm.label;

  const curve = normalizeTrafficCurve(trafficCurve);
  const delay = Math.max(0, Math.floor(SYSTEM_PARAMS.scaleUpDelayHours));
  const effectivePerInstance = capacityRps * SYSTEM_PARAMS.targetUtilisation;

  // Ideal instances needed at each hour (no delay)
  const requiredByHour = curve.map((rps) => instancesNeeded(rps, capacityRps));
  const peakInstances = Math.max(...requiredByHour);

  const hourly = [];
  const slaBreachHours = [];

  for (let hour = 0; hour < curve.length; hour++) {
    const rps = curve[hour];
    const requiredInstances = requiredByHour[hour];

    let activeInstances;
    if (hour === 0 || delay === 0) {
      // Assume hour 0 starts warmed to its baseline demand
      activeInstances = requiredInstances;
    } else {
      const prevActive = hourly[hour - 1].activeInstances;
      const arrivedFromScaleUp =
        hour >= delay ? requiredByHour[hour - delay] : prevActive;
      const maxReadyInstances = Math.max(prevActive, arrivedFromScaleUp);

      // Scale-down is immediate; scale-up waits for `delay` hours
      activeInstances =
        requiredInstances <= maxReadyInstances
          ? requiredInstances
          : maxReadyInstances;
    }

    const effectiveCapacityRps = roundCurrency(
      activeInstances * effectivePerInstance
    );
    const shortageInstances = Math.max(0, requiredInstances - activeInstances);
    const unservedRps = roundCurrency(Math.max(0, rps - effectiveCapacityRps));
    const isSlaBreach = shortageInstances > 0;
    const wastedByFixedPeak = Math.max(0, peakInstances - requiredInstances);

    const entry = {
      hour,
      hourLabel: formatHour(hour),
      rps: roundCurrency(rps),
      requiredInstances,
      activeInstances,
      fixedPeakInstances: peakInstances,
      wastedByFixedPeak,
      effectiveCapacityRps,
      shortageInstances,
      unservedRps,
      isSlaBreach,
      elasticHourlyCost: roundCurrency(requiredInstances * hourlyRate),
      fixedPeakHourlyCost: roundCurrency(peakInstances * hourlyRate),
    };

    hourly.push(entry);

    if (isSlaBreach) {
      slaBreachHours.push({
        hour,
        hourLabel: entry.hourLabel,
        rps: entry.rps,
        requiredInstances,
        activeInstances,
        shortageInstances,
        unservedRps,
      });
    }
  }

  const totalElasticInstanceHours = requiredByHour.reduce(
    (sum, count) => sum + count,
    0
  );
  const totalActiveInstanceHours = hourly.reduce(
    (sum, entry) => sum + entry.activeInstances,
    0
  );
  const totalFixedPeakInstanceHours = peakInstances * SYSTEM_PARAMS.hoursPerDay;
  const overProvisionedInstanceHours = Math.max(
    0,
    totalFixedPeakInstanceHours - totalElasticInstanceHours
  );

  const overProvisioningWastePercent =
    totalFixedPeakInstanceHours > 0
      ? roundCurrency(
          (overProvisionedInstanceHours / totalFixedPeakInstanceHours) * 100
        )
      : 0;

  const dailyElasticCost = roundCurrency(totalElasticInstanceHours * hourlyRate);
  const dailyFixedPeakCost = roundCurrency(
    totalFixedPeakInstanceHours * hourlyRate
  );
  const moneySavedPerDay = roundCurrency(dailyFixedPeakCost - dailyElasticCost);
  const moneySavedPerMonth = roundCurrency(
    moneySavedPerDay * SYSTEM_PARAMS.daysPerMonth
  );

  return {
    modelLabel: label,
    capacityRps,
    hourlyRate,
    scaleUpDelayHours: delay,
    targetUtilisation: SYSTEM_PARAMS.targetUtilisation,
    peakInstances,
    totalElasticInstanceHours,
    totalActiveInstanceHours,
    totalFixedPeakInstanceHours,
    overProvisionedInstanceHours,
    overProvisioningWastePercent,
    dailyElasticCost,
    dailyFixedPeakCost,
    monthlyElasticCost: roundCurrency(
      dailyElasticCost * SYSTEM_PARAMS.daysPerMonth
    ),
    monthlyFixedPeakCost: roundCurrency(
      dailyFixedPeakCost * SYSTEM_PARAMS.daysPerMonth
    ),
    moneySavedPerDay,
    moneySavedPerMonth,
    slaBreachCount: slaBreachHours.length,
    slaBreachHours,
    hourly,
  };
}
