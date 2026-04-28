"use client";

import { useState } from "react";

interface TopbarProps {
  stationCount: number;
  dataSource:   string;
  isLoading:    boolean;
}

// ─── Infocreon Metadata Modal ─────────────────────────────────────────────────
function InfoModal({ onClose }: { onClose: () => void }) {
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[9998]"
        onClick={onClose}
      />
      {/* Popover */}
      <div className="modal-enter absolute top-12 right-0 z-[9999] w-72 bg-[#080D1A] border border-[#F59E0B]/30 rounded-sm shadow-2xl shadow-amber-500/10 overflow-hidden">
        {/* Header stripe */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent" />
        
        <div className="p-4">
          <p className="text-[9px] tracking-[0.25em] text-[#F59E0B]/60 uppercase mb-3 font-mono">
            INFOCREON // BUILD MANIFEST
          </p>

          <div className="space-y-2.5">
            <MetaRow label="Architect" value="Juraij Bin Abdulkhadir" highlight />
            <MetaRow label="Batch" value="Batch 2 Interns" />
            <MetaRow label="Stack" value="Next.js · FastAPI · Tailwind CSS · MapLibre GL" />
            <MetaRow label="Data Source" value="OpenChargeMap API" />
            <MetaRow label="Classification" value="Rail Intelligence / EV Network" />
          </div>

          <div className="mt-4 pt-3 border-t border-[#0F1E33]">
            <p className="text-[9px] font-mono text-[#4A5F7A] tracking-widest">
              © 2026 INFOCREON — SUPPLY CHAIN RAIL
            </p>
          </div>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#F59E0B]/30 to-transparent" />
      </div>
    </>
  );
}

function MetaRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] tracking-widest text-[#4A5F7A] uppercase font-mono">
        {label}
      </span>
      <span
        className={`text-[11px] font-mono ${
          highlight ? "text-[#F59E0B]" : "text-[#94A3B8]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Main Topbar ──────────────────────────────────────────────────────────────
export function Topbar({ stationCount, dataSource, isLoading }: TopbarProps) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <header className="relative h-12 bg-[#080D1A]/95 border-b border-[#0F1E33] flex items-center px-4 gap-3 shrink-0 z-50 scanline">
      {/* Left — Brand + Live dot */}
      <div className="flex items-center gap-2.5">
        {/* Live status dot */}
        <div
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            isLoading
              ? "bg-yellow-500 animate-pulse"
              : "bg-[#F59E0B] animate-pulse-glow"
          }`}
        />

        {/* Rail wordmark */}
        <div className="flex items-center gap-2">
          <span className="text-[#F59E0B] font-mono text-[10px] tracking-[0.3em] uppercase font-bold">
            RAIL
          </span>
          <span className="w-px h-3 bg-[#0F1E33]" />
          <span className="text-[#4A5F7A] text-[9px] tracking-[0.2em] uppercase font-mono hidden sm:block">
            EV INTELLIGENCE
          </span>
        </div>
      </div>

      <div className="w-px h-4 bg-[#0F1E33] mx-1" />

      {/* Center — network label */}
      <span className="text-[#4A5F7A] text-[9px] font-mono tracking-widest hidden md:block">
        SUPPLY CHAIN RAIL — GLOBAL EV CHARGING NETWORK
      </span>

      {/* Right — Badges + Info icon */}
      <div className="ml-auto flex items-center gap-2 relative">
        {isLoading ? (
          <span className="font-mono text-[9px] border border-yellow-500/50 text-yellow-500 px-2 py-0.5 rounded-sm tracking-widest">
            LOADING...
          </span>
        ) : (
          <span className="font-mono text-[10px] text-[#F59E0B]">
            {stationCount.toLocaleString()} nodes
          </span>
        )}

        <span
          className={`font-mono text-[9px] border px-2 py-0.5 rounded-sm tracking-widest ${
            dataSource === "OpenChargeMap"
              ? "border-[#F59E0B]/40 text-[#F59E0B]/80"
              : "border-yellow-500 text-yellow-500"
          }`}
        >
          {dataSource === "OpenChargeMap" ? "OCM LIVE" : "MOCK"}
        </span>

        <span className="font-mono text-[9px] border border-[#3B82F6]/40 text-[#3B82F6]/80 px-2 py-0.5 rounded-sm tracking-widest">
          GLOBAL
        </span>

        {/* ─── (i) Info Button ─── */}
        <button
          onClick={() => setShowInfo((v) => !v)}
          className={`ml-1 w-7 h-7 rounded-sm flex items-center justify-center border transition-all duration-200 ${
            showInfo
              ? "border-[#F59E0B] bg-[#F59E0B]/10 text-[#F59E0B]"
              : "border-[#0F1E33] bg-transparent text-[#4A5F7A] hover:border-[#F59E0B]/50 hover:text-[#F59E0B]/70"
          }`}
          title="Build Info"
          aria-label="Show build information"
        >
          {/* Custom (i) SVG */}
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1" />
            <rect x="5.4" y="5" width="1.2" height="4" rx="0.6" fill="currentColor" />
            <circle cx="6" cy="3.2" r="0.7" fill="currentColor" />
          </svg>
        </button>

        {/* Info Modal */}
        {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
      </div>
    </header>
  );
}
