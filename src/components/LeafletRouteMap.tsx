import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapPinStop } from '../types/planner';

interface LeafletRouteMapProps {
  stops: MapPinStop[];
  activeStopOrder: number | null;
  onSelectStop?: (order: number) => void;
}

export function LeafletRouteMap({
  stops,
  activeStopOrder,
  onSelectStop,
}: LeafletRouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<number, L.Marker>>(new Map());

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      zoomControl: true,
    }).setView([stops[0]?.lat ?? 48.1351, stops[0]?.lng ?? 11.582], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Ensure proper tile sizing when mounted inside a switched tab
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  // Render numbered pins and dashed route polyline whenever stops or active stop changes
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || stops.length === 0) return;

    group.clearLayers();
    markersRef.current.clear();

    const latLngs: [number, number][] = stops.map((s) => [s.lat, s.lng]);

    if (latLngs.length > 1) {
      L.polyline(latLngs, {
        color: '#0C1911',
        weight: 3,
        dashArray: '8 8',
        opacity: 0.78,
      }).addTo(group);
    }

    stops.forEach((stop) => {
      const isActive = activeStopOrder === stop.order;
      const icon = L.divIcon({
        className: 'kinbo-map-pin-wrapper',
        html: `<div style="
          width: ${isActive ? '36px' : '30px'};
          height: ${isActive ? '36px' : '30px'};
          border-radius: 9999px;
          background: ${isActive ? '#BDD634' : '#0C1911'};
          color: ${isActive ? '#0C1911' : '#FFFFFF'};
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 800;
          font-size: ${isActive ? '14px' : '12px'};
          box-shadow: 0 8px 20px rgba(12,25,17,0.32);
          transition: transform 0.2s ease;
        ">${stop.order}</div>`,
        iconSize: [isActive ? 36 : 30, isActive ? 36 : 30],
        iconAnchor: [isActive ? 18 : 15, isActive ? 18 : 15],
      });

      const marker = L.marker([stop.lat, stop.lng], { icon })
        .bindPopup(
          `<div style="font-family:'DM Sans',sans-serif;padding:2px 4px;">
            <strong style="color:#0C1911;font-size:13px;">${stop.title}</strong>
            <div style="color:#4B5A50;font-size:12px;margin-top:2px;">${stop.subtitle}</div>
          </div>`
        )
        .on('click', () => onSelectStop?.(stop.order));

      marker.addTo(group);
      markersRef.current.set(stop.order, marker);
    });

    if (activeStopOrder !== null) {
      const target = markersRef.current.get(activeStopOrder);
      if (target) {
        map.panTo(target.getLatLng(), { animate: true });
        target.openPopup();
      }
    } else if (latLngs.length > 1) {
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
    } else {
      map.setView(latLngs[0], 13);
    }

    map.invalidateSize();
  }, [stops, activeStopOrder, onSelectStop]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[380px] sm:h-[460px] rounded-[28px] overflow-hidden bg-[#ECEBE0] shadow-[0_18px_42px_-22px_rgba(12,25,17,0.18)] z-0"
      aria-label="Interactive route map"
    />
  );
}
