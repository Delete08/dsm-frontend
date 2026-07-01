// components/ScoreGauge.jsx
// Circular SVG gauge showing the consumer's DSM performance score (0–100).
// Color transitions: red (0–40) → amber (40–70) → green (70–100).
// Shows the numeric score in the centre of the ring.

import React from "react";

function scoreColor(score) {
  if (score >= 70) return "#2ea043";
  if (score >= 40) return "#d29922";
  return "#da3633";
}

function scoreLabel(score) {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Fair";
  if (score >= 30) return "Poor";
  return "Critical";
}

export default function ScoreGauge({ score = 0, size = 180 }) {
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));

  // We use 75% of the circle for the arc (starts at ~202.5°, ends at ~337.5°)
  // so it looks like a speedometer-style gauge with a gap at the bottom.
  const ARC_FRACTION = 0.75;
  const arcLength = circumference * ARC_FRACTION;
  const fillLength = (clampedScore / 100) * arcLength;
  const gapLength = circumference - arcLength;

  // Rotation: start at bottom-left (135°)
  const rotation = 135;

  const color = scoreColor(clampedScore);
  const label = scoreLabel(clampedScore);

  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="score-ring-wrapper">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ overflow: "visible" }}
      >
        {/* Background track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#30363d"
          strokeWidth={14}
          strokeDasharray={`${arcLength} ${gapLength}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${cx} ${cy})`}
        />

        {/* Filled arc */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={14}
          strokeDasharray={`${fillLength} ${circumference - fillLength}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${cx} ${cy})`}
          style={{ transition: "stroke-dasharray 0.8s ease, stroke 0.4s ease" }}
        />

        {/* Score number */}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize={size * 0.22}
          fontWeight="700"
          fontFamily="Inter, Segoe UI, sans-serif"
          style={{ transition: "fill 0.4s ease" }}
        >
          {clampedScore}
        </text>

        {/* "/100" sub-label */}
        <text
          x={cx}
          y={cy + size * 0.14}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#8b949e"
          fontSize={size * 0.09}
          fontFamily="Inter, Segoe UI, sans-serif"
        >
          / 100
        </text>
      </svg>

      {/* Performance label below gauge */}
      <div style={styles.labelBox(color)}>
        <span style={{ ...styles.label, color }}>{label}</span>
      </div>

      {/* Tick marks: 0, 50, 100 */}
      <div style={styles.tickRow}>
        <span style={styles.tick}>0</span>
        <span style={styles.tick}>50</span>
        <span style={styles.tick}>100</span>
      </div>
    </div>
  );
}

const styles = {
  labelBox: (color) => ({
    display: "inline-flex",
    alignItems: "center",
    backgroundColor: `${color}14`,
    border: `1px solid ${color}44`,
    borderRadius: 20,
    padding: "3px 14px",
    marginTop: -4,
  }),
  label: {
    fontSize: 13,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  tickRow: {
    display: "flex",
    justifyContent: "space-between",
    width: "80%",
    marginTop: 4,
  },
  tick: {
    fontSize: 10,
    color: "#484f58",
    fontFamily: "monospace",
  },
};