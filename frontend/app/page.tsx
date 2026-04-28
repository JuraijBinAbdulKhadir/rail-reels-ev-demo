"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import FilterPanel from "@/components/Filterpanel";

const MapStage = dynamic(() => import("@/components/MapStage"), {
  ssr: false,
});

type CountryOption = {
  country_id: number;
  country_name: string;
};

type SelectedStation = {
  name?: string;
  operator?: string;
  power?: number;
  level?: string | number;
  status?: string;
  lat?: number;
  lng?: number;
} | null;

export default function Page() {
  const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

  const [stationCount, setStationCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState<SelectedStation>(null);

  const [filters, setFilters] = useState({
    level: "ALL",
    region: [] as string[],
    operator: "",
  });

  const [operatorId, setOperatorId] = useState<number | null>(null);
  const [backendMetrics, setBackendMetrics] = useState<any>(null);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [topOperators, setTopOperators] = useState<any[]>([]);
  const [filteredTotal, setFilteredTotal] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  // Open sidebar when a map marker is clicked
  const handleMarkerClick = (stationData: SelectedStation) => {
    setSelectedStation(stationData);
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
    // Keep selectedStation so exit animation doesn't flicker
    setTimeout(() => setSelectedStation(null), 350);
  };

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch(`${API}/api/metrics`);
        const data = await res.json();
        setBackendMetrics(data);
      } catch {
        setBackendMetrics(null);
      }
    };
    fetchMetrics();
  }, [refreshKey]);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch(`${API}/api/filters/countries`);
        const data = await res.json();
        setCountries(data);
      } catch {}
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    const fetchOperator = async () => {
      const q = filters.operator?.trim();
      if (!q) { setOperatorId(null); return; }
      try {
        const res = await fetch(`${API}/api/filters/operators?q=${q}`);
        if (!res.ok) { setOperatorId(null); return; }
        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) { setOperatorId(null); return; }
        const exact = data.find((op: any) => op.operator_name?.toLowerCase() === q.toLowerCase());
        if (exact) { setOperatorId(exact.operator_id); return; }
        const startsWith = data.find((op: any) => op.operator_name?.toLowerCase().startsWith(q.toLowerCase()));
        if (startsWith) { setOperatorId(startsWith.operator_id); return; }
        setOperatorId(data[0].operator_id);
      } catch {
        setOperatorId(null);
      }
    };
    fetchOperator();
  }, [filters.operator]);

  useEffect(() => {
    const fetchTopOperators = async () => {
      try {
        let url = `${API}/api/top-operators`;
        const params = new URLSearchParams();
        if (filters.region.length > 0) {
          filters.region.forEach((id) => params.append("country_id", id));
        }
        if (operatorId !== null) params.append("operator_id", String(operatorId));
        if (params.toString()) url += `?${params.toString()}`;
        const res = await fetch(url);
        const data = await res.json();
        setTopOperators(Array.isArray(data) ? data : []);
      } catch {
        setTopOperators([]);
      }
    };
    fetchTopOperators();
  }, [filters.region, operatorId, refreshKey]);

  const metrics = {
    total_stations: backendMetrics?.total_stations ?? 0,
    dc_fast: backendMetrics?.dc_fast ?? 0,
    operators: backendMetrics?.operators ?? 0,
    countries: backendMetrics?.countries ?? 0,
  };

  return (
    // ── Full-screen layout: stack Topbar + (FilterBar + Map) ─────────────────
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#03060F]">

      {/* ── PILLAR III: Infocreon Header ── */}
      <Topbar
        stationCount={filteredTotal ?? stationCount}
        dataSource={backendMetrics?.data_source ?? "OpenChargeMap"}
        isLoading={isLoading}
      />

      {/* ── Filter bar (floating over map) ── */}
      <div className="absolute top-12 left-0 right-0 z-30 px-4 py-2 flex gap-2">
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          countryOptions={countries}
        />
      </div>

      {/* ── PILLAR II: Map fills 100% of remaining space ── */}
      <div className="relative flex-1 w-full">
        <MapStage
          key={refreshKey}
          filters={{
            region: filters.region,
            operator: operatorId !== null ? String(operatorId) : filters.operator,
          }}
          onCountChange={(count) => {
            setStationCount(count);
            setIsLoading(false);
          }}
          // Pass marker click handler so MapStage can trigger the panel
          onMarkerClick={handleMarkerClick}
        />

        {/* Floating "open panel" hint when no panel is open */}
        {!isPanelOpen && (
          <button
            onClick={() => setIsPanelOpen(true)}
            className="absolute bottom-6 right-6 z-20 flex items-center gap-2 px-4 py-2 rounded-sm border border-[#F59E0B]/30 bg-[#080D1A]/90 backdrop-blur-sm text-[#F59E0B] text-[10px] font-mono tracking-widest hover:border-[#F59E0B]/60 transition-all duration-150"
          >
            <span className="text-[#F59E0B]">▶</span>
            NETWORK INTEL
          </button>
        )}
      </div>

      {/* ── PILLAR II: Slide-over Intelligence Panel ── */}
      <Sidebar
        metrics={metrics}
        onRefresh={triggerRefresh}
        topOperators={topOperators}
        selectedStation={selectedStation}
        isOpen={isPanelOpen}
        onClose={handleClosePanel}
      />
    </div>
  );
}
