'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import type { DivIcon } from 'leaflet';

type LeafletModule = typeof import('leaflet');
type PoiType = 'hospital' | 'camp' | 'pharmacy';

interface POI {
  type: PoiType;
  name: string;
  dist: string;
  color: string;
  lat: number;
  lng: number;
}

interface HeatPoint {
  id: string;
  lat: number;
  lng: number;
  weight: number;
}

interface HeatSeed {
  id: string;
  lat: number;
  lng: number;
  base: number;
  variance: number;
  phase: number;
  drift: number;
}

interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
  source: 'device' | 'event-sim';
}

const EVENT_CENTER = { lat: 25.43115, lng: 81.88568 };
const FALLBACK_USER = { lat: 25.43102, lng: 81.88464 };
const EVENT_RADIUS_KM = 9;

const pois: POI[] = [
  { type: 'hospital', name: 'District Hospital', dist: '0.8 km', color: '#ef4444', lat: 25.43472, lng: 81.87996 },
  { type: 'hospital', name: 'AIIMS Camp', dist: '1.5 km', color: '#ef4444', lat: 25.43838, lng: 81.89282 },
  { type: 'camp', name: 'Health Camp A', dist: '0.3 km', color: '#10b981', lat: 25.43192, lng: 81.88318 },
  { type: 'camp', name: 'Health Camp B', dist: '1.1 km', color: '#10b981', lat: 25.42624, lng: 81.8917 },
  { type: 'pharmacy', name: 'Jan Aushadhi', dist: '0.5 km', color: '#3b82f6', lat: 25.4292, lng: 81.88102 },
  { type: 'pharmacy', name: 'MedPlus', dist: '0.9 km', color: '#3b82f6', lat: 25.42598, lng: 81.88686 },
];

const HEAT_SEEDS: HeatSeed[] = [
  { id: 'sangam-main', lat: 25.43106, lng: 81.88572, base: 0.98, variance: 0.08, phase: 0.2, drift: 0.00018 },
  { id: 'pontoon-east', lat: 25.43196, lng: 81.88972, base: 0.84, variance: 0.14, phase: 1.1, drift: 0.00022 },
  { id: 'pontoon-west', lat: 25.4327, lng: 81.88158, base: 0.7, variance: 0.16, phase: 2.2, drift: 0.00018 },
  { id: 'gate-1', lat: 25.43512, lng: 81.88332, base: 0.74, variance: 0.18, phase: 3.4, drift: 0.00024 },
  { id: 'gate-2', lat: 25.42854, lng: 81.8899, base: 0.64, variance: 0.18, phase: 4.2, drift: 0.00025 },
  { id: 'camp-ring-a', lat: 25.43382, lng: 81.8915, base: 0.52, variance: 0.16, phase: 5.3, drift: 0.0002 },
  { id: 'camp-ring-b', lat: 25.42792, lng: 81.88036, base: 0.46, variance: 0.14, phase: 6.2, drift: 0.0002 },
  { id: 'medical-lane', lat: 25.4344, lng: 81.87782, base: 0.56, variance: 0.15, phase: 7.3, drift: 0.00016 },
  { id: 'bus-corridor', lat: 25.4239, lng: 81.88458, base: 0.62, variance: 0.17, phase: 8.1, drift: 0.00022 },
  { id: 'river-ghat-a', lat: 25.42924, lng: 81.89344, base: 0.76, variance: 0.13, phase: 9.4, drift: 0.00018 },
  { id: 'river-ghat-b', lat: 25.43664, lng: 81.8877, base: 0.42, variance: 0.12, phase: 10.7, drift: 0.00016 },
  { id: 'outer-safe-a', lat: 25.42186, lng: 81.89216, base: 0.26, variance: 0.09, phase: 11.2, drift: 0.00014 },
  { id: 'outer-safe-b', lat: 25.44084, lng: 81.88056, base: 0.32, variance: 0.1, phase: 12.5, drift: 0.00014 },
];

const HEAT_STOPS = [
  { stop: 0, color: [16, 185, 129] },
  { stop: 0.36, color: [250, 204, 21] },
  { stop: 0.68, color: [249, 115, 22] },
  { stop: 1, color: [239, 68, 68] },
];

