/**
 * CloudWise — Orchestrator for a complete workload estimate.
 * Combines cost calculation, recommendation engine, and 24-hour elasticity simulation.
 */

import { RATE_CARD } from "@/config/cloudConfig";
import { calculateAllMonthlyCosts } from "@/lib/costCalculator";
import { recommendArchitecture } from "@/lib/recommendationEngine";
import { simulateElasticity } from "@/lib/elasticitySimulator";

export function runEstimate(input = {}) {
  const costs = calculateAllMonthlyCosts(input);
  const recommendation = recommendArchitecture(input, costs);

  // Simulate elasticity using explicit simulator selection, or match the recommendation
  let simOptions;
  if (input.simulatorModel === "paas") {
    simOptions = {
      capacityRps: RATE_CARD.paas.capacityRps,
      hourlyRate: RATE_CARD.paas.hourlyRate,
      label: RATE_CARD.paas.label,
    };
  } else if (input.simulatorVmSize && RATE_CARD.iaas[input.simulatorVmSize]) {
    const vm = RATE_CARD.iaas[input.simulatorVmSize];
    simOptions = {
      capacityRps: vm.capacityRps,
      hourlyRate: vm.hourlyRate,
      label: vm.label,
    };
  } else if (recommendation.serviceModel === "PaaS") {
    simOptions = {
      capacityRps: RATE_CARD.paas.capacityRps,
      hourlyRate: RATE_CARD.paas.hourlyRate,
      label: RATE_CARD.paas.label,
    };
  } else {
    const vm = costs.onDemandIaas;
    simOptions = {
      capacityRps: vm.capacityRps,
      hourlyRate: vm.hourlyRate,
      label: vm.vmLabel,
    };
  }

  const elasticity = simulateElasticity(costs.traffic.curve, simOptions);

  return {
    costs,
    recommendation,
    elasticity,
  };
}
