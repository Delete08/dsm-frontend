// components/CommitmentForm.jsx
// Tomorrow's energy commitment form.
// Always visible, but locked after 22:00 local time.
// On submit, POSTs to /api/dsm/run with a minimal DSM payload
// built around this consumer's meter_id and committed kWh.

import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { mockTariff } from "../mock/mockData";

function isLocked() {
  return new Date().getHours() >= 22;
}

function getTomorrowDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// Builds a minimal DSM run payload the backend solver expects.
// Distributes committed kWh across 24 hours using a realistic
// residential load profile shape.
function buildDSMPayload(meter_id, committed_kwh) {
  // Residential profile weights (24 hours)
  const profile = [
    0.02, 0.02, 0.02, 0.02, 0.02, 0.03,
    0.04, 0.06, 0.07, 0.05, 0.04, 0.04,
    0.04, 0.03, 0.03, 0.04, 0.05, 0.07,
    0.08, 0.07, 0.06, 0.05, 0.04, 0.03,
  ];
  const total_weight = profile.reduce((a, b) => a + b, 0);
  const hourly_demand = profile.map((w) =>
    parseFloat(((w / total_weight) * committed_kwh).toFixed(3))
  );

  return {
    customers: [
      {
        meter_id,
        committed_kwh,
        hourly_demand_kwh: hourly_demand,
        tariff_peak_rs: mockTariff.peak_rate_inr,
        tariff_offpeak_rs: mockTariff.offpeak_rate_inr,
      },
    ],
    planning_horizon_hours: 24,
    dsm_incentive_rate_rs_per_kwh: 3.0,
    dsm_penalty_rate_rs_per_kwh: 5.0,
  };
}

export default function CommitmentForm() {
  const { auth } = useAuth();
  const [committed, setCommitted] = useState("");
  const [note, setNote] = useState("");
  const [locked, setLocked] = useState(isLocked());
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // last submission result
  const [error, setError] = useState("");

  // Recheck lock status every minute
  useEffect(() => {
    const interval = setInterval(() => setLocked(isLocked()), 60000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const val = parseFloat(committed);
    if (isNaN(val) || val <= 0 || val > 100) {
      setError("Please enter a valid commitment between 0.1 and 100 kWh.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildDSMPayload(auth.meter_id, val);
      const res = await api.post("/api/dsm/run", payload);
      const customerResult = res.data.customers?.find(
        (c) => c.meter_id === auth.meter_id
      );
      setResult({
        run_id: res.data.run_id,
        committed_kwh: val,
        status: res.data.status,
        net_bill_inr: customerResult?.net_bill_rs ?? null,
        incentives: customerResult?.incentives_earned_rs ?? null,
      });
      setCommitted("");
      setNote("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to submit commitment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      {/* Header */}
      <div style={styles.header}>
        <div>
          <p className="section-title" style={{ marginBottom: 2 }}>
            Tomorrow's Energy Commitment
          </p>
          <p style={styles.dateText}>{getTomorrowDate()}</p>
        </div>
        <div style={styles.deadlineBadge}>
          <span style={styles.deadlineIcon}>🕙</span>
          <span style={styles.deadlineText}>Deadline: 10:00 PM today</span>
        </div>
      </div>

      {/* Locked banner */}
      {locked && (
        <div className="locked-banner">
          🔒 Commitment window has closed for today (after 10 PM).
          Please submit tomorrow's commitment before 10 PM tomorrow.
        </div>
      )}

      {/* Success result */}
      {result && (
        <div style={styles.successBox}>
          <span style={styles.successIcon}>✅</span>
          <div>
            <p style={styles.successTitle}>
              Commitment submitted — Run #{result.run_id}
            </p>
            <p style={styles.successSub}>
              You committed{" "}
              <strong style={{ color: "#e6edf3" }}>
                {result.committed_kwh} kWh
              </strong>{" "}
              for tomorrow.
              {result.net_bill_inr !== null && (
                <>
                  {" "}Estimated bill:{" "}
                  <strong style={{ color: "#e6edf3" }}>
                    ₹{result.net_bill_inr.toFixed(2)}
                  </strong>
                  .
                </>
              )}
              {result.incentives !== null && result.incentives > 0 && (
                <>
                  {" "}Potential incentive:{" "}
                  <strong style={{ color: "#2ea043" }}>
                    ₹{result.incentives.toFixed(2)}
                  </strong>
                  .
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate>
        <div style={styles.formRow}>
          {/* Committed kWh input */}
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label htmlFor="committed_kwh">
              Estimated consumption tomorrow (kWh)
            </label>
            <input
              id="committed_kwh"
              type="number"
              min="0.1"
              max="100"
              step="0.1"
              value={committed}
              onChange={(e) => setCommitted(e.target.value)}
              placeholder="e.g. 12.5"
              disabled={locked || submitting}
            />
          </div>

          {/* Optional note */}
          <div className="form-group" style={{ flex: 2, marginBottom: 0 }}>
            <label htmlFor="commitment_note">
              Note (optional — e.g. guests, AC usage expected)
            </label>
            <input
              id="commitment_note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any reason for higher/lower than usual usage..."
              disabled={locked || submitting}
            />
          </div>
        </div>

        {error && (
          <p className="error-msg" style={{ marginTop: 10 }}>
            {error}
          </p>
        )}

        {/* Helper text */}
        <div style={styles.helperRow}>
          <p style={styles.helperText}>
            💡 Accurate commitments earn DSM incentives. Deviations beyond
            ±20% may attract penalties.
          </p>
          <button
            type="submit"
            className="btn btn-success"
            disabled={locked || submitting || !committed}
            style={{ flexShrink: 0 }}
          >
            {submitting ? "Submitting…" : "Submit Commitment"}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 10,
  },
  dateText: {
    fontSize: 13,
    color: "#8b949e",
    marginTop: 2,
  },
  deadlineBadge: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(210,153,34,0.1)",
    border: "1px solid rgba(210,153,34,0.25)",
    borderRadius: 6,
    padding: "5px 12px",
  },
  deadlineIcon: {
    fontSize: 14,
  },
  deadlineText: {
    fontSize: 12,
    color: "#d29922",
    fontWeight: 500,
  },
  successBox: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    backgroundColor: "rgba(46,160,67,0.08)",
    border: "1px solid rgba(46,160,67,0.25)",
    borderRadius: 8,
    padding: "12px 14px",
    marginBottom: 16,
  },
  successIcon: {
    fontSize: 18,
    flexShrink: 0,
  },
  successTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: "#2ea043",
    marginBottom: 4,
  },
  successSub: {
    fontSize: 13,
    color: "#8b949e",
    lineHeight: 1.5,
  },
  formRow: {
    display: "flex",
    gap: 16,
    flexWrap: "wrap",
    alignItems: "flex-end",
    marginBottom: 12,
  },
  helperRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    flexWrap: "wrap",
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: "#8b949e",
    lineHeight: 1.5,
    flex: 1,
  },
};