const FALLBACK_TILE =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#0a0a0a"/><path d="M0 64H256M0 128H256M0 192H256M64 0V256M128 0V256M192 0V256" stroke="#1f2937" stroke-width="1" opacity=".28"/></svg>',
  );

const MK_MAP_CSS = `
.mk-real-map .leaflet-container{background:#0a0a0a;font-family:inherit;z-index:1}
.mk-real-map .leaflet-control-zoom{border:none!important;box-shadow:0 8px 24px rgba(0,0,0,.32)!important}
.mk-real-map .leaflet-control-zoom a{width:28px;height:28px;line-height:27px;background:rgba(12,12,12,.86)!important;color:rgba(255,255,255,.86)!important;border-color:rgba(255,255,255,.1)!important}
.mk-real-map .leaflet-control-attribution{background:rgba(10,10,10,.56)!important;color:rgba(255,255,255,.36)!important;font-size:9px}
.mk-real-map .leaflet-control-attribution a{color:rgba(255,255,255,.52)!important}
.mk-real-map .leaflet-popup-content-wrapper{background:rgba(12,12,12,.94);border:1px solid rgba(255,255,255,.12);border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.38);color:white}
.mk-real-map .leaflet-popup-tip{background:rgba(12,12,12,.94)}
.mk-real-map .leaflet-popup-content{margin:10px 12px}
.mk-heatmap-layer{pointer-events:none;mix-blend-mode:screen;opacity:.88;filter:saturate(1.16) blur(.15px)}
.mk-poi-icon{position:relative;width:34px;height:42px;display:flex;align-items:flex-start;justify-content:center}
.mk-poi-pin{width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 22px var(--pin-shadow);transform:translateZ(0)}
.mk-poi-pin svg{width:14px;height:14px;stroke:white;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.mk-poi-tip{position:absolute;left:50%;top:24px;width:10px;height:10px;transform:translateX(-50%) rotate(45deg);border-right:2px solid rgba(255,255,255,.92);border-bottom:2px solid rgba(255,255,255,.92);box-shadow:4px 4px 10px var(--pin-shadow)}
.mk-poi-icon.selected .mk-poi-pin{width:34px;height:34px}
.mk-poi-icon.selected .mk-poi-tip{top:30px}
.mk-user-location-icon{position:relative;width:48px;height:48px;display:flex;align-items:center;justify-content:center}
.mk-user-location-icon:before,.mk-user-location-icon:after{content:'';position:absolute;border-radius:50%;background:rgba(59,130,246,.16);border:1px solid rgba(59,130,246,.32);animation:mk-user-pulse 2s ease-out infinite}
.mk-user-location-icon:before{width:46px;height:46px}
.mk-user-location-icon:after{width:32px;height:32px;animation-delay:.55s}
.mk-user-dot{position:relative;width:15px;height:15px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 18px rgba(59,130,246,.72);z-index:1}
@keyframes mk-user-pulse{0%{transform:scale(.55);opacity:.9}100%{transform:scale(1.55);opacity:0}}
`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const distanceKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return r * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

const generateHeatPoints = (timestamp = Date.now()): HeatPoint[] => {
  const t = timestamp / 4200;

  return HEAT_SEEDS.map((seed) => {
    const wave = Math.sin(t + seed.phase) * seed.variance;
    const pulse = Math.sin(t * 0.58 + seed.phase * 1.7) * seed.variance * 0.55;
    const latDrift = Math.sin(t * 0.36 + seed.phase) * seed.drift;
    const lngDrift = Math.cos(t * 0.31 + seed.phase * 0.7) * seed.drift;

    return {
      id: seed.id,
      lat: seed.lat + latDrift,
      lng: seed.lng + lngDrift,
      weight: clamp(seed.base + wave + pulse, 0.12, 1),
    };
  });
};

const simulateUserLocation = (tick: number): UserLocation => ({
  lat: FALLBACK_USER.lat + Math.sin(tick * 0.62) * 0.00042,
  lng: FALLBACK_USER.lng + Math.cos(tick * 0.56) * 0.00048,
  accuracy: 28,
  source: 'event-sim',
});

