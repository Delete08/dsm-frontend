// pages/Dashboard.jsx
// Main dashboard for the DSM Consumer Portal.
// Sections:
//   1. Top strip   — live voltage, current load, bill today, bill this month
//   2. Last 1 hour — mini consumption chart
//   3. Today stats — energy today, projected monthly bill
//   4. Appliances  — smart plug grid
//   5. Commitment  — tomorrow's commitment form

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import StatCard from "../components/StatCard";
import ApplianceCard from "../components/ApplianceCard";
import CommitmentForm from "../components/CommitmentForm";
import { useAuth } from "../context/AuthContext";
import {
  mockLiveReading,
  mockTodayStats,
  mockLastHour,
  mockAppliances,
} from "../mock/mockData";

// ── Mini area chart tooltip ───────────────────────────────────────────────────
const HourTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={tooltipStyles.box}>
      <p style={tooltipStyles.label}>{label}</p>
      <p style={{ color: "#1f6feb", fontSize: 13 }}>
        {payload[0].value} kW
      </p>
    </div>
  );
};

// ── Live stats hook (mock — replace with axios.get when meter API ready) ──────
function useLiveData() {
  const [live, setLive] = useState(mockLiveReading);
  const [today, setToday] = useState(mockTodayStats);
  const [hourData, setHourData] = useState(mockLastHour);

  useEffect(() => {
    // Simulate live fluctuation every 15 seconds
    // Replace with: const res = await api.get("/meter/live?meter_id=...")
    const interval = setInterval(() => {
      setLive((prev) => ({
        ...prev,
        current_load_kw: parseFloat(
          (prev.current_load_kw + (Math.random() - 0.5) * 0.2).toFixed(2)
        ),
        voltage_v: parseFloat(
          (prev.voltage_v + (Math.random() - 0.5) * 0.5).toFixed(1)
        ),
      }));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  return { live, today, hourData };
}

export default function Dashboard() {
  const { auth } = useAuth();
  const { live, today, hourData } = useLiveData();

  // Total appliance power on
  const totalApplianceW = mockAppliances
    .filter((a) => a.status === "on")
    .reduce((sum, a) => sum + a.current_power_w, 0);

  return (
    <div className="page">
      {/* ── Page header ────────────────────────────────────────────────────── */}
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.title}>My Dashboard</h2>
          <p style={styles.subtitle}>
            Welcome back,{" "}
            <strong style={{ color: "#000000" }}>{auth?.name}</strong> ·
            Meter{" "}
            <span style={styles.meterId}>{auth?.meter_id}</span>
          </p>
        </div>
        <div style={styles.liveChip}>
          <span style={styles.liveDot} />
          LIVE
        </div>
      </div>

      {/* ── Top stat strip ─────────────────────────────────────────────────── */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <StatCard
          label="Current Load"
          value={live.current_load_kw}
          unit="kW"
          sub="Updated every 15 s"
          accentColor="#2ea043"
          icon="⚡"
        />
        <StatCard
          label="Grid Voltage"
          value={live.voltage_v}
          unit="V"
          sub={`PF: ${live.power_factor} · ${live.frequency_hz} Hz`}
          accentColor={
            live.voltage_v >= 210 && live.voltage_v <= 250
              ? "#2ea043"
              : "#da3633"
          }
          icon="🔌"
        />
        <StatCard
          label="Bill Today"
          value={`₹${today.bill_today_inr.toFixed(2)}`}
          sub={`${today.today_total_kwh} kWh consumed so far`}
          accentColor="#d29922"
          icon="📄"
        />
        <StatCard
          label="Bill This Month"
          value={`₹${today.bill_this_month_inr.toFixed(0)}`}
          sub={`Day ${today.days_in_billing_cycle} · Proj. ₹${today.projected_monthly_inr.toFixed(0)}`}
          accentColor="#1f6feb"
          icon="📅"
        />
      </div>

      {/* ── Last 1 hour chart ──────────────────────────────────────────────── */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={styles.chartHeader}>
          <p className="section-title" style={{ marginBottom: 0 }}>
            Last 1 Hour — Load Profile
          </p>
          <div style={styles.hourStat}>
            <span style={styles.hourStatValue}>{today.last_1h_kwh}</span>
            <span style={styles.hourStatUnit}> kWh consumed</span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={160}>
          <AreaChart
            data={hourData}
            margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#1f6feb" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#1f6feb" stopOpacity={0}   />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
            <XAxis
              dataKey="minute"
              tick={{ fill: "#000000", fontSize: 9 }}
              tickLine={false}
              axisLine={{ stroke: "#30363d" }}
              interval={9}
            />
            <YAxis
              tick={{ fill: "#000000", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              domain={["auto", "auto"]}
              tickFormatter={(v) => `${v}kW`}
            />
            <Tooltip content={<HourTooltip />} />
            <Area
              type="monotone"
              dataKey="load"
              stroke="#1f6feb"
              strokeWidth={2}
              fill="url(#loadGrad)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ── Today summary row ──────────────────────────────────────────────── */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <StatCard
          label="Energy Today"
          value={today.today_total_kwh}
          unit="kWh"
          sub="Since midnight"
          accentColor="#050708"
          icon="📊"
        />
        <StatCard
          label="Appliances On"
          value={mockAppliances.filter((a) => a.status === "on").length}
          unit={`of ${mockAppliances.length}`}
          sub={`Total draw: ${(totalApplianceW / 1000).toFixed(2)} kW`}
          accentColor="#115e1f"
          icon="🔌"
        />
        <StatCard
          label="Projected Monthly"
          value={`₹${today.projected_monthly_inr.toFixed(0)}`}
          sub={`Based on day ${today.days_in_billing_cycle} usage`}
          accentColor={
            today.projected_monthly_inr > 3000 ? "#e40c09" : "#d29922"
          }
          icon="📈"
        />
      </div>

      {/* ── Smart appliances ───────────────────────────────────────────────── */}
      <div style={{ marginBottom: 24 }}>
        <p className="section-title">Smart Appliances & Plugs</p>
        <div className="grid-3">
          {mockAppliances.map((appliance) => (
            <ApplianceCard key={appliance.id} appliance={appliance} />
          ))}
        </div>
      </div>

      {/* ── Tomorrow's commitment ──────────────────────────────────────────── */}
      <CommitmentForm />
    </div>
  );
}

const tooltipStyles = {
  box: {
    background: "#1c2128",
    border: "1px solid #30363d",
    borderRadius: 8,
    padding: "8px 12px",
    fontSize: 12,
  },
  label: {
    color: "#8b949e",
    marginBottom: 4,
    fontSize: 11,
  },
};

const styles = {
  pageHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
    flexWrap: "wrap",
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: "#070708",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    fontSize: 13,
    color: "#000000",
    marginTop: 4,
  },
  meterId: {
    color: "#1f6feb",
    fontWeight: 600,
    fontFamily: "monospace",
  },
  liveChip: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 11,
    fontWeight: 700,
    color: "#2ea043",
    letterSpacing: "0.1em",
    backgroundColor: "rgba(46,160,67,0.1)",
    border: "1px solid rgba(46,160,67,0.25)",
    borderRadius: 20,
    padding: "4px 12px",
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    backgroundColor: "#2ea043",
    display: "inline-block",
    boxShadow: "0 0 6px #2ea043",
  },
  chartHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    flexWrap: "wrap",
    gap: 8,
  },
  hourStat: {
    fontSize: 13,
    color: "#8b949e",
  },
  hourStatValue: {
    fontWeight: 700,
    color: "#1f6feb",
  },
  hourStatUnit: {
    color: "#8b949e",
  },
};