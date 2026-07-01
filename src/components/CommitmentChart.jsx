// components/CommitmentChart.jsx
// Bar + line chart comparing committed vs actual energy (kWh) per day.
// Default view: last 3 days. Expandable to last 30 days.
// Data comes from real DSM runs fetched from the backend,
// with fallback to mock data if no runs exist yet.

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { mockCommitmentHistory } from "../mock/mockData";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  const committed = payload.find((p) => p.dataKey === "committed")?.value;
  const actual    = payload.find((p) => p.dataKey === "actual")?.value;
  const diff      = actual != null && committed != null
    ? parseFloat((actual - committed).toFixed(2))
    : null;

  const diffColor = diff === null ? "#8b949e"
    : Math.abs(diff) <= committed * 0.2 ? "#2ea043"
    : diff > 0 ? "#da3633"
    : "#1f6feb";

  return (
    <div style={tooltipStyles.box}>
      <p style={tooltipStyles.label}>{label}</p>
      {committed != null && (
        <p style={{ color: "#1f6feb", fontSize: 13 }}>
          Committed: {committed} kWh
        </p>
      )}
      {actual != null && (
        <p style={{ color: "#e6edf3", fontSize: 13 }}>
          Actual: {actual} kWh
        </p>
      )}
      {diff !== null && (
        <p style={{ color: diffColor, fontSize: 12, marginTop: 4 }}>
          {diff > 0 ? `+${diff}` : diff} kWh vs commitment
          {Math.abs(diff) <= (committed ?? 0) * 0.2
            ? " ✓ Within ±20%"
            : diff > 0
            ? " ⚠ Over-consumed"
            : " ℹ Under-consumed"}
        </p>
      )}
    </div>
  );
};

export default function CommitmentChart() {
  const { auth } = useAuth();
  const [allData, setAllData]   = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const fetchRuns = async () => {
      try {
        // Get all DSM runs
        const runsRes = await api.get("/api/dsm/runs");
        const runs = runsRes.data;

        if (!runs || runs.length === 0) {
          setAllData(mockCommitmentHistory);
          setLoading(false);
          return;
        }

        // For each run, get this consumer's result
        const points = await Promise.all(
          runs.slice(0, 30).map(async (run) => {
            try {
              const custRes = await api.get(
                `/api/dsm/runs/${run.run_id}/customers/${auth.meter_id}`
              );
              const fullRun = await api.get(`/api/dsm/runs/${run.run_id}`);
              const custFull = fullRun.data.customers?.find(
                (c) => c.meter_id === auth.meter_id
              );

              const date = new Date(run.created_at);
              return {
                date: date.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                }),
                committed: custFull?.committed_kwh ?? null,
                actual:    custFull?.actual_kwh    ?? null,
              };
            } catch {
              return null;
            }
          })
        );

        const validPoints = points
          .filter(Boolean)
          .reverse(); // oldest first

        setAllData(validPoints.length > 0 ? validPoints : mockCommitmentHistory);
      } catch {
        setAllData(mockCommitmentHistory);
      } finally {
        setLoading(false);
      }
    };

    fetchRuns();
  }, [auth.meter_id]);

  const displayData = expanded ? allData : allData.slice(-3);

  return (
    <div className="card">
      {/* Header */}
      <div style={styles.header}>
        <div>
          <p className="section-title" style={{ marginBottom: 2 }}>
            Commitment vs Actual Usage
          </p>
          <p style={styles.subText}>
            {expanded ? "Last 30 days" : "Last 3 days"} ·{" "}
            <span style={styles.tolerance}>±20% tolerance band</span>
          </p>
        </div>
        <button
          className="btn btn-ghost"
          style={{ fontSize: 12, padding: "5px 12px" }}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show Last 3 Days" : "Show Last 30 Days"}
        </button>
      </div>

      {/* Loading */}
      {loading ? (
        <div style={styles.loading}>Loading commitment data…</div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart
            data={displayData}
            margin={{ top: 8, right: 16, left: -10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#8b949e", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#30363d" }}
            />
            <YAxis
              tick={{ fill: "#8b949e", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "#8b949e", paddingTop: 8 }}
            />
            {/* Committed as bars */}
            <Bar
              dataKey="committed"
              name="Committed (kWh)"
              fill="#1f6feb"
              opacity={0.5}
              radius={[4, 4, 0, 0]}
            />
            {/* Actual as line on top */}
            <Line
              type="monotone"
              dataKey="actual"
              name="Actual (kWh)"
              stroke="#e6edf3"
              strokeWidth={2}
              dot={{ r: 4, fill: "#e6edf3", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      )}

      {/* Legend explanation */}
      <div style={styles.legendNote}>
        <span style={styles.legendItem("#da3633")}>
          ● Over by &gt;20% → Penalty
        </span>
        <span style={styles.legendItem("#2ea043")}>
          ● Within ±20% → Incentive eligible
        </span>
        <span style={styles.legendItem("#1f6feb")}>
          ● Under by &gt;20% → No incentive
        </span>
      </div>
    </div>
  );
}

const tooltipStyles = {
  box: {
    background: "#1c2128",
    border: "1px solid #30363d",
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: 13,
  },
  label: {
    color: "#8b949e",
    marginBottom: 6,
    fontSize: 12,
    fontWeight: 600,
  },
};

const styles = {
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 8,
  },
  subText: {
    fontSize: 12,
    color: "#8b949e",
    marginTop: 2,
  },
  tolerance: {
    color: "#d29922",
    fontWeight: 500,
  },
  loading: {
    padding: "40px 0",
    textAlign: "center",
    color: "#8b949e",
    fontSize: 13,
  },
  legendNote: {
    display: "flex",
    gap: 16,
    flexWrap: "wrap",
    marginTop: 12,
    paddingTop: 10,
    borderTop: "1px solid #30363d",
  },
  legendItem: (color) => ({
    fontSize: 11,
    color,
    fontWeight: 500,
  }),
};