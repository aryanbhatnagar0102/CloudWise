/**
 * CloudWise — 24-Hour Traffic Curve Presets (RPS for hours 00:00 through 23:00)
 */

export const TRAFFIC_PRESETS = [
  {
    id: "college-erp",
    name: "College ERP",
    description: "Quiet overnight, sharp morning portal & attendance peak, steady afternoon.",
    defaultUsers: 250,
    defaultStorageGb: 100,
    defaultDataOutGb: 200,
    curve: [
      12, 8, 6, 6, 8, 15,
      40, 95, 220, 310, 290, 240,
      180, 170, 210, 220, 180, 130,
      90, 75, 65, 50, 30, 18,
    ],
  },
  {
    id: "food-delivery",
    name: "Food Delivery",
    description: "Low mornings, massive lunch (12–14h) and dinner (19–22h) spikes.",
    defaultUsers: 500,
    defaultStorageGb: 150,
    defaultDataOutGb: 400,
    curve: [
      30, 20, 15, 12, 15, 25,
      45, 70, 90, 110, 140, 260,
      420, 460, 280, 150, 120, 180,
      340, 520, 560, 440, 220, 90,
    ],
  },
  {
    id: "steady-api",
    name: "Steady SaaS API",
    description: "Consistent traffic all day — ideal for testing Reserved IaaS savings.",
    defaultUsers: 180,
    defaultStorageGb: 200,
    defaultDataOutGb: 300,
    curve: [
      115, 110, 108, 105, 110, 118,
      125, 132, 140, 145, 148, 142,
      138, 142, 146, 150, 145, 138,
      132, 128, 125, 122, 120, 118,
    ],
  },
  {
    id: "exam-results",
    name: "Exam Result Day",
    description: "Near-idle baseline followed by an extreme noon burst (great for Hybrid Cloud).",
    defaultUsers: 800,
    defaultStorageGb: 120,
    defaultDataOutGb: 600,
    curve: [
      15, 12, 10, 10, 12, 18,
      25, 40, 60, 120, 480, 680,
      620, 420, 260, 180, 120, 90,
      70, 55, 45, 35, 25, 18,
    ],
  },
];

export const DEFAULT_PRESET = TRAFFIC_PRESETS[0];
