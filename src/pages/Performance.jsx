// pages/Performance.jsx
// DSM Performance page.
// Sections:
//   1. Score gauge + numeric score
//   2. Incentives earned / penalties / net bill cards
//   3. Commitment vs actual chart (3 days → 30 days)
//   4. Operator messages feed

import React, { useState, useEffect } from "react";
import ScoreGauge from "../components/ScoreGauge";
import CommitmentChart from "../components/CommitmentChart";
import MessageFeed from "../components/MessageFeed";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { mockPerformance } from "../mock/mockData";

export default function Performance() {
  const { auth } = useAuth();
  const [perf, setPerf] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        // Get most recent DSM run
        const runsRes = await api.get("/api/dsm/runs");
        const runs = runsRes.data;

        if (!runs || runs.length === 0) {
          setPerf(mockPerformance);
          setLoading(false);
          return;
        }

        // Get this consumer's result from the latest run
        const latestRun = runs[0];
        const custRes = await api.get(
          `/api/dsm/runs/${latestRun.run_id}/customers/${auth.meter_id}`
        );

        setPerf({
          meter_id: auth.meter_id,
          score: Math.round(custRes.data.satisfaction_percent ?? 0),
          incentives_earned_inr: custRes.data.incentives_earned_rs ?? 0,
          penalties_inr: custRes.data.final_penalty_charged_rs ?? 0,
          net_bill_inr: custRes.data.net_bill_rs ?? 0,
          satisfaction_percent: custRes.data.satisfaction_percent ?? 0,
          ui_dashboard_status: custRes.data.ui_dashboard_status ?? "info",
        });
      } catch {
        setPerf(mockPerformance);
      } finally {
        setLoading(false);
      }
    };

    fetchPerformance();
  }, [auth.meter_id]);

  const score = perf?.score ?? 0;

  const statusMeta = {
    on_track:        { label: "On Track",        color: "#2ea043", bg: "rgba(46,160,67,0.1)"   },
    incentive_earned:{ label: "Incentive Earned", color: "#2ea043", bg: "rgba(46,160,67,0.1)"   },
    over_consumed:   { label: "Over Consumed",    color: "#d29922", bg: "rgba(210,153,34,0.1)"  },
    penalty_applied: { label: "Penalty Applied",  color: "#da3633", bg: "rgba(218,54,51,0.1)"   },
    under_consumed:  { label: "Under Consumed",   color: "#1f6feb", bg: "rgba(31,111,235,0.1)"  },
  };
  const status = statusMeta[perf?.ui_dashboard_status] ?? statusMeta.on_track;

  return (
    <div className="page">
      {/* ── Page header ────────────────────────────────────────────────────── */}
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.title}>DSM Performance</h2>
          <p style={styles.subtitle}>
            Your demand-side management score, incentives, and commitment
            history · Meter{" "}
            <span style={styles.meterId}>{auth?.meter_id}</span>
          </p>
        </div>
        {perf && (
          <div
            style={{
              ...styles.statusChip,
              backgroundColor: status.bg,
              borderColor: `${status.color}44`,
              color: status.color,
            }}
          >
            {status.label}
          </div>
        )}
      </div>

      {/* ── Score + metrics row ────────────────────────────────────────────── */}
      <div style={styles.topRow}>
        {/* Gauge */}
        <div className="card" style={styles.gaugeCard}>
          <p className="section-title" style={{ textAlign: "center" }}>
            Performance Score
          </p>
          {loading ? (
            <div style={styles.gaugeLoading}>Loading…</div>
          ) : (
            <ScoreGauge score={score} size={200} />
          )}
          <p style={styles.gaugeNote}>
            Based on commitment accuracy across all DSM runs
          </p>
        </div>

        {/* Metric cards */}
        <div style={styles.metricGrid}>
          <div
            className="perf-card"
            style={{ borderTop: "3px solid #2ea043" }}
          >
            <span className="perf-label">Incentives Earned</span>
            <span className="perf-value" style={{ color: "#2ea043" }}>
              {loading ? "—" : `₹${(perf?.incentives_earned_inr ?? 0).toFixed(2)}`}
            </span>
            <span className="perf-sub">This billing cycle</span>
          </div>

          <div
            className="perf-card"
            style={{ borderTop: "3px solid #da3633" }}
          >
            <span className="perf-label">Penalties Applied</span>
            <span className="perf-value" style={{ color: "#da3633" }}>
              {loading ? "—" : `₹${(perf?.penalties_inr ?? 0).toFixed(2)}`}
            </span>
            <span className="perf-sub">Due to excess deviation</span>
          </div>

          <div
            className="perf-card"
            style={{ borderTop: "3px solid #1f6feb" }}
          >
            <span className="perf-label">Net Bill (Latest Run)</span>
            <span className="perf-value" style={{ color: "#1f6feb" }}>
              {loading ? "—" : `₹${(perf?.net_bill_inr ?? 0).toFixed(2)}`}
            </span>
            <span className="perf-sub">After incentives & penalties</span>
          </div>

          <div
            className="perf-card"
            style={{ borderTop: "3px solid #d29922" }}
          >
            <span className="perf-label">Satisfaction Score</span>
            <span className="perf-value" style={{ color: "#d29922" }}>
              {loading ? "—" : `${(perf?.satisfaction_percent ?? 0).toFixed(1)}%`}
            </span>
            <span className="perf-sub">DSM solver output</span>
          </div>

          {/* How scoring works info */}
          <div
            className="perf-card"
            style={{
              gridColumn: "span 2",
              backgroundColor: "rgba(31,111,235,0.05)",
              borderColor: "rgba(31,111,235,0.2)",
            }}
          >
            <span className="perf-label">How Your Score Works</span>
            <div style={styles.scoringList}>
              <p style={styles.scoringItem}>
                <span style={{ color: "#2ea043" }}>✓</span>{" "}
                Within ±20% of commitment → Incentive + score boost
              </p>
              <p style={styles.scoringItem}>
                <span style={{ color: "#d29922" }}>~</span>{" "}
                20–40% deviation → No incentive, no penalty
              </p>
              <p style={styles.scoringItem}>
                <span style={{ color: "#da3633" }}>✗</span>{" "}
                &gt;40% deviation → Penalty applied, score drops
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Commitment vs Actual chart ─────────────────────────────────────── */}
      <div style={{ marginTop: 24 }}>
        <CommitmentChart />
      </div>

      {/* ── Operator messages ──────────────────────────────────────────────── */}
      <div style={{ marginTop: 24 }}>
        <MessageFeed />
      </div>
    </div>
  );
}

const styles = {
  pageHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 24,
    flexWrap: "wrap",
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: "#040505",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    fontSize: 13,
    color: "#000000",
    marginTop: 4,
    maxWidth: 540,
  },
  meterId: {
    color: "#1f6feb",
    fontWeight: 600,
    fontFamily: "monospace",
  },
  statusChip: {
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid",
    borderRadius: 20,
    padding: "5px 16px",
    fontSize: 13,
    fontWeight: 600,
    flexShrink: 0,
  },
  topRow: {
    display: "grid",
    gridTemplateColumns: "240px 1fr",
    gap: 20,
    alignItems: "start",
  },
  gaugeCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
    padding: "24px 16px",
  },
  gaugeLoading: {
    height: 200,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#000000",
    fontSize: 13,
  },
  gaugeNote: {
    fontSize: 11,
    color: "#000000",
    textAlign: "center",
    lineHeight: 1.4,
  },
  metricGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: 14,
  },
  scoringList: {
    marginTop: 6,
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  scoringItem: {
    fontSize: 12,
    color: "#060708",
    lineHeight: 1.4,
  },
};