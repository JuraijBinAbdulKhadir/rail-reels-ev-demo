"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

type Filters = {
  region: string[] | string;
  operator: string;
};

type StationDetail = {
  name?: string;
  operator?: string;
  power?: number;
  level?: string | number;
  status?: string;
  lat?: number;
  lng?: number;
};

type Props = {
  onCountChange?: (count: number) => void;
  filters?: Filters;
  onMarkerClick?: (station: StationDetail) => void;
};

export default function MapStage({ onCountChange, filters, onMarkerClick }: Props) {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<any>(null);
  const isLoadedRef = useRef(false);

  const shouldMoveRef = useRef(false);
  const isInitialMoveRef = useRef(false);
  const isFilterModeRef = useRef(false);
  const blockNextMoveRef = useRef(false);

  // Keep latest callback in ref so click handler never goes stale
  const onMarkerClickRef = useRef(onMarkerClick);
  useEffect(() => { onMarkerClickRef.current = onMarkerClick; }, [onMarkerClick]);

  const fetchStations = async () => {
    const map = mapRef.current;
    if (!map || !isLoadedRef.current) return;

    const zoom = map.getZoom();
    let params: URLSearchParams;

    const isFiltered =
      (Array.isArray(filters?.region) && filters.region.length > 0) ||
      (!!filters?.operator && filters.operator !== "");

    if (isFiltered && shouldMoveRef.current) {
      params = new URLSearchParams({
        min_lat: "-90",
        max_lat: "90",
        min_lng: "-180",
        max_lng: "180",
        zoom: Math.floor(zoom).toString(),
      });
    } else {
      const bounds = map.getBounds();
      if (!bounds) return;
      params = new URLSearchParams({
        min_lat: bounds.getSouth().toString(),
        max_lat: bounds.getNorth().toString(),
        min_lng: bounds.getWest().toString(),
        max_lng: bounds.getEast().toString(),
        zoom: Math.floor(zoom).toString(),
      });
    }

    if (filters?.region) {
      if (Array.isArray(filters.region)) {
        filters.region.forEach((id) => {
          if (id && id !== "ALL" && id !== "") params.append("country_id", id);
        });
      } else if (
        typeof filters.region === "string" &&
        filters.region !== "ALL" &&
        filters.region !== ""
      ) {
        params.append("country_id", filters.region);
      }
    }

    if (filters?.operator && filters.operator !== "") {
      params.append("operator_id", filters.operator);
    }

    const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
    const url = `${API}/api/stations/filtered?${params.toString()}`;
    console.log("🔍 FETCH URL:", url);

    try {
      const res = await fetch(url);
      if (!res.ok) return;

      const data = await res.json();
      const featuresArray = data?.features || [];

      // Build GeoJSON — include properties for the click handler
      const geojson: any = {
        type: "FeatureCollection",
        features: featuresArray.map((p: any) => ({
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [p.lng, p.lat],
          },
          properties: {
            name: p.name || p.title || "EV Station",
            operator: p.operator_name || "Unknown",
            power: p.power_kw ?? p.power ?? null,
            level: p.level_id ?? null,
            status: p.status_type_id === 50 ? "Operational" : "Unknown",
            lat: p.lat,
            lng: p.lng,
          },
        })),
      };

      const source = map.getSource("stations") as maplibregl.GeoJSONSource;
      if (source) source.setData(geojson);

      // Auto-fly to filtered results — identical to original logic
      if (featuresArray.length > 0 && shouldMoveRef.current) {
        let sumLat = 0;
        let sumLng = 0;
        featuresArray.forEach((p: any) => {
          sumLat += p.lat;
          sumLng += p.lng;
        });
        const centerLat = sumLat / featuresArray.length;
        const centerLng = sumLng / featuresArray.length;

        blockNextMoveRef.current = true;
        map.flyTo({
          center: [centerLng, centerLat],
          zoom: Math.max(map.getZoom(), 4.5),
          duration: 800,
        });

        shouldMoveRef.current = false;
        return;
      }

      onCountChange?.(data?.total || 0);
    } catch (err) {
      console.error(err);
    }
  };

  const debouncedFetch = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchStations, 300);
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      // Same Carto Dark GL style as original — this is what makes dots render correctly
      style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
      center: [10, 50],
      zoom: 3.5,
    });

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("load", () => {
      isLoadedRef.current = true;

      // Same simple GeoJSON source as original — NO clustering (that broke dots)
      map.addSource("stations", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      // Amber dots — same layer id "stations-layer" as original, just recoloured
      map.addLayer({
        id: "stations-layer",
        type: "circle",
        source: "stations",
        paint: {
          "circle-radius": [
            "interpolate", ["linear"], ["zoom"],
            2, 2,
            8, 4,
            12, 6,
          ],
          "circle-color": "#F59E0B",
          "circle-opacity": 0.85,
          "circle-stroke-width": 1,
          "circle-stroke-color": "rgba(245,158,11,0.35)",
        },
      });

      // Click a dot → fire onMarkerClick to open the slide-over panel
      map.on("click", "stations-layer", (e) => {
        if (!e.features || e.features.length === 0) return;
        const props = e.features[0].properties as any;
        const geo = e.features[0].geometry as any;
        onMarkerClickRef.current?.({
          name: props.name,
          operator: props.operator,
          power: props.power ? Number(props.power) : undefined,
          level: props.level,
          status: props.status,
          lat: geo.coordinates[1],
          lng: geo.coordinates[0],
        });
      });

      map.on("mouseenter", "stations-layer", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "stations-layer", () => {
        map.getCanvas().style.cursor = "";
      });

      fetchStations();
    });

    // Exact same moveend/zoomend guard logic as original
    map.on("moveend", () => {
      if (blockNextMoveRef.current) { blockNextMoveRef.current = false; return; }
      if (isFilterModeRef.current) return;
      debouncedFetch();
    });

    map.on("zoomend", () => {
      if (blockNextMoveRef.current) { blockNextMoveRef.current = false; return; }
      if (isFilterModeRef.current) return;
      debouncedFetch();
    });

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      map.remove();
    };
  }, []);

  // Filter change effect — same as original
  useEffect(() => {
    if (isLoadedRef.current) {
      const isFiltered =
        (Array.isArray(filters?.region) && filters.region.length > 0) ||
        (!!filters?.operator && filters.operator !== "");

      shouldMoveRef.current = true;
      isFilterModeRef.current = isFiltered;
      fetchStations();
    }
  }, [JSON.stringify(filters)]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-[#03060F]"
    />
  );
}
