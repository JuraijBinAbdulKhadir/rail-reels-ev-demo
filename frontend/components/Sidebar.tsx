"use client";

import { useEffect, useState } from "react";

type Props = {
  metrics: {
    total_stations: number;
    dc_fast: number;
    operators: number;
    countries: number;
  };
  onRefresh?: () => void;
  topOperators?: {
    operator_name?: string;
    operator_id?: string | number;
    count: number;
  }[];
  /** Station data passed from a map marker click — triggers the panel open */
  selectedStation?: {
    name?: string;
    operator?: string;
    power?: number;
    level?: string | number;
    status?: string;
    lat?: number;
    lng?: number;
  } | null;
  /** Callback to close panel from outside */
  onClose?: () => void;
  /** Controls panel visibility */
  isOpen: boolean;
};

// ─── Metric Card ─────────────────────────────────────────────────────────────
function MetricCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-sm p-3 border ${
        accent
          ? "border-[#F59E0B]/30 bg-[#F59E0B]/5"
          : "border-[#0F1E33] bg-[#03060F]/60"
      }`}
    >
      <p className="text-[9px] tracking-widest text-[#4A5F7A] uppercase font-mono mb-1">
        {label}
      </p>
      <p
        className={`text-lg font-bold font-mono tabular-nums ${
          accent ? "text-[#F59E0B]" : "text-[#F1F5F9]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

// ─── Operator Row ─────────────────────────────────────────────────────────────
function OperatorRow({
  name,
  count,
  rank,
}: {
  name: string;
  count: number;
  rank: number;
}) {
  const maxWidth = 100;
  const barWidth = Math.min((count / 5000) * maxWidth, maxWidth);

  return (
    <div className="flex items-center gap-2 py-1.5 border-b border-[#0F1E33] last:border-0">
      <span className="text-[9px] font-mono text-[#4A5F7A] w-4 shrink-0">
        {rank.toString().padStart(2, "0")}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-[#94A3B8] truncate font-mono">{name}</p>
        <div className="mt-0.5 h-0.5 bg-[#0F1E33] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#F59E0B]/60 rounded-full"
            style={{ width: `${barWidth}%` }}
          />
        </div>
      </div>
      <span className="text-[10px] font-mono text-[#F59E0B] shrink-0 tabular-nums">
        {count.toLocaleString()}
      </span>
    </div>
  );
}

// ─── Main Sidebar (Slide-over Panel) ─────────────────────────────────────────
export function Sidebar({
  metrics,
  onRefresh,
  topOperators = [],
  selectedStation = null,
  onClose,
  isOpen,
}: Props) {
  const API = process.env.NEXT_PUBLIC_API_BASE_URL;

  const [localOperators, setLocalOperators] = useState<
    { operator_name?: string; operator_id?: string | number; count: number }[]
  >([]);

  const [animating, setAnimating] = useState(false);
  const [visible, setVisible] = useState(false);

  // Handle open/close animation
  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      setAnimating(false);
    } else if (visible) {
      setAnimating(true);
      const t = setTimeout(() => {
        setVisible(false);
        setAnimating(false);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (topOperators.length > 0) return;

    const fetchOperators = async () => {
      try {
        const res = await fetch(`${API}/api/top-operators`);
        if (!res.ok) { setLocalOperators([]); return; }
        const data = await res.json();
        setLocalOperators(Array.isArray(data) ? data : []);
      } catch {
        setLocalOperators([]);
      }
    };

    fetchOperators();
  }, [topOperators]);

  const operatorsToShow = topOperators.length > 0 ? topOperators : localOperators;
  const unknownOperator = operatorsToShow.find((op) => String(op.operator_id) === "0");
  const validOperators = operatorsToShow
    .filter((op) => String(op.operator_id) !== "0")
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
  const finalOperators = unknownOperator
    ? [{ ...unknownOperator, operator_name: "Independent" }, ...validOperators]
    : validOperators;

  if (!visible) return null;

  return (
    <>
      {/* Translucent backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <aside
        className={`fixed top-0 right-0 h-full w-[380px] z-50 flex flex-col bg-[#080D1A] border-l border-[#0F1E33] shadow-2xl shadow-black/60 ${
          animating ? "panel-exit" : "panel-enter"
        }`}
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#0F1E33] shrink-0">
          <div>
            <p className="text-[9px] tracking-[0.25em] text-[#F59E0B]/60 uppercase font-mono">
              RAIL INTELLIGENCE
            </p>
            <h2 className="text-sm font-semibold text-[#F1F5F9] mt-0.5 font-mono">
              {selectedStation ? "Station Detail" : "Network Overview"}
            </h2>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-sm border border-[#0F1E33] text-[#4A5F7A] hover:border-[#F59E0B]/40 hover:text-[#F59E0B] transition-all duration-150"
            aria-label="Close panel"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Amber top accent line */}
        <div className="h-px w-full bg-gradient-to-r from-[#F59E0B]/60 via-[#F59E0B]/20 to-transparent shrink-0" />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">

          {/* ── Selected Station Detail ── */}
          {selectedStation && (
            <div className="mb-6 p-4 rounded-sm border border-[#F59E0B]/20 bg-[#F59E0B]/5">
              <p className="text-[9px] tracking-widest text-[#F59E0B]/60 uppercase font-mono mb-2">
                SELECTED NODE
              </p>
              <h3 className="text-sm font-bold text-[#F1F5F9] font-mono mb-3">
                {selectedStation.name || "Unknown Station"}
              </h3>
              <div className="space-y-1.5">
                {selectedStation.operator && (
                  <DetailRow label="Operator" value={selectedStation.operator} />
                )}
                {selectedStation.power && (
                  <DetailRow label="Max Power" value={`${selectedStation.power} kW`} />
                )}
                {selectedStation.level && (
                  <DetailRow label="Level" value={String(selectedStation.level)} />
                )}
                {selectedStation.status && (
                  <DetailRow
                    label="Status"
                    value={selectedStation.status}
                    highlight={selectedStation.status === "Operational"}
                  />
                )}
                {selectedStation.lat !== undefined && (
                  <DetailRow
                    label="Coordinates"
                    value={`${selectedStation.lat?.toFixed(4)}, ${selectedStation.lng?.toFixed(4)}`}
                  />
                )}
              </div>
            </div>
          )}

          {/* ── SECTION A — Metrics ── */}
          <div className="mb-7">
            <p className="text-[9px] tracking-[0.25em] text-[#4A5F7A] uppercase mb-3 font-mono">
              SECTION A — GLOBAL METRICS
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <MetricCard
                label="Total Stations"
                value={(metrics.total_stations ?? 0).toLocaleString()}
                accent
              />
              <MetricCard
                label="Public Nodes"
                value={(metrics.dc_fast ?? 0).toLocaleString()}
              />
              <MetricCard
                label="Operators"
                value={(metrics.operators ?? 0).toLocaleString()}
              />
              <MetricCard
                label="Countries"
                value={(metrics.countries ?? 0).toLocaleString()}
              />
            </div>
          </div>

          {/* ── SECTION B — Top Operators ── */}
          {finalOperators.length > 0 && (
            <div className="mb-7 border-t border-[#0F1E33] pt-5">
              <p className="text-[9px] tracking-[0.25em] text-[#4A5F7A] uppercase mb-3 font-mono">
                SECTION B — TOP OPERATORS
              </p>
              <div>
                {finalOperators.slice(0, 8).map((op, i) => (
                  <OperatorRow
                    key={op.operator_id ?? i}
                    rank={i + 1}
                    name={op.operator_name || "Unknown"}
                    count={op.count}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── Refresh ── */}
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="w-full mt-2 py-2 rounded-sm border border-[#0F1E33] text-[9px] font-mono tracking-widest text-[#4A5F7A] uppercase hover:border-[#F59E0B]/40 hover:text-[#F59E0B] transition-all duration-150"
            >
              ↻ REFRESH DATA
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#0F1E33] shrink-0">
          <p className="text-[8px] font-mono tracking-widest text-[#4A5F7A]">
            INFOCREON · RAIL INTELLIGENCE · BATCH 2
          </p>
        </div>
      </aside>
    </>
  );
}

function DetailRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between items-center gap-2">
      <span className="text-[9px] font-mono tracking-widest text-[#4A5F7A] uppercase shrink-0">
        {label}
      </span>
      <span
        className={`text-[10px] font-mono text-right ${
          highlight ? "text-green-400" : "text-[#94A3B8]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
