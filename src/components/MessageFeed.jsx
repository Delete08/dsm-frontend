// components/MessageFeed.jsx
// Displays operator messages derived from the DSM backend.
// Messages are generated from ui_dashboard_status and incentive/penalty
// values returned per customer from /api/dsm/runs/{run_id}/customers/{meter_id}.
// Falls back to mock messages if no real runs exist yet.

import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { mockMessages } from "../mock/mockData";

// Maps ui_dashboard_status → icon + type
const STATUS_META = {
  on_track: {
    icon: "✅",
    type: "success",
    color: "#2ea043",
    bgColor: "rgba(46,160,67,0.08)",
    borderColor: "rgba(46,160,67,0.2)",
  },
  over_consumed: {
    icon: "⚠️",
    type: "warning",
    color: "#d29922",
    bgColor: "rgba(210,153,34,0.08)",
    borderColor: "rgba(210,153,34,0.2)",
  },
  penalty_applied: {
    icon: "❌",
    type: "error",
    color: "#da3633",
    bgColor: "rgba(218,54,51,0.08)",
    borderColor: "rgba(218,54,51,0.2)",
  },
  under_consumed: {
    icon: "ℹ️",
    type: "info",
    color: "#1f6feb",
    bgColor: "rgba(31,111,235,0.08)",
    borderColor: "rgba(31,111,235,0.2)",
  },
  incentive_earned: {
    icon: "🎉",
    type: "success",
    color: "#2ea043",
    bgColor: "rgba(46,160,67,0.08)",
    borderColor: "rgba(46,160,67,0.2)",
  },
};

const DEFAULT_META = {
  icon: "💬",
  type: "info",
  color: "#8b949e",
  bgColor: "rgba(139,148,158,0.08)",
  borderColor: "rgba(139,148,158,0.2)",
};

// Builds a human-readable message from DSM run customer data
function buildMessage(run, customer) {
  const date = new Date(run.created_at).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const status = customer.ui_dashboard_status;
  const incentive = customer.incentives_earned_rs ?? 0;
  const penalty = customer.final_penalty_charged_rs ?? 0;
  const satisfaction = customer.satisfaction_percent ?? null;

  switch (status) {
    case "on_track":
      return `[${date}] You are consuming as committed. ${
        incentive > 0
          ? `You are on track to earn ₹${incentive.toFixed(2)} in DSM incentives.`
          : "Keep it up to earn incentives!"
      }`;

    case "incentive_earned":
      return `[${date}] Great job! You earned ₹${incentive.toFixed(2)} in DSM incentives for staying within your committed usage.`;

    case "over_consumed":
      return `[${date}] Your usage on ${date} exceeded your commitment. ${
        penalty > 0
          ? `A penalty of ₹${penalty.toFixed(2)} has been applied.`
          : "Further mismatch may attract penalties."
      } ${
        satisfaction !== null
          ? `Satisfaction score: ${satisfaction.toFixed(1)}%.`
          : ""
      }`;

    case "penalty_applied":
      return `[${date}] A DSM penalty of ₹${penalty.toFixed(2)} has been applied due to significant deviation from your committed usage. Staying within ±20% of your commitment avoids penalties.`;

    case "under_consumed":
      return `[${date}] Your actual usage was below your commitment on ${date}. While no penalty applies, accurate commitments help earn higher incentives.`;

    default:
      return `[${date}] DSM run completed. Net bill: ₹${
        customer.net_bill_rs?.toFixed(2) ?? "N/A"
      }.`;
  }
}

function formatTimestamp(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function MessageFeed() {
  const { auth } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const runsRes = await api.get("/api/dsm/runs");
        const runs = runsRes.data;

        if (!runs || runs.length === 0) {
          setMessages(mockMessages);
          setLoading(false);
          return;
        }

        // Fetch per-customer data for each run
        const msgs = await Promise.all(
          runs.slice(0, 20).map(async (run) => {
            try {
              const custRes = await api.get(
                `/api/dsm/runs/${run.run_id}/customers/${auth.meter_id}`
              );
              return {
                id: run.run_id,
                timestamp: run.created_at,
                status: custRes.data.ui_dashboard_status ?? "info",
                text: buildMessage(run, custRes.data),
              };
            } catch {
              return null;
            }
          })
        );

        const valid = msgs.filter(Boolean).reverse(); // newest first
        setMessages(valid.length > 0 ? valid : mockMessages);
      } catch {
        setMessages(mockMessages);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [auth.meter_id]);

  if (loading) {
    return (
      <div className="card">
        <p className="section-title">Messages from Operator</p>
        <p style={styles.loading}>Loading messages…</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div style={styles.header}>
        <p className="section-title" style={{ marginBottom: 0 }}>
          Messages from Operator
        </p>
        <span style={styles.countBadge}>
          {messages.length} message{messages.length !== 1 ? "s" : ""}
        </span>
      </div>

      {messages.length === 0 ? (
        <p style={styles.empty}>No messages yet. Submit your first commitment to get started.</p>
      ) : (
        <div>
          {messages.map((msg) => {
            const meta =
              STATUS_META[msg.status] ??
              STATUS_META[msg.type] ??
              DEFAULT_META;

            return (
              <div
                key={msg.id}
                className="message-item"
                style={{
                  backgroundColor: meta.bgColor,
                  borderLeft: `3px solid ${meta.color}`,
                  borderBottom: "1px solid #30363d",
                  padding: "12px 14px",
                  marginBottom: 8,
                  borderRadius: 6,
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                }}
              >
                <span style={{ fontSize: 18, flexShrink: 0, marginTop: 2 }}>
                  {meta.icon}
                </span>
                <div style={{ flex: 1 }}>
                  <p style={styles.msgTime}>{formatTimestamp(msg.timestamp)}</p>
                  <p style={styles.msgText}>{msg.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  countBadge: {
    fontSize: 12,
    color: "#8b949e",
    backgroundColor: "#1c2128",
    border: "1px solid #30363d",
    borderRadius: 12,
    padding: "2px 10px",
  },
  loading: {
    fontSize: 13,
    color: "#8b949e",
    padding: "20px 0",
    textAlign: "center",
  },
  empty: {
    fontSize: 13,
    color: "#484f58",
    padding: "16px 0",
    textAlign: "center",
  },
  msgTime: {
    fontSize: 11,
    color: "#484f58",
    marginBottom: 4,
    fontWeight: 500,
  },
  msgText: {
    fontSize: 13,
    color: "#e6edf3",
    lineHeight: 1.6,
  },
};