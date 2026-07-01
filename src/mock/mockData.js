// mock/mockData.js
// Mock data for all meter/appliance/live readings.
// These would be replaced by a real meter-data backend API later.
// DSM performance data comes from the real backend — not mocked here.

// ── Auth ──────────────────────────────────────────────────────────────────────
export const mockConsumers = [
  { meter_id: "MTR-001", password: "Consumer1!", name: "Rajesh Sharma" },
  { meter_id: "MTR-002", password: "Consumer2!", name: "Priya Nair" },
  { meter_id: "MTR-003", password: "Consumer3!", name: "Arun Mehta" },
];

// ── Live meter readings ───────────────────────────────────────────────────────
export const mockLiveReading = {
  voltage_v: 231.4,
  current_load_kw: 2.34,
  power_factor: 0.94,
  frequency_hz: 49.98,
};

// ── Today's consumption ───────────────────────────────────────────────────────
export const mockTodayStats = {
  last_1h_kwh: 1.87,
  today_total_kwh: 11.4,
  bill_today_inr: 273.6,
  bill_this_month_inr: 1842.0,
  days_in_billing_cycle: 18,
  projected_monthly_inr: 3074.0,
};

// ── Last 1 hour — per-minute load (kW) ───────────────────────────────────────
export const mockLastHour = Array.from({ length: 60 }, (_, i) => ({
  minute: `${String(Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}`,
  load: parseFloat((2.0 + Math.sin(i / 8) * 0.6 + Math.random() * 0.3).toFixed(2)),
}));

// ── Smart appliances ──────────────────────────────────────────────────────────
// status: "on" | "off" | "standby"
export const mockAppliances = [
  {
    id: "AP-001",
    name: "Air Conditioner",
    icon: "❄️",
    status: "on",
    current_power_w: 1450,
    today_kwh: 4.2,
    location: "Living Room",
  },
  {
    id: "AP-002",
    name: "Refrigerator",
    icon: "🧊",
    status: "on",
    current_power_w: 85,
    today_kwh: 1.1,
    location: "Kitchen",
  },
  {
    id: "AP-003",
    name: "Washing Machine",
    icon: "🫧",
    status: "off",
    current_power_w: 0,
    today_kwh: 0.8,
    location: "Utility",
  },
  {
    id: "AP-004",
    name: "Water Heater",
    icon: "🚿",
    status: "standby",
    current_power_w: 12,
    today_kwh: 1.6,
    location: "Bathroom",
  },
  {
    id: "AP-005",
    name: "Television",
    icon: "📺",
    status: "on",
    current_power_w: 120,
    today_kwh: 0.9,
    location: "Living Room",
  },
  {
    id: "AP-006",
    name: "EV Charger",
    icon: "🔌",
    status: "off",
    current_power_w: 0,
    today_kwh: 2.8,
    location: "Garage",
  },
];

// ── Tariff ────────────────────────────────────────────────────────────────────
export const mockTariff = {
  peak_rate_inr: 24,
  offpeak_rate_inr: 12,
  standard_rate_inr: 18,
  current_band: "Peak",
  currency: "₹",
};

// ── Commitment history (last 30 days) ─────────────────────────────────────────
// Used as fallback if the real backend has no runs yet.
export const mockCommitmentHistory = Array.from({ length: 30 }, (_, i) => {
  const committed = parseFloat((8 + Math.random() * 4).toFixed(1));
  const actual = parseFloat((committed + (Math.random() - 0.5) * 3).toFixed(1));
  const date = new Date();
  date.setDate(date.getDate() - (29 - i));
  return {
    date: date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
    committed,
    actual,
  };
});

// ── DSM performance fallback (used if backend returns nothing) ────────────────
export const mockPerformance = {
  meter_id: "MTR-001",
  score: 78,
  incentives_earned_inr: 420,
  penalties_inr: 85,
  net_bill_inr: 1842,
  satisfaction_percent: 78,
  ui_dashboard_status: "on_track",
};

// ── Operator messages fallback ────────────────────────────────────────────────
export const mockMessages = [
  {
    id: 1,
    timestamp: new Date().toISOString(),
    type: "success",
    text: "You are consuming as committed today. Keep it up!",
  },
  {
    id: 2,
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    type: "info",
    text: "You are on track to earn ₹120 in DSM incentives this billing cycle.",
  },
  {
    id: 3,
    timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
    type: "warning",
    text: "Your usage on 16 Jun exceeded your commitment by 1.8 kWh. A penalty of ₹43 has been applied.",
  },
];