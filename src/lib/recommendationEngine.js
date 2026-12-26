/**
 * CloudWise — Pure Architecture Recommendation Engine
 *
 * Exports both the rule catalog (RECOMMENDATION_RULES) and the decision
 * function (recommendArchitecture) so the "How we decide" page and actual
 * recommendations always stay in sync.
 */

export const RECOMMENDATION_RULES = [
  {
    id: "R1_CAMPUS_HYBRID",
    priority: 1,
    condition: "Data must stay on campus AND traffic is highly spiky (peak/avg ≥ 2.5×)",
    serviceModel: "IaaS",
    deploymentModel: "Hybrid Cloud",
    explanation:
      "Sensitive data stays on campus servers while stateless burst traffic overflows to Public Cloud.",
  },
  {
    id: "R2_CAMPUS_PRIVATE",
    priority: 2,
    condition: "Data must stay on campus (steady or moderate traffic, peak/avg < 2.5×)",
    serviceModel: "IaaS",
    deploymentModel: "Private Cloud (On-Premise)",
    explanation:
      "Strict campus data residency requires owned local servers where you manage VMs and data directly.",
  },
  {
    id: "R3_OS_CONTROL",
    priority: 3,
    condition: "OS-level control required (without campus residency restriction)",
    serviceModel: "IaaS",
    deploymentModel: "Public Cloud",
    explanation:
      "Full OS, kernel, and custom runtime access is only available on IaaS virtual machines.",
  },
  {
    id: "R4_SAAS_CHEAPEST",
    priority: 4,
    condition:
      "No OS control, no campus restriction, users > 0, AND SaaS is cheaper than both PaaS and IaaS",
    serviceModel: "SaaS",
    deploymentModel: "Public Cloud",
    explanation:
      "For smaller user counts where a per-user subscription costs less than running servers, SaaS offers unlimited capacity with zero ops overhead.",
  },
  {
    id: "R5_SPIKY_PAAS",
    priority: 5,
    condition:
      "No OS control, no campus restriction, AND variable/spiky traffic (peak/avg ≥ 1.8×)",
    serviceModel: "PaaS",
    deploymentModel: "Public Cloud",
    explanation:
      "Elastic PaaS scales one instance at a time for traffic bursts without OS patching overhead.",
  },
  {
    id: "R6_DEFAULT_PAAS",
    priority: 6,
    condition: "Steady web/app workload without OS control or campus residency rules",
    serviceModel: "PaaS",
    deploymentModel: "Public Cloud",
    explanation:
      "Managed PaaS minimizes operational effort while keeping costs predictable for steady workloads.",
  },
];

function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

/**
 * Recommends one service model, one deployment model, and clear reasons.
 *
 * @param {object} input - { users, needsOsControl, dataOnCampus }
 * @param {object} costSummary - Output from calculateAllMonthlyCosts(input)
 */