function getHeatColor(t: number) {
  const value = clamp(t, 0, 1);

  for (let i = 1; i < HEAT_STOPS.length; i += 1) {
    const prev = HEAT_STOPS[i - 1];
    const next = HEAT_STOPS[i];
    if (value <= next.stop) {
      const span = next.stop - prev.stop || 1;
      const local = (value - prev.stop) / span;
      return prev.color.map((channel, index) =>
        Math.round(channel + (next.color[index] - channel) * local),
      );
    }
  }

  return HEAT_STOPS[HEAT_STOPS.length - 1].color;
}

function drawHeatmap(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  points: HeatPoint[],
  map: ReturnType<typeof useMap>,
  topLeft: { x: number; y: number },
) {
  const width = canvas.width;
  const height = canvas.height;
  const zoomScale = clamp(map.getZoom() / 15, 0.76, 1.28);

  ctx.clearRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'lighter';

  points.forEach((point) => {
    const layerPoint = map.latLngToLayerPoint([point.lat, point.lng]);
    const x = layerPoint.x - topLeft.x;
    const y = layerPoint.y - topLeft.y;
    const intensity = clamp(point.weight, 0.08, 1);
    const radius = (58 + intensity * 72) * zoomScale;

    if (x < -radius || y < -radius || x > width + radius || y > height + radius) return;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(255,255,255,${0.38 + intensity * 0.38})`);
    gradient.addColorStop(0.32, `rgba(255,255,255,${0.22 + intensity * 0.24})`);
    gradient.addColorStop(0.72, `rgba(255,255,255,${0.08 + intensity * 0.12})`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  });

  const image = ctx.getImageData(0, 0, width, height);
  const { data } = image;

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha < 2) continue;

    const heat = Math.pow(clamp(alpha / 215, 0, 1), 0.74);
    const [r, g, b] = getHeatColor(heat);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = Math.min(225, alpha * 1.24);
  }

  ctx.globalCompositeOperation = 'source-over';
  ctx.putImageData(image, 0, 0);
}

function HeatmapCanvasLayer({ points }: { points: HeatPoint[] }) {
  const map = useMap();
  const pointsRef = useRef(points);
  const scheduleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pointsRef.current = points;
    scheduleRef.current?.();
  }, [points]);

  useEffect(() => {
    const pane = map.getPane('overlayPane');
    if (!pane) return undefined;

    const canvas = document.createElement('canvas');
    canvas.className = 'mk-heatmap-layer';
    canvas.style.position = 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.zIndex = '460';
    pane.appendChild(canvas);

    let frameId = 0;

    const render = () => {
      frameId = 0;
      const size = map.getSize();
      const topLeft = map.containerPointToLayerPoint([0, 0]);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx || size.x <= 0 || size.y <= 0) return;

      canvas.width = size.x;
      canvas.height = size.y;
      canvas.style.width = `${size.x}px`;
      canvas.style.height = `${size.y}px`;
      canvas.style.transform = `translate3d(${topLeft.x}px,${topLeft.y}px,0)`;

      drawHeatmap(ctx, canvas, pointsRef.current, map, topLeft);
    };

    const schedule = () => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(render);
    };

    scheduleRef.current = schedule;
    schedule();
    map.on('move zoom resize moveend zoomend viewreset', schedule);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      map.off('move zoom resize moveend zoomend viewreset', schedule);
      scheduleRef.current = null;
      canvas.remove();
    };
  }, [map]);

  return null;
}

function MapFocusController({ selectedPOI }: { selectedPOI: POI | null }) {
  const map = useMap();
  const previousName = useRef<string | null>(null);

  useEffect(() => {
    if (selectedPOI && selectedPOI.name !== previousName.current) {
      map.flyTo([selectedPOI.lat, selectedPOI.lng], 16, { duration: 0.8 });
      previousName.current = selectedPOI.name;
    }
  }, [map, selectedPOI]);

  return null;
}

function createPoiMarker(L: LeafletModule, poi: POI, selected: boolean): DivIcon {
  const icon = {
    hospital: '<svg viewBox="0 0 24 24"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18"/><path d="M6 12H4a2 2 0 0 0-2 2v8h20v-8a2 2 0 0 0-2-2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/></svg>',
    camp: '<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/><path d="M5 19h14"/></svg>',
    pharmacy: '<svg viewBox="0 0 24 24"><path d="m10.5 20.5 10-10a5 5 0 0 0-7-7l-10 10a5 5 0 0 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
  }[poi.type];

  const size = selected ? 46 : 40;

  return L.divIcon({
    className: '',
    html: `
      <div class="mk-poi-icon ${selected ? 'selected' : ''}" style="--pin-shadow:${poi.color}6b">
        <div class="mk-poi-pin" style="background:${poi.color}">${icon}</div>
        <div class="mk-poi-tip" style="background:${poi.color}"></div>
      </div>
    `,
    iconSize: [size, size] as [number, number],
    iconAnchor: [size / 2, size] as [number, number],
    popupAnchor: [0, -size] as [number, number],
  });
}

function createUserMarker(L: LeafletModule): DivIcon {
  return L.divIcon({
    className: '',
    html: '<div class="mk-user-location-icon"><div class="mk-user-dot"></div></div>',
    iconSize: [48, 48] as [number, number],
    iconAnchor: [24, 24] as [number, number],
    popupAnchor: [0, -20] as [number, number],
  });
}

export default function MKMap() {
  const [heatPoints, setHeatPoints] = useState<HeatPoint[]>(() => generateHeatPoints());
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation>(() => simulateUserLocation(0));
  const [leaflet, setLeaflet] = useState<LeafletModule | null>(null);

  useEffect(() => {
    let mounted = true;

    import('leaflet').then((L) => {
      if (mounted) setLeaflet(L);
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setHeatPoints(generateHeatPoints()), 4000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let disposed = false;
    let tick = 0;

    const useFallback = () => {
      tick += 1;
      setUserLocation(simulateUserLocation(tick));
    };

    const updateLocation = () => {
      if (!navigator.geolocation) {
        useFallback();
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (disposed) return;

          const next = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy || 24,
            source: 'device' as const,
          };

          if (distanceKm(next, EVENT_CENTER) <= EVENT_RADIUS_KM) {
            setUserLocation(next);
          } else {
            useFallback();
          }
        },
        useFallback,
        { enableHighAccuracy: false, maximumAge: 3500, timeout: 2200 },
      );
    };

    updateLocation();
    const interval = window.setInterval(updateLocation, 4000);

    return () => {
      disposed = true;
      window.clearInterval(interval);
    };
  }, []);

  const poiIcon = useCallback(
    (poi: POI) => {
      if (!leaflet) return undefined;
      return createPoiMarker(leaflet, poi, selectedPOI?.name === poi.name);
    },
    [leaflet, selectedPOI],
  );

  const userIcon = useMemo(() => (leaflet ? createUserMarker(leaflet) : undefined), [leaflet]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <style>{MK_MAP_CSS}</style>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* Map with heatmap */}
        <div className="glass-card" style={{ padding: 20, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>🗺️ Crowd Density Heatmap</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Live GPS • Updates every 4s</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#10b981', fontWeight: 700 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', animation: 'mk-dot 1.5s ease infinite' }} /> LIVE
            </div>
          </div>

          {/* Real map with smooth heatmap overlay and POIs */}
          <div className="mk-real-map" style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: '#0a0a0a', aspectRatio: '16 / 12' }}>
            {leaflet && userIcon ? (
              <MapContainer
                center={[EVENT_CENTER.lat, EVENT_CENTER.lng]}
                zoom={15}
                minZoom={13}
                maxZoom={18}
                zoomControl={false}
                scrollWheelZoom
                style={{ width: '100%', height: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org">OpenStreetMap</a> &copy; <a href="https://carto.com">CARTO</a>'
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  maxZoom={20}
                  detectRetina={false}
                  updateWhenIdle
                  keepBuffer={2}
                  errorTileUrl={FALLBACK_TILE}
                />
                <HeatmapCanvasLayer points={heatPoints} />
                <ZoomControl position="bottomright" />
                <MapFocusController selectedPOI={selectedPOI} />

                <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon} zIndexOffset={1200}>
                  <Popup>
                    <div style={{ fontFamily: 'system-ui,-apple-system,sans-serif', minWidth: 150 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#3b82f6' }}>Your Location</div>
                      <div style={{ fontSize: 11, color: '#a3a3a3', marginTop: 3 }}>
                        {userLocation.source === 'device' ? 'Live GPS position' : 'Pilgrim GPS simulation'}
                      </div>
                      <div style={{ fontSize: 10, color: '#737373', marginTop: 5 }}>Accuracy ~{Math.round(userLocation.accuracy)}m</div>
                    </div>
                  </Popup>
                </Marker>

                {pois.map((poi) => {
                  const icon = poiIcon(poi);
                  if (!icon) return null;

                  return (
                    <Marker
                      key={poi.name}
                      position={[poi.lat, poi.lng]}
                      icon={icon}
                      eventHandlers={{ click: () => setSelectedPOI(poi) }}
                      zIndexOffset={selectedPOI?.name === poi.name ? 1000 : 0}
                    >
                      <Popup maxWidth={240} minWidth={190}>
                        <div style={{ fontFamily: 'system-ui,-apple-system,sans-serif' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                            <span style={{ width: 9, height: 9, borderRadius: '50%', background: poi.color, boxShadow: `0 0 12px ${poi.color}` }} />
                            <div style={{ fontSize: 13, fontWeight: 800, color: '#ffffff' }}>{poi.name}</div>
                          </div>
                          <div style={{ fontSize: 11, color: '#a3a3a3', marginBottom: 8 }}>{poi.dist} away • {poi.type === 'hospital' ? 'Hospital' : poi.type === 'camp' ? 'Health Camp' : 'Pharmacy'}</div>
                          <button
                            onClick={() => setSelectedPOI(poi)}
                            style={{
                              width: '100%', padding: '7px 9px', borderRadius: 9, border: 'none',
                              background: poi.color, color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer',
                            }}
                          >
                            Navigate →
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            ) : (
              <div style={{
                width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(135deg,#0a0a0a,#111827)', flexDirection: 'column', gap: 12,
              }}>
                <div style={{ width: 34, height: 34, border: '3px solid rgba(16,185,129,.16)', borderTopColor: '#10b981', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
                <span style={{ color: 'rgba(255,255,255,.48)', fontSize: 12, fontWeight: 700 }}>Initialising live map...</span>
              </div>
            )}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 10, marginTop: 12, justifyContent: 'center' }}>
            {[['#10b981', 'Safe'], ['#84cc16', 'Low'], ['#f59e0b', 'Moderate'], ['#f97316', 'High'], ['#ef4444', 'Critical']].map(([c, l]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--text-muted)' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} /> {l}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar - Nearby */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Selected POI detail */}
          {selectedPOI && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: `${selectedPOI.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={16} color={selectedPOI.color} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{selectedPOI.name}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{selectedPOI.dist} away</div>
                </div>
              </div>
              <button style={{
                width: '100%', padding: '8px', borderRadius: 10, background: selectedPOI.color,
                border: 'none', color: 'white', fontSize: 11, fontWeight: 700, cursor: 'pointer',
              }}>Navigate →</button>
            </motion.div>
          )}

          {/* Nearby list */}
          {['Hospitals', 'Health Camps', 'Pharmacies'].map((cat, ci) => (
            <div key={cat} className="glass-card" style={{ padding: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                {cat === 'Hospitals' ? '🏥' : cat === 'Health Camps' ? '⛺' : '💊'} Nearby {cat}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {pois.filter(p => (ci === 0 ? p.type === 'hospital' : ci === 1 ? p.type === 'camp' : p.type === 'pharmacy')).map(p => (
                  <div key={p.name} onClick={() => setSelectedPOI(p)} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '8px 10px', borderRadius: 10, background: 'var(--accent-surface)',
                    border: '1px solid var(--border-color)', cursor: 'pointer', fontSize: 11,
                  }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{p.name}</span>
                    <span style={{ color: p.color, fontWeight: 700 }}>{p.dist}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
