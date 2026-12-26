/**
 * CloudWise — Workload Input Validator & Sanitizer
 * Reused by POST /api/scenarios (and Milestone 6's POST /api/estimate).
 */

import { SYSTEM_PARAMS, RATE_CARD } from "@/config/cloudConfig";

export function validateWorkloadInput(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      error: "Request body must be a JSON object.",
    };
  }

  const users = Number(raw.users ?? 0);
  const storageGb = Number(raw.storageGb ?? 0);
  const dataOutGb = Number(raw.dataOutGb ?? 0);

  if (!Number.isFinite(users) || users < 0) {
    return { ok: false, error: "users must be a non-negative number." };
  }
  if (!Number.isFinite(storageGb) || storageGb < 0) {
    return { ok: false, error: "storageGb must be a non-negative number." };
  }
  if (!Number.isFinite(dataOutGb) || dataOutGb < 0) {
    return { ok: false, error: "dataOutGb must be a non-negative number." };
  }

  const hours = SYSTEM_PARAMS.hoursPerDay;
  if (!Array.isArray(raw.trafficCurve) || raw.trafficCurve.length !== hours) {
    return {
      ok: false,
      error: `trafficCurve must be an array of exactly ${hours} hourly RPS numbers.`,
    };
  }

  const trafficCurve = [];
  for (let i = 0; i < hours; i++) {
    const val = Number(raw.trafficCurve[i]);
    if (!Number.isFinite(val) || val < 0) {
      return {
        ok: false,
        error: `trafficCurve[${i}] must be a non-negative number.`,
      };
    }
    trafficCurve.push(val);
  }

  const value = {
    users: Math.floor(users),
    storageGb,
    dataOutGb,
    needsOsControl: Boolean(raw.needsOsControl),
    dataOnCampus: Boolean(raw.dataOnCampus),
    trafficCurve,
  };

  if (raw.simulatorModel === "paas") {
    value.simulatorModel = "paas";
  } else if (raw.simulatorVmSize && RATE_CARD.iaas[raw.simulatorVmSize]) {
    value.simulatorVmSize = raw.simulatorVmSize;
  }

  return { ok: true, value };
}
