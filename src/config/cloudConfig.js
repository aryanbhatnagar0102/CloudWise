/**
 * CloudWise — Single Source of Truth Configuration
 * ABES Engineering College Cloud Hackathon 2026 (Problem 2)
 *
 * All system parameters and the ABES Cloud rate card live in this file
 * so they are easy to inspect and update during the viva.
 */

export const APP_INFO = {
  name: "CloudWise",
  subtitle: "Cloud Service-Model, Deployment-Model & Cost Advisor",
  author: "Aryan Bhatnagar",
  rollNo: "2500320100304",
  problem: 2,
};

/**
 * Core scaling & billing parameters.
 * Formula: Instances needed = Math.ceil(rps / (capacity * targetUtilisation)), never below minInstances.
 */
export const SYSTEM_PARAMS = {
  targetUtilisation: 0.7, // 70% target utilisation per instance
  minInstances: 1, // Minimum 1 instance at every hour
  scaleUpDelayHours: 1, // New instance serves traffic only from the next hour
  hoursPerDay: 24,
  daysPerMonth: 30,
  hoursPerMonth: 720, // 30-day / 720-hour billing month
  currency: "INR",
  currencySymbol: "₹",
};

/**
 * ABES Cloud Rate Card (30-day / 720-hour month)
 */
export const RATE_CARD = {
  iaas: {
    small: {
      id: "small",
      label: "IaaS VM Small",
      vcpu: 2,
      ramGb: 4,
      hourlyRate: 4, // ₹4/hr
      capacityRps: 100, // 100 req/s
    },
    medium: {
      id: "medium",
      label: "IaaS VM Medium",
      vcpu: 4,
      ramGb: 8,
      hourlyRate: 8, // ₹8/hr
      capacityRps: 200, // 200 req/s
    },
    large: {
      id: "large",
      label: "IaaS VM Large",
      vcpu: 8,
      ramGb: 16,
      hourlyRate: 16, // ₹16/hr
      capacityRps: 400, // 400 req/s
    },
  },

  reservedIaas: {
    discountRate: 0.4, // 40% off on-demand hourly rate
    billedHoursPerMonth: 720, // Charged for all 720 hours
  },

  paas: {
    label: "PaaS App Instance",
    hourlyRate: 6, // ₹6/hr
    capacityRps: 150, // 150 req/s
    stepSize: 1, // Scales 1 instance at a time
  },

  saas: {
    label: "SaaS Subscription",
    monthlyPerUser: 150, // ₹150/user/month
    capacityRps: Infinity, // Unlimited capacity
  },

  onPremise: {
    label: "On-Premise Server (= VM Large)",
    equivalentVm: "large",
    upfrontCostPerServer: 240000, // ₹2,40,000 one-time
    amortizationMonths: 36, // Spread over 36 months
    monthlyPowerAndUpkeepPerServer: 3000, // ₹3,000/month power & upkeep
    capacityRps: 400, // 400 req/s
  },

  storage: {
    monthlyPerGb: 2, // ₹2 per GB-month
  },

  dataTransferOut: {
    perGb: 5, // ₹5 per GB
  },
};