export function recommendArchitecture(input, costSummary) {
  const needsOsControl = Boolean(input.needsOsControl);
  const dataOnCampus = Boolean(input.dataOnCampus);
  const users = Math.max(0, Math.floor(Number(input.users) || 0));
  const { peakToAvgRatio, shape, peakRps, avgRps } = costSummary.traffic;

  const saasTotal = costSummary.saas.total;
  const paasTotal = costSummary.paas.total;
  const onDemandTotal = costSummary.onDemandIaas.total;
  const reservedTotal = costSummary.reservedIaas.total;
  const bestIaasTotal = Math.min(onDemandTotal, reservedTotal);

  let serviceModel;
  let deploymentModel;
  let ruleId;
  const reasons = [];

  if (dataOnCampus && peakToAvgRatio >= 2.5) {
    ruleId = "R1_CAMPUS_HYBRID";
    serviceModel = "IaaS";
    deploymentModel = "Hybrid Cloud";
    reasons.push(
      "You required data to stay on campus, so sensitive storage and core services must run on owned servers."
    );
    reasons.push(
      `Your traffic is highly spiky (${peakToAvgRatio}× peak-to-average: peak ${peakRps} req/s vs avg ${avgRps} req/s), so bursting stateless traffic to Public Cloud avoids buying idle campus hardware.`
    );
  } else if (dataOnCampus) {
    ruleId = "R2_CAMPUS_PRIVATE";
    serviceModel = "IaaS";
    deploymentModel = "Private Cloud (On-Premise)";
    reasons.push(
      "You required data to stay on campus, ruling out pure Public Cloud SaaS and PaaS for core data storage."
    );
    reasons.push(
      `Your traffic shape is ${shape} (${peakToAvgRatio}× peak-to-average), which fits predictable On-Premise server sizing (${costSummary.onPremise.serversNeeded} server(s)).`
    );
  } else if (needsOsControl) {
    ruleId = "R3_OS_CONTROL";
    serviceModel = "IaaS";
    deploymentModel = "Public Cloud";
    reasons.push(
      "You require OS-level control (custom packages, kernel settings, or system services), which only IaaS provides."
    );
    if (reservedTotal < onDemandTotal) {
      reasons.push(
        `Because your traffic is relatively steady (${peakToAvgRatio}× peak-to-average), Reserved ${costSummary.reservedIaas.vmLabel} (${formatInr(reservedTotal)}/mo, 40% off) beats On-Demand (${formatInr(onDemandTotal)}/mo).`
      );
    } else {
      reasons.push(
        `Because your traffic fluctuates (${peakToAvgRatio}× peak-to-average), On-Demand ${costSummary.onDemandIaas.vmLabel} (${formatInr(onDemandTotal)}/mo) beats paying 720h Reserved (${formatInr(reservedTotal)}/mo).`
      );
    }
  } else if (users > 0 && saasTotal <= paasTotal && saasTotal <= bestIaasTotal) {
    ruleId = "R4_SAAS_CHEAPEST";
    serviceModel = "SaaS";
    deploymentModel = "Public Cloud";
    reasons.push(
      "You do not need OS-level control or on-campus data residency."
    );
    reasons.push(
      `With ${users} user(s), SaaS (${formatInr(saasTotal)}/mo) is cheaper than both PaaS (${formatInr(paasTotal)}/mo) and best IaaS (${formatInr(bestIaasTotal)}/mo), and includes unlimited traffic capacity with zero server management.`
    );
  } else if (peakToAvgRatio >= 1.8) {
    ruleId = "R5_SPIKY_PAAS";
    serviceModel = "PaaS";
    deploymentModel = "Public Cloud";
    reasons.push(
      "You do not need OS-level control or campus residency, so a managed platform reduces engineering overhead."
    );
    reasons.push(
      `Your traffic is ${shape} (${peakToAvgRatio}× peak-to-average: peak ${peakRps} req/s vs avg ${avgRps} req/s). PaaS auto-scales 1 instance at a time without paying for idle peak servers.`
    );
  } else {
    ruleId = "R6_DEFAULT_PAAS";
    serviceModel = "PaaS";
    deploymentModel = "Public Cloud";
    reasons.push(
      "You do not need OS-level control or campus residency, making managed PaaS the simplest operational choice."
    );
    reasons.push(
      `Your workload has ${shape} traffic (${peakToAvgRatio}× peak-to-average) and ${users} user(s). PaaS (${formatInr(paasTotal)}/mo) avoids infrastructure maintenance compared to self-managed IaaS.`
    );
  }

  // Helpful pricing tip comparing lowest-cost alternative
  const cheapest = costSummary.cheapestOverall;
  const pricingHint =
    cheapest.serviceModel !== serviceModel
      ? `Lowest monthly cost on paper is ${cheapest.label} at ${formatInr(cheapest.total)}/mo — check if trade-offs fit your requirements.`
      : `${cheapest.label} is also the lowest-cost option at ${formatInr(cheapest.total)}/mo.`;

  reasons.push(pricingHint);

  return {
    serviceModel,
    deploymentModel,
    ruleId,
    reasons,
    pricingHint,
    inputsEvaluated: {
      users,
      needsOsControl,
      dataOnCampus,
      trafficShape: shape,
      peakToAvgRatio,
    },
  };
}